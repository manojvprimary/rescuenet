# Full draft report: generator (sprint 6)

Generates `docs/CISC699_Full_Draft_Final_Report.docx` (and, through LibreOffice, the PDF).

- `figs.js` draws the three new figures. The results heatmap is read from `eval/results/ablation.json`.
- `content1.js` and `content2.js` hold the report text. `content2.js` also reads the error analysis, the case annotations and fixtures, the AHP judgments and `docs/AI_USE_LOG.md`, so the miss table, case catalog, judgment table and Appendix D are generated, not typed.
- `build.js` assembles the document in three passes (figure and table numbers, then contents page numbers taken from the rendered PDF). `helpers.js` holds the document helpers.
- The build asserts the headline numbers against the committed result files and stops if any differ.

Run (needs `docx` and `sharp`, which are not repository dependencies): `npm i --no-save docx sharp`, then `node figs.js && node build.js` from this folder. Paths to the repository are absolute (`/Users/manoj/Downloads/rescuenet`); change `REPO` in `figs.js` and `content2.js` on another machine. `fig/HardStop2_DesignReview/` holds two diagrams reused unchanged from the Hard Stop 2 document. Fonts are Times New Roman, Arial and Courier New so Word and LibreOffice paginate the same way.
