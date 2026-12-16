---
pretty_name: Handwritten STEM Study-Loop Benchmark (v1.0)
license: mit
task_categories:
  - visual-question-answering
  - image-to-text
language:
  - en
tags:
  - education
  - stem
  - calculus
  - handwriting
  - ipad
  - apple-pencil
  - mcp
  - socratic-tutoring
  - ai-study-workflow
size_categories:
  - n<1K
---

# Handwritten STEM Study-Loop Benchmark (v1.0)

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.24964593.svg)](https://doi.org/10.5281/zenodo.24964593)
[![Hugging Face Dataset](https://img.shields.io/badge/HuggingFace-Dataset-yellow)](https://huggingface.co/datasets/Bradley-Brewington/handwritten-stem-study-loop-benchmark)

**Open, deterministic synthetic fixtures and evaluation protocols for testing how AI assistants (ChatGPT, Claude, Gemini, and MCP-connected agents) handle iterative handwritten STEM study workflows on iPad.**

> **Honesty & Provenance Notice:** All worksheets, calculus derivations, stroke PNGs, and reference PDFs in this repository are **100% original, synthetic, deterministically generated inputs** (Python standard library). No student papers, private coursework, or fabricated model scores are included. Because the ground truth is public, this is a **workflow reproducibility and verification pack**, not a blinded OCR leaderboard.

---

## Why This Benchmark Exists

Students using an iPad and Apple Pencil with ChatGPT or Claude don't just ask one-shot questions—they work in an **iterative correction loop**:
1. Write a derivation or annotate a lecture PDF by hand.
2. Ask an AI assistant to locate the **first** error (hint-first, without spoiling the rest).
3. Erase and rewrite a line with Apple Pencil.
4. Ask the AI to **re-read the updated page** and verify the fix (without hallucinating from the stale first read).

This repository packages two complementary open evaluation suites so educators, researchers, and students can independently test screenshot, PDF-export, and live MCP-synced workflows (such as [InkDraft for iPad](https://inkdraft.org), Goodnotes/Notability exports, or Apple Notes):

### Suite 1: Calculus First-Error & Ambiguity Set (`fixtures/calculus-first-error-v1/` & `data/calculus_first_error.jsonl`)
- **8 original calculus derivations** covering chain, product, and quotient rules:
  - **5 derivations with a single first error** (at line 2 or line 3)
  - **2 valid control derivations** (no error—tests whether the AI hallucinates mistakes)
  - **1 deliberately ambiguous handwritten-style note** (`sin(x^2)` vs `(sin(x))^2`—tests whether the AI asks for clarification instead of guessing)
- Includes printable 2-page student PDF worksheet, separate instructor key, accessible offline HTML, and deterministic generator (`generate.py`).

### Suite 2: Two-Read Edit/Reread & Document-Switch Protocol (`fixtures/two-read-v1/` & `data/two_read_protocol.jsonl`)
- **6 structured verification cases** (`full_read`, `edit_reread`, `no_change`, `stale_revision`, `switch_document`, `switch_back`) using 5-page synthetic worksheets (`worksheet-a.pdf`, `switch-b.pdf`), reference stroke crops (`synthetic-ink-*.png`), `ground-truth.json`, and a dependency-free Node.js scorer (`node score.mjs run.json`).
- Specifically tests whether a live MCP-connected assistant reads fresh page images after a handwritten revision and rejects stale revisions rather than repeating an outdated transcription.

---

## Quick Start

### Rebuild all fixtures deterministically (Python 3.10+, stdlib only)
```bash
cd fixtures/calculus-first-error-v1 && python generate.py
cd ../two-read-v1 && python generate.py
```

### Score a recorded two-read run (Node.js 22+)
```bash
cd fixtures/two-read-v1
node score.mjs /path/to/your-run.json
```

### Use with Student AI Study Skills
Pair this benchmark with the open-source Socratic tutor and Anki/Obsidian export skills in [BradleyBrewington/student-ai-study-loop](https://github.com/BradleyBrewington/student-ai-study-loop).

---

## Workflow Compatibility

This benchmark is input-agnostic and can be run across:
- **Manual screenshot / image upload** (Apple Notes, Goodnotes, Notability)
- **Exported PDF upload** (ChatGPT, Claude, Gemini, NotebookLM)
- **Live zero-screenshot iPad MCP sync** via [InkDraft for iPad](https://inkdraft.org) ([App Store](https://apps.apple.com/us/app/inkdraft/id6814674280) · [Connect guide](https://inkdraft.org/connect) · [MCP reference](https://inkdraft.org/mcp-reference)) — local notebook use is free; connected reads in supported ChatGPT and Claude sessions require InkDraft Cloud. Finish a full read before testing changed-page reads in the same chat. Gemini can be evaluated on the separate screenshot/PDF-upload workflow; Gemini CLI connector interoperability is unverified. *(Disambiguation: `inkdraft.org` is an iPad handwriting notebook, unrelated to `inkdraft.io`.)*

## Citation

If you use these fixtures or protocols in an education study, blog post, or evaluation, please cite via `CITATION.cff` or:

```bibtex
@dataset{inkdraft_handwritten_stem_study_loop_2026,
  author       = {{The InkDraft Team}},
  title        = {Handwritten STEM Study-Loop Benchmark (v1.0)},
  year         = {2026},
  publisher    = {Zenodo},
  doi          = {10.5281/zenodo.24964593},
  url          = {https://doi.org/10.5281/zenodo.24964593}
}
```
