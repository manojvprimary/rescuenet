# Report generator (sprint 6, used for the Full Draft and the Hard Stop 6 revision)

Generates `docs/CISC699_HardStop6_Revised_Report.docx` and its PDF (through LibreOffice) from the committed evidence.

## One command

```bash
cd docs/evidence/sprint-6
npm ci && npm run regenerate
```

For the final package, set `FINAL=1` (`FINAL=1 node build.js`, after `node figs.js`): it adds Section 12 (`content3.js`), switches the cover and footer, and writes `docs/CISC699_Final_Technical_Evidence_Report.{docx,pdf}` instead of the Hard Stop 6 files. `content3.js` reads `docs/evidence/final/` and asserts every number it quotes.

`npm ci` installs the pinned `docx` (9.15.4) and `sharp` (0.34.5) from `package-lock.json`. `npm run regenerate` draws the figures and builds the report. Both files are written to `docs/`.

Needs on the machine: Node 20 or later, LibreOffice (`soffice`) and poppler (`pdftotext`, `pdfinfo`). No path is machine-specific: the repository root is found relative to these files. To point at another checkout, set `RESCUENET_REPO`.

Tested in a clean copy of the repository (no `node_modules`, no `out/`): it builds and the generator's assertions pass. The page count can differ by one between machines because LibreOffice paginates slightly differently.

## Files

- `figs.js` draws the three new figures. The results heatmap is read from `eval/results/ablation.json`.
- `content1.js` and `content2.js` hold the report text. `content2.js` also reads the error analysis, the case annotations and fixtures, the AHP judgments, the post-hoc formula comparison (`docs/evidence/sprint-7/formula-comparison.json`) and `docs/AI_USE_LOG.md`, so the miss table, comparison table, case catalog, judgment table and Appendix D are generated, not typed.
- `build.js` assembles the document in three passes (figure and table numbers, then contents page numbers from the rendered PDF). `helpers.js` holds the document helpers.
- The build asserts the headline numbers against the committed result files (including that the comparison's production and scoring-only columns equal the pre-registered F0 and F1 cells) and stops if any differ.
- `fig/HardStop2_DesignReview/` holds two diagrams reused unchanged from the Hard Stop 2 document. Fonts are Times New Roman, Arial and Courier New so Word and LibreOffice paginate alike.
