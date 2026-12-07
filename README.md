# Does Agent Diversity Help?

A static research write-up comparing role diversity and model diversity in coding agents on a fixed subset of SWE-bench Verified.

**Live site:** [https://kamalv13579.github.io/agent-diversity-research/](https://kamalv13579.github.io/agent-diversity-research/)

## Preview locally

This site uses plain HTML, CSS, and JavaScript; it has no build step or package dependencies. From this directory, run:

```powershell
python -m http.server 8000
```

Then open <http://localhost:8000>.

## Contents

- `index.html`, `styles.css`, and `script.js`: responsive research page and interactive matrix charts.
- `data/study.json`: condition-level results, budgets, token metrics, runtime, and the example execution trace.
- `data/task-sample.csv`: the 50 benchmark task IDs used across conditions.
- `data/results-summary.csv`: downloadable summary of the condition-level results.

## Measurement notes

- Task success is the Harbor verifier reward: 1.0 for a pass, 0.0 otherwise. Each condition reports passes out of 50; agent exceptions are unsuccessful trials.
- Matrix 1 and Matrix 3 use recorded input-plus-output token totals. Matrix 2 uses the mean of final token counts found in task stdout logs, with incomplete coverage; those values are explicitly labeled as partial log indicators.
- Harbor did not report provider billing costs. Token counts are not dollar costs.
- Elapsed job times are shown with their concurrency settings. Different concurrency means wall-clock time is not a clean speed comparison.
- The sample combines 15 previously evaluated held-out cases with 35 additional cases, so it is not a wholly untouched holdout set.
- The four-role pipeline is not part of the reported comparisons on this site.

## References

- Wei et al. (2026), [Agentic Reasoning for Large Language Models](https://arxiv.org/abs/2601.12538), Section 5.
- Hong et al. (2024), [MetaGPT: Meta Programming for a Multi-Agent Collaborative Framework](https://openreview.net/forum?id=VtmBAGCN7o).
- [SWE-bench Verified](https://www.swebench.com/verified.html).
- OpenAI, [Why we no longer evaluate SWE-bench Verified](https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/).
