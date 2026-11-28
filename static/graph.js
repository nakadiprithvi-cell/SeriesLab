let latestExperiment = null;

function updateGraphData(data) {
  latestExperiment = data;

  document.getElementById("graph-empty").hidden = true;

  document.getElementById("graph-workspace").hidden = false;

  document.getElementById("graph-function").textContent =
    "f(x) = " + data.function;

  document.getElementById("graph-details").textContent =
    "Expansion point: " + data.center + " | Polynomial degree: " + data.degree;

  const polynomialBox = document.getElementById("graph-polynomial");

  if (window.MathJax?.typesetClear) {
    MathJax.typesetClear([polynomialBox]);
  }

  polynomialBox.textContent =
    "\\(P_{" + data.degree + "}(x)=" + data.polynomial_latex + "\\)";

  if (window.MathJax?.typesetPromise) {
    MathJax.typesetPromise([polynomialBox]).catch(console.error);
  }

  updateGraphStatistics(data.analysis);

  if (!document.getElementById("visualise-page").hidden) {
    drawGraphs();
  }
}

function updateGraphStatistics(analysis) {
  const actual = document.getElementById("graph-actual");

  const approximate = document.getElementById("graph-approximate");

  const error = document.getElementById("graph-error");

  const relative = document.getElementById("graph-relative");

  if (!analysis || !analysis.available) {
    actual.textContent = "Unavailable";
    approximate.textContent = "Unavailable";
    error.textContent = "Unavailable";
    relative.textContent = "Unavailable";

    return;
  }

  actual.textContent = analysis.actual.toPrecision(8);

  approximate.textContent = analysis.approximate.toPrecision(8);

  error.textContent = analysis.absolute_error.toExponential(4);

  relative.textContent =
    analysis.relative_error === null
      ? "Undefined"
      : analysis.relative_error.toPrecision(5) + "%";
}

function createGraphLayout(yLabel, graph) {
  const mobile = window.innerWidth < 760;

  return {
    paper_bgcolor: "#111a2b",

    plot_bgcolor: "#0c1322",

    font: {
      color: "#cbd5e1",
      family: "Segoe UI, Arial",
      size: mobile ? 10 : 12,
    },

    autosize: true,

    margin: {
      l: mobile ? 48 : 65,
      r: 15,
      t: 65,
      b: 45,
    },

    xaxis: {
      title: "x",

      range: [graph.x[0], graph.x[graph.x.length - 1]],

      gridcolor: "#25334b",
      zerolinecolor: "#64748b",
    },

    yaxis: {
      title: yLabel,
      gridcolor: "#25334b",
      zerolinecolor: "#64748b",
      autorange: true,
    },

    legend: {
      orientation: "h",
      x: 0,
      y: 1.05,
    },

    hovermode: "closest",
  };
}

function drawGraphs() {
  if (!latestExperiment) return;

  if (!window.Plotly) {
    document.getElementById("graph-container").textContent =
      "Graph library unavailable.";

    return;
  }

  const data = latestExperiment;
  const graph = data.graph;

  if (!graph) return;

  const traces = [
    {
      x: graph.x,
      y: graph.original,
      type: "scatter",
      mode: "lines",
      name: "Original function",
      connectgaps: false,
      line: {
        color: "#34d399",
        width: 3,
      },
    },

    {
      x: graph.x,
      y: graph.approximation,
      type: "scatter",
      mode: "lines",
      name: "Degree " + data.degree,
      connectgaps: false,
      line: {
        color: "#60a5fa",
        width: 3,
        dash: "dash",
      },
    },
  ];

  if (data.comparison) {
    traces.push({
      x: graph.x,
      y: data.comparison.values,

      type: "scatter",
      mode: "lines",

      name: "Comparison: Degree " + data.comparison.degree,

      connectgaps: false,

      line: {
        color: "#c084fc",
        width: 2.5,
        dash: "dot",
      },
    });
  }

  if (data.analysis?.available) {
    traces.push({
      x: [data.analysis.evaluation, data.analysis.evaluation],

      y: [data.analysis.actual, data.analysis.approximate],

      type: "scatter",
      mode: "markers",

      name: "Evaluation point",

      marker: {
        color: "#fbbf24",
        size: 9,
      },
    });
  }

  const layout = createGraphLayout("f(x)", graph);

  const center = data.center_numeric;

  layout.shapes = [
    {
      type: "line",

      x0: center,
      x1: center,

      y0: 0,
      y1: 1,

      xref: "x",
      yref: "paper",

      line: {
        color: "#a78bfa",
        width: 1.5,
        dash: "dot",
      },
    },
  ];

  const config = {
    responsive: true,
    displaylogo: false,
    scrollZoom: false,
  };

  Plotly.react("graph-container", traces, layout, config);

  // Draw error graph only when expanded

  if (!document.getElementById("error-panel").open) {
    return;
  }

  const errorTraces = [
    {
      x: graph.x,
      y: graph.error,

      type: "scatter",
      mode: "lines",

      name: "Degree " + data.degree,

      connectgaps: false,

      line: {
        color: "#fbbf24",
        width: 2.5,
      },

      fill: "tozeroy",

      fillcolor: "rgba(251,191,36,0.08)",
    },
  ];

  if (data.comparison) {
    errorTraces.push({
      x: graph.x,
      y: data.comparison.error,

      type: "scatter",
      mode: "lines",

      name: "Degree " + data.comparison.degree,

      connectgaps: false,

      line: {
        color: "#c084fc",
        width: 2.5,
        dash: "dot",
      },
    });
  }

  Plotly.react(
    "error-graph",

    errorTraces,

    createGraphLayout("Absolute error", graph),

    config,
  );
}

document
  .querySelector('[data-page="visualise"]')
  .addEventListener("click", function () {
    requestAnimationFrame(drawGraphs);
  });

document.getElementById("error-panel").addEventListener("toggle", function () {
  if (this.open && latestExperiment) {
    requestAnimationFrame(drawGraphs);
  }
});
