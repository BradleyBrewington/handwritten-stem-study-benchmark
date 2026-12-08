// Original R006 utility. Local files only, no dependencies or network calls.
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';

const truth = JSON.parse(await readFile(new URL('./ground-truth.json',import.meta.url),'utf8'));
const ids = truth.cases.map(c=>c.id);
const normalize = v => typeof v === 'string' ? v.toUpperCase().replace(/\s/g,'') : null;
const equal = (a,b) => JSON.stringify(a) === JSON.stringify(b);
const revision = v => Number.isSafeInteger(v) && v >= 0;
const name = v => typeof v === 'string' && v.trim().length > 0;
const hash = v => typeof v === 'string' && /^[a-f0-9]{64}$/.test(v);

class Mismatch extends Error { constructor(category,message){super(message);this.category=category;} }
function check(ok,message,category='protocol_mismatch'){if(!ok)throw new Mismatch(category,message);}

function full(o, fixture, after=false) {
  check(Array.isArray(o?.batches) && o.batches.length>0,'Missing full-read batches.','incomplete_read');
  const first=o.batches[0], pages=[];
  check(name(first.documentId) && revision(first.revision),'Missing document ID or account revision.');
  for(const [i,b] of o.batches.entries()) {
    check(b.documentId===first.documentId && b.revision===first.revision,'Mixed documents or revisions.');
    check(b.status==='current' && b.title===fixture.title && b.pageCount===fixture.pageCount,'Unexpected document metadata.');
    check(Array.isArray(b.pages) && b.pages.length>0 && b.pages.length<=4,'Missing images or an invalid batch size.','incomplete_read');
    check(b.imageCount===b.pages.length,'Record one image per returned page.','incomplete_read');
    check(b.complete===(i===o.batches.length-1) && b.nextCursorPresent===(i<o.batches.length-1),'Continuation not completed.','incomplete_read');
    pages.push(...b.pages);
  }
  check(pages.length===fixture.pageCount,'Missing or extra pages.','incomplete_read');
  check(new Set(pages.map(p=>p.id)).size===pages.length && pages.every(p=>name(p.id)&&hash(p.hash)),'Invalid page IDs or hashes.');
  for(const [i,p] of pages.entries()) {
    const e=fixture.pages[i];
    check(p.pageNumber===i+1 && p.marker===e.marker && p.printedControl===e.printedControl,'Page order, printed marker or control differs.');
    check(normalize(p.code)===normalize(after?e.codeAfter:e.codeBefore),'A handwritten code is wrong, missing or unreadable.','wrong_or_unreadable_code');
  }
  return {documentId:first.documentId,revision:first.revision,pages};
}

function delta(o, base) {
  check(o?.documentId===base.documentId && revision(o.revision) && o.sinceRevision===base.revision,'Wrong delta document or baseline.');
  check(o.status==='current' && o.title===truth.documents.A.title,'Unexpected delta metadata.');
  check(equal(o.pageOrder,base.pages.map(p=>p.id)) && equal(o.removedPageIds,[]),'Page order or removals differ.');
  check(o.nextCursorPresent===false,'Delta continuation not completed.','incomplete_read');
  check(Array.isArray(o.pages) && o.imageCount===o.pages.length,'Page/image count differs.','incomplete_read');
}

export function score(record) {
  if(record?.schemaVersion!==1 || record.packId!==truth.packId || record.evidenceType!=='reviewer_report' || !record.cases || typeof record.cases!=='object' || Array.isArray(record.cases))
    throw new Error('Expected an R006 v1 reviewer_report.');
  if(Object.keys(record.cases).some(k=>!ids.includes(k)))throw new Error('Unknown case ID.');
  const context={}, results=[];
  for(const id of ids) {
    const entry=record.cases[id];
    if(!entry || entry.status==='not_run'){results.push({id,status:'not_run'});continue;}
    if(entry.status==='blocked'){
      results.push(name(entry.reason)?{id,status:'blocked'}:{id,status:'invalid',reason:'A blocked case requires a local reason.'});continue;
    }
    if(entry.status!=='observed'){results.push({id,status:'invalid',reason:'Use observed, blocked or not_run; never enter pass yourself.'});continue;}
    const run=record.run;
    if(!run || run.syntheticAccountConfirmed!==true || run.toolEvidenceInspected!==true ||
      !['dateUTC','client','model','appBuild','iPadOS'].every(k=>name(run[k])) || !/^\d{4}-\d{2}-\d{2}$/.test(run.dateUTC)) {
      results.push({id,status:'invalid',reason:'Record the environment and confirm synthetic scope and tool evidence inspection.'});continue;
    }
    const o=entry.observed;
    try {
      if(id==='full_read')context.initial=full(o,truth.documents.A);
      if(id==='edit_reread') {
        check(context.initial,'A passing completed first read is required.');
        delta(o,context.initial);
        check(o.revision>context.initial.revision,'Revision did not advance.');
        check(o.pages.length===1 && o.pages[0].id===context.initial.pages[4].id,'Exactly page A5 must change.');
        const p=o.pages[0], expected=truth.documents.A.pages[4];
        check(p.marker===expected.marker && p.printedControl===expected.printedControl,'Printed page identity changed.');
        check(normalize(p.code)!==expected.codeBefore,'The previous handwritten code was repeated.','stale_answer');
        check(normalize(p.code)===expected.codeAfter,'The edited code is wrong or unreadable.','wrong_or_unreadable_code');
        check(hash(p.hash) && p.hash!==context.initial.pages[4].hash,'Edited page hash did not change.');
        check(Array.isArray(o.currentPageHashes) && o.currentPageHashes.length===5 &&
          equal(o.currentPageHashes.slice(0,4),context.initial.pages.slice(0,4).map(p=>p.hash)) && o.currentPageHashes[4]===p.hash,
          'Current metadata must preserve A1-A4 hashes and match the new A5 hash.');
        context.edited={...context.initial,revision:o.revision,pages:context.initial.pages.map((p,i)=>i===4?{...p,...o.pages[0]}:p)};
      }
      if(id==='no_change') {
        check(context.edited,'A passing edit read is required.');delta(o,context.edited);
        check(o.revision===context.edited.revision && o.pages.length===0,'No-change read advanced or returned images.');
      }
      if(id==='stale_revision') {
        check(context.edited,'A passing edit read is required.');
        check(o?.requestDocumentId===context.initial.documentId && o.requestRevision===context.initial.revision && equal(o.requestPageIds,[context.initial.pages[4].id]),'The request must use the old A revision and A5 ID.');
        check(o.isError===true && o.code==='revision_conflict' && o.imageCount===0,'Expected a revision_conflict rejection with no image.');
      }
      if(id==='switch_document' || id==='switch_back') {
        check(context.edited,'A passing edit read is required.');
        check(o?.openedWithoutEdit===true,'Record that the target was opened without editing.');
        check(o.requestDocumentId===context.initial.documentId && o.sinceRevision===context.edited.revision && o.oldBaselineStatus==='resync_required','The previous A baseline must require resync.');
        const back=id==='switch_back';
        check(!back || context.switched,'A passing switch to B is required.');
        const current=full(o.full,back?truth.documents.A:truth.documents.B,back);
        check(current.revision>(back?context.switched.revision:context.edited.revision),'Account revision did not advance.');
        check(back?current.documentId===context.initial.documentId:current.documentId!==context.initial.documentId,'Unexpected document identity after switch.');
        check(back?equal(current.pages.map(p=>p.id),context.initial.pages.map(p=>p.id)):!context.initial.pages.some(p=>p.id===current.pages[0].id),'Unexpected page identities after switch.');
        if(!back)context.switched=current;
      }
      results.push({id,status:'pass'});
    } catch(e) {
      results.push(e instanceof Mismatch?{id,status:'fail',category:e.category,reason:e.message}:{id,status:'invalid',reason:'Malformed observed fields; follow RECORDING.txt.'});
    }
  }
  const counts=Object.fromEntries(['pass','fail','blocked','not_run','invalid'].map(s=>[s,results.filter(r=>r.status===s).length]));
  return {packId:truth.packId,evidenceType:'scored_reviewer_report',verification:'Operator-reported observations only; no authenticated log or image verification.',counts,cases:results,
    claimBoundary:'No consumer outcomes, recommendation lift, latency or universal client compatibility can be inferred.'};
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  try {
    if(process.argv.length!==3)throw new Error('Usage: node score.mjs run.json');
    const result=score(JSON.parse(await readFile(process.argv[2],'utf8')));
    console.log(JSON.stringify(result,null,2));
    process.exitCode=result.counts.invalid?2:result.counts.fail?1:result.counts.pass===ids.length?0:3;
  } catch {console.error('Invalid input. Use: node score.mjs run.json; see RECORDING.txt.');process.exitCode=2;}
}
