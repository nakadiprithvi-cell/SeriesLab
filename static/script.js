const method = document.getElementById("method");
const center = document.getElementById("center");
const calculateButton = document.getElementById("calculate");
const result = document.getElementById("result");

// Change expansion method

method.addEventListener("change", function () {
  if (method.value === "maclaurin") {
    center.value = 0;
    center.disabled = true;
  } else {
    center.disabled = false;
  }
});

// Generate series expansion

calculateButton.addEventListener("click", async function () {
  const f = document.getElementById("function").value.trim();

  const degreeInput = document.getElementById("degree").value;

  const a = Number(center.value);
  const n = Number(degreeInput);

  // Validate inputs

  if (
    !f ||
    degreeInput === "" ||
    !Number.isInteger(n) ||
    n < 0 ||
    n > 8 ||
    center.value === "" ||
    !Number.isFinite(a)
  ) {
    result.textContent = "Please enter valid inputs.";
    return;
  }

  result.textContent = "Calculating...";
  calculateButton.disabled = true;

  try {
    // Send inputs to Python
    const evaluationInput = document.getElementById("evaluation").value;

    const evaluation = Number(evaluationInput);

    if (evaluationInput.trim() === "" || !Number.isFinite(evaluation)) {
      result.textContent = "Please enter a valid evaluation point.";

      return;
    }
    const response = await fetch("/calculate", {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        function: f,
        method: method.value,
        center: a,
        degree: n,
        evaluation: evaluation,
      }),
    });

    // Receive results from Python

    const data = await response.json();

    if (!data.success) {
      result.textContent = data.error;
      return;
    }

    await renderSolution(data, result);
    updateGraphData(data);
    initialiseExperiment(data);
  } catch (error) {
    result.textContent = "Unable to connect to the mathematical engine.";
  } finally {
    calculateButton.disabled = false;
  }
});

// Scientific Mathematical Keyboard

const functionInput = document.getElementById("function");
const keyboard = document.getElementById("math-keyboard");
const keyboardToggle = document.getElementById("toggle-keyboard");
const mathPreview = document.getElementById("math-preview");

const mathKeys = [
  // Trigonometric functions
  ["sin", "sin("],
  ["cos", "cos("],
  ["tan", "tan("],
  ["sec", "sec("],
  ["cosec", "cosec("],
  ["cot", "cot("],

  // Inverse trigonometric functions
  ["sin⁻¹", "asin("],
  ["cos⁻¹", "acos("],
  ["tan⁻¹", "atan("],
  ["sec⁻¹", "asec("],
  ["cosec⁻¹", "acosec("],
  ["cot⁻¹", "acot("],

  // Hyperbolic functions
  ["sinh", "sinh("],
  ["cosh", "cosh("],
  ["tanh", "tanh("],
  ["sech", "sech("],
  ["cosech", "cosech("],
  ["coth", "coth("],

  // Logarithms and exponential
  ["ln", "ln("],
  ["log", "log("],
  ["eˣ", "e^("],
  ["√", "sqrt("],
  ["π", "pi"],
  ["e", "e"],

  // Variables and powers
  ["x", "x"],
  ["x²", "^2"],
  ["x³", "^3"],
  ["xⁿ", "^("],
  ["(", "("],
  [")", ")"],

  // Numerical keyboard
  ["7", "7"],
  ["8", "8"],
  ["9", "9"],
  ["÷", "/"],
  ["⌫", "backspace"],
  ["AC", "clear"],

  ["4", "4"],
  ["5", "5"],
  ["6", "6"],
  ["×", "*"],
  ["+", "+"],
  ["−", "-"],

  ["1", "1"],
  ["2", "2"],
  ["3", "3"],
  ["0", "0"],
  [".", "."],
  ["^", "^"],
];

// Update mathematical preview

function updateMathPreview() {
  let expression = functionInput.value;

  expression = expression
    .replaceAll("**", "^")
    .replaceAll("*", " × ")
    .replaceAll("/", " ÷ ")
    .replaceAll("pi", "π")
    .replace(/\^2(?![\d.])/g, "²")
    .replace(/\^3(?![\d.])/g, "³")
    .replaceAll("sqrt(", "√(")
    .replaceAll("asin(", "sin⁻¹(")
    .replaceAll("acos(", "cos⁻¹(")
    .replaceAll("atan(", "tan⁻¹(");

  mathPreview.textContent = "f(x) = " + expression;
}

// Insert characters at the cursor

function insertMathValue(value) {
  const start = functionInput.selectionStart ?? functionInput.value.length;

  const end = functionInput.selectionEnd ?? functionInput.value.length;

  if (value === "clear") {
    functionInput.value = "";

    functionInput.setSelectionRange(0, 0);
  } else if (value === "backspace") {
    const deleteFrom = start === end ? Math.max(0, start - 1) : start;

    functionInput.value =
      functionInput.value.slice(0, deleteFrom) + functionInput.value.slice(end);

    functionInput.setSelectionRange(deleteFrom, deleteFrom);
  } else {
    functionInput.value =
      functionInput.value.slice(0, start) +
      value +
      functionInput.value.slice(end);

    const newPosition = start + value.length;

    functionInput.setSelectionRange(newPosition, newPosition);
  }

  functionInput.focus();

  updateMathPreview();
}

// Generate keyboard buttons

mathKeys.forEach(function (key, index) {
  const button = document.createElement("button");

  button.type = "button";
  button.className = "math-key";
  button.textContent = key[0];

  if (index < 15) {
    button.classList.add("special");
  }

  if (key[1] === "clear") {
    button.classList.add("danger");
  }

  button.addEventListener("mousedown", function (event) {
    event.preventDefault();
  });

  button.addEventListener("click", function () {
    insertMathValue(key[1]);
  });

  keyboard.appendChild(button);
});

// Show or hide keyboard

keyboardToggle.addEventListener("click", function () {
  keyboard.hidden = !keyboard.hidden;

  keyboardToggle.textContent = keyboard.hidden
    ? "Scientific Keyboard"
    : "Hide Scientific Keyboard";
});

// Update preview during manual typing

functionInput.addEventListener("input", updateMathPreview);

updateMathPreview();
