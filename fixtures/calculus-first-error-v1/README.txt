CALCULUS: FIND THE FIRST ERROR / R008 v1.0 / 2026-11-18

Original teaching material from InkDraft. Paper alone is enough: no app,
purchase, account, assistant connection or student-data collection is needed.
The resource is intended for learners who have met the chain, product and
quotient rules. It contains eight original worked examples, five with an
error, two correct-work controls and one deliberately ambiguous handwritten-
style note. The note is generated original strokes, not student handwriting.

USE
Print calculus-first-error-worksheet.pdf (2 US Letter pages). Give learners
the worksheet without the separate calculus-first-error-instructor-key.pdf
(2 pages). On A4, choose Fit / Fit to printable area; inspect print preview.
The PDFs have selectable text but are not tagged PDFs. Use worksheet.html
and instructor-key.html as the accessible text alternatives; they have
headings, ordered steps, explicit notation and a descriptive image alternative.
Open those HTML files locally with resource.css and ambiguous-note.png beside
them. No network, JavaScript, fonts or other packages are required to read them.

Ask learners to identify the FIRST incorrect numbered line, or say no error,
then explain their reasoning and repair the derivative. Do not imply that
every example is wrong. All angles are in radians and x is real on the given
domain. A caret indicates a power (x^2 is x squared); * is multiplication.
Equivalent correct forms are acceptable. Example 8 calls for clarification
and two conditional results; a guessed single reading is not the intended
response. An instructor can choose a subset without changing this principle.

KEY AND INTERPRETATION
Examples 1, 3, 4 and 5 first fail at line 2; example 7 first fails at line 3.
Examples 2 and 6 have no error. In example 8, ask whether sin(x^2) or
(sin(x))^2 is intended and request parentheses. The key includes reasons,
repairs, domains and numerical checks. A counterexample disproves a proposed
formula; agreement at one input does not prove it. This is a discussion and
checking resource, not a validated diagnostic instrument or learning-gain
measure. No student trials, recommendations or endorsements are claimed.

FILES AND EDITING
exercises.json is the editable content source, including instructor answers.
It must not be handed out as an answer-free worksheet. generate.py is the
original, deterministic Python 3.10+ generator. To adapt the resource, edit
the JSON with any text editor, then run "python generate.py" from this folder.
This regenerates both PDFs, both offline HTML files, resource.css, the note,
checksums and ZIP. Review the mathematics and layout again after any change:
the generator is not a mathematical verifier. The checked instructor key
applies only to the original v1.0 exercises. HTML may also be edited directly,
but a later generator run replaces it. The generator bundles only named pack
files and never adds unrelated local files or learner work.

The archive contains:
  calculus-first-error-worksheet.pdf     2-page student handout
  calculus-first-error-instructor-key.pdf 2-page separate key
  worksheet.html / instructor-key.html  accessible offline versions
  resource.css / ambiguous-note.png     local display assets
  exercises.json / generate.py          editable source and generator
  README.txt / LICENSE.txt / SHA256SUMS.txt
SHA256SUMS.txt identifies all ten other pack files; it is not a signature.
The ZIP encloses the eleven files above. Keep the original license notice
with reused material. The scope is confined to these original R008 materials.

PROVENANCE AND REVIEW
All exercises, wording and stroke paths were created for R008 on November 18,
2026. No third-party exercise set, private paper or student data was used.
The original source repository contains experiments/r008/verify.py: symbolic
differentiation, first-error checks, domain checks and centered finite-
difference checks independent of the PDF renderer. The distributed generator
requires only Python's standard library; the development verifier uses SymPy.
All four PDF pages were rendered and visually inspected before the original
release handoff. These checks establish resource correctness and readability,
not learner outcomes.

Canonical HTML: https://inkdraft.org/calculus-first-error
Separate key: https://inkdraft.org/calculus-first-error-key
