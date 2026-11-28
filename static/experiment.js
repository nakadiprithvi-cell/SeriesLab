// SeriesLab - Interactive Experiment Controller

const liveDegree = document.getElementById("live-degree");

const liveEvaluation = document.getElementById("live-evaluation");

const liveDegreeValue = document.getElementById("live-degree-value");

const liveEvaluationValue = document.getElementById("live-evaluation-value");

const liveStatus = document.getElementById("live-status");

const resetExperiment = document.getElementById("reset-experiment");

const graphRange = document.getElementById("graph-range");

const compareDegree = document.getElementById("compare-degree");

let experimentTimer;
let experimentController;
let originalExperiment = null;

function initialiseExperiment(data) {
  clearTimeout(experimentTimer);

  experimentController?.abort();

  originalExperiment = {
    function: data.input_function || data.function,

    method: data.method,

    center: data.center_numeric,

    degree: data.degree,

    evaluation: data.analysis.evaluation,
  };

  liveDegree.value = data.degree;

  graphRange.value = "3";

  compareDegree.value = "none";

  updateEvaluationRange(originalExperiment.evaluation);

  updateControlLabels();

  liveStatus.textContent = "Adjust the controls to explore.";
}

function updateEvaluationRange(point) {
  const center = originalExperiment.center;
  const span = Number(graphRange.value);

  const min = Math.max(-100, center - span);
  const max = Math.min(100, center + span);

  liveEvaluation.min = min;
  liveEvaluation.max = max;

  liveEvaluation.step = "any";

  liveEvaluation.value = Math.max(min, Math.min(max, point));
}

function updateControlLabels() {
  liveDegreeValue.textContent = liveDegree.value;

  liveEvaluationValue.textContent = Number(liveEvaluation.value).toFixed(3);
}

async function refreshExperiment() {
  if (!originalExperiment) return;

  experimentController?.abort();

  const controller = new AbortController();

  experimentController = controller;

  liveStatus.textContent = "Updating...";

  try {
    const response = await fetch("/calculate", {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      signal: controller.signal,

      body: JSON.stringify({
        ...originalExperiment,

        degree: Number(liveDegree.value),

        evaluation: Number(liveEvaluation.value),

        span: Number(graphRange.value),

        compare_degree:
          compareDegree.value === "none" ? null : Number(compareDegree.value),
      }),
    });

    const data = await response.json();

    if (controller.signal.aborted) return;

    if (!data.success) {
      throw new Error(data.error);
    }

    updateGraphData(data);

    liveStatus.textContent = "Experiment updated.";
  } catch (error) {
    if (error.name === "AbortError") return;

    liveStatus.textContent = error.message || "Unable to update.";
  }
}

function scheduleExperiment() {
  updateControlLabels();

  clearTimeout(experimentTimer);

  experimentController?.abort();

  experimentTimer = setTimeout(refreshExperiment, 250);
}

liveDegree.addEventListener("input", scheduleExperiment);

liveEvaluation.addEventListener("input", scheduleExperiment);

compareDegree.addEventListener("change", scheduleExperiment);

graphRange.addEventListener("change", function () {
  if (!originalExperiment) return;

  updateEvaluationRange(Number(liveEvaluation.value));

  scheduleExperiment();
});

resetExperiment.addEventListener("click", function () {
  if (!originalExperiment) return;

  liveDegree.value = originalExperiment.degree;

  graphRange.value = "3";

  compareDegree.value = "none";

  updateEvaluationRange(originalExperiment.evaluation);

  scheduleExperiment();
});
