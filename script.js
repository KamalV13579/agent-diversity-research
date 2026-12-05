const numberFormat = new Intl.NumberFormat("en-US");
const tokenFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

function formatTokens(value) {
  if (value >= 1000000) return `${(value / 1000000).toFixed(2)}M`;
  if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
  return tokenFormat.format(value);
}

function setText(id, value) {
  const node = document.getElementById(id);
  if (node) node.textContent = value;
}

function createChartRow(row, value, max, displayValue, coverage, isToken) {
  const element = document.createElement("div");
  element.className = `chart-row${row.kind === "baseline" ? " is-baseline" : ""}`;

  const label = document.createElement("div");
  label.className = "chart-label";
  const name = document.createElement("strong");
  name.textContent = row.name;
  const detail = document.createElement("span");
  detail.textContent = row.detail;
  label.append(name, detail);

  const track = document.createElement("div");
  track.className = "bar-track";
  track.setAttribute("role", "progressbar");
  track.setAttribute("aria-label", `${row.name}: ${displayValue}`);
  track.setAttribute("aria-valuemin", "0");
  track.setAttribute("aria-valuemax", String(max));
  track.setAttribute("aria-valuenow", String(value));
  const fill = document.createElement("div");
  fill.className = "bar-fill";
  fill.style.width = `${Math.max(2, (value / max) * 100)}%`;
  track.append(fill);

  const result = document.createElement("div");
  result.className = "chart-value";
  result.textContent = displayValue;
  if (coverage !== null) {
    const note = document.createElement("small");
    note.textContent = coverage;
    result.append(note);
  }
  element.append(label, track, result);
  if (isToken) element.classList.add("token-row");
  return element;
}

function renderMatrix(matrix, index) {
  const panel = document.getElementById("matrix-panel");
  panel.setAttribute("aria-labelledby", `tab-${matrix.id}`);
  setText("matrix-index", `Matrix ${index + 1} / 3`);
  setText("matrix-title", matrix.title);
  setText("matrix-subtitle", matrix.subtitle);
  setText("matrix-budget", matrix.budget);
  setText("token-basis", matrix.tokenMetric);
  setText("token-note", matrix.tokenNote);
  setText("matrix-summary", matrix.summary);

  const runFacts = document.getElementById("matrix-facts");
  runFacts.replaceChildren();
  const runtimes = matrix.rows.map((row) => row.minutes);
  const minTime = Math.min(...runtimes).toFixed(1);
  const maxTime = Math.max(...runtimes).toFixed(1);
  const workerSet = [...new Set(matrix.rows.map((row) => row.workers))].sort((a, b) => a - b);
  const workerDescription = workerSet.length === 1
    ? `${workerSet[0]} concurrent trial${workerSet[0] === 1 ? "" : "s"}`
    : `${workerSet.join(" / ")} concurrent trials by condition`;
  const facts = [matrix.models, matrix.attempts, `Elapsed wall-clock: ${minTime}–${maxTime} min`, workerDescription];
  for (const fact of facts) {
    const span = document.createElement("span");
    span.className = "run-fact";
    span.textContent = fact;
    runFacts.append(span);
  }

  const passes = document.getElementById("pass-chart");
  const tokens = document.getElementById("token-chart");
  passes.replaceChildren();
  tokens.replaceChildren();
  const maxTokens = Math.max(...matrix.rows.map((row) => row.tokens));
  for (const row of matrix.rows) {
    passes.append(createChartRow(row, row.passed, 50, `${row.passed}/50`, null, false));
    const coverage = row.tokenCoverage < 50 ? `${row.tokenCoverage}/50 logs` : null;
    tokens.append(createChartRow(row, row.tokens, maxTokens, formatTokens(row.tokens), coverage, true));
  }

  setText("token-scale", `0 — ${formatTokens(maxTokens)}`);
  const tabs = document.querySelectorAll(".matrix-tab");
  tabs.forEach((tab) => {
    const active = tab.dataset.matrix === matrix.id;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
  });

}

function renderTrace(trace) {
  setText("trace-task", trace.task);
  setText("trace-matrix", `${trace.matrix} · ${trace.models}`);
  setText("trace-change", trace.change);
  setText("trace-result", trace.result);
  setText("trace-checks", trace.checks);
  const steps = document.getElementById("trace-steps");
  steps.replaceChildren();
  for (const item of trace.sequence) {
    const li = document.createElement("li");
    li.textContent = item;
    steps.append(li);
  }
}

async function startPage() {
  const response = await fetch("data/study.json");
  if (!response.ok) throw new Error(`Study data request failed: ${response.status}`);
  window.studyData = await response.json();
  renderTrace(window.studyData.trace);
  const tabs = [...document.querySelectorAll(".matrix-tab")];
  const selectMatrix = (id) => {
    const index = window.studyData.matrices.findIndex((matrix) => matrix.id === id);
    if (index >= 0) renderMatrix(window.studyData.matrices[index], index);
  };
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectMatrix(tab.dataset.matrix));
    tab.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight" && event.key !== "Home" && event.key !== "End") return;
      event.preventDefault();
      let next = index;
      if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
      if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
      if (event.key === "Home") next = 0;
      if (event.key === "End") next = tabs.length - 1;
      tabs[next].focus();
      selectMatrix(tabs[next].dataset.matrix);
    });
  });
  selectMatrix("matrix-1");
}

startPage().catch((error) => {
  console.error(error);
  setText("matrix-title", "Results could not be loaded");
  setText("matrix-subtitle", "Check that the site is served over HTTP and that data/study.json is available.");
});
