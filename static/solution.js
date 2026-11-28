// SeriesLab - Textbook Solution Renderer

async function renderSolution(data, container) {
  if (window.MathJax?.typesetClear) {
    window.MathJax.typesetClear([container]);
  }

  container.replaceChildren();
  container.classList.add("textbook-result");

  const isMaclaurin = data.method === "maclaurin";
  const a = data.center_latex;
  const n = data.degree;

  const methodName = isMaclaurin ? "Maclaurin's Series" : "Taylor's Series";

  const base =
    isMaclaurin || a === "0"
      ? "x"
      : a.startsWith("-")
        ? `\\left(x+${a.slice(1)}\\right)`
        : `\\left(x-${a}\\right)`;

  // Create a solution section

  function section(number, heading) {
    const block = document.createElement("section");
    block.className = "solution-step";

    const title = document.createElement("h3");
    title.className = "solution-heading";
    title.textContent = number + ". " + heading;

    block.appendChild(title);
    container.appendChild(block);

    return block;
  }

  // Add a mathematical equation

  function equation(parent, latex) {
    const line = document.createElement("div");

    line.className = "solution-equation";
    line.textContent = "\\[" + latex + "\\]";

    parent.appendChild(line);
  }

  // Add explanatory text

  function explanation(parent, content) {
    const paragraph = document.createElement("p");

    paragraph.className = "solution-explanation";
    paragraph.textContent = content;

    parent.appendChild(paragraph);
  }

  // Derivative notation

  function derivativeName(k, point) {
    if (k === 0) return `f(${point})`;
    if (k === 1) return `f'(${point})`;
    if (k === 2) return `f''(${point})`;
    if (k === 3) return `f'''(${point})`;

    return `f^{(${k})}(${point})`;
  }

  // STEP 1 - Given information

  const given = section("01", "Given Information");

  equation(given, `f(x)=${data.function_latex}`);

  equation(given, `a=${a},\\qquad n=${n}`);

  explanation(given, "Method: " + methodName);

  // STEP 2 - Standard textbook formula

  const formula = section("02", "Formula Used");

  explanation(formula, "Using " + methodName + " expansion:");

  if (isMaclaurin) {
    equation(
      formula,
      "\\begin{aligned}" +
        "f(x)={}&f(0)+xf'(0)\\\\ " +
        "&+\\frac{x^2}{2!}f''(0)\\\\ " +
        "&+\\frac{x^3}{3!}f'''(0)+\\cdots" +
        "\\end{aligned}",
    );
  } else {
    equation(
      formula,
      "\\begin{aligned}" +
        "f(x)={}&f(a)+(x-a)f'(a)\\\\ " +
        "&+\\frac{(x-a)^2}{2!}f''(a)\\\\ " +
        "&+\\frac{(x-a)^3}{3!}f'''(a)+\\cdots" +
        "\\end{aligned}",
    );
  }

  explanation(
    formula,
    "The infinite series represents the function " +
      "where it converges to that function. " +
      "Here we calculate a finite polynomial of degree " +
      "at most " +
      n +
      ".",
  );

  // STEP 3 - Successive differentiation

  const differentiation = section("03", "Successive Differentiation");

  data.steps.forEach(function (step) {
    equation(
      differentiation,
      derivativeName(step.order, "x") + "=" + step.derivative_latex,
    );
  });

  // STEP 4 - Evaluate derivatives

  const substitution = section("04", "Evaluate at the Expansion Point");

  explanation(substitution, "Substituting x = " + data.center);

  data.steps.forEach(function (step) {
    equation(
      substitution,
      derivativeName(step.order, a) + "=" + step.value_latex,
    );
  });

  // STEP 5 - Substitute into the series formula

  const expansion = section("05", "Substitution into the Formula");

  const terms = data.steps.map(function (step) {
    const k = step.order;
    const value = step.value_latex;

    if (k === 0) {
      return value;
    }

    if (k === 1) {
      return `${base}\\left(${value}\\right)`;
    }

    return `\\frac{${base}^{${k}}}{${k}!}` + `\\left(${value}\\right)`;
  });

  const rows = [];

  for (let i = 0; i < terms.length; i += 2) {
    rows.push(terms.slice(i, i + 2).join("+"));
  }

  equation(
    expansion,
    "\\begin{aligned}" +
      `P_{${n}}(x)={}&` +
      rows.join("\\\\ &+") +
      "\\end{aligned}",
  );

  // STEP 6 - Final polynomial

  const finalAnswer = section("06", "Final Answer");

  const answerBox = document.createElement("div");

  answerBox.className = "final-answer-box";

  const nonZeroTerms = data.steps
    .filter((step) => step.coefficient !== "0")
    .map((step) => step.term_latex);

  let polynomial = "";

  nonZeroTerms.forEach(function (term, index) {
    if (index === 0) {
      polynomial += term;
    } else {
      polynomial += term.startsWith("-") ? term : "+" + term;
    }
  });

  if (!polynomial) polynomial = "0";

  equation(answerBox, `\\boxed{P_{${n}}(x)=${polynomial}}`);

  finalAnswer.appendChild(answerBox);

  explanation(
    finalAnswer,
    "This polynomial approximates the original " +
      "function near the expansion point.",
  );

  // Render all mathematical equations

  // STEP 7 - Numerical approximation

  const numerical = section("07", "Numerical Approximation and Error");

  const analysis = data.analysis;

  if (analysis && analysis.available) {
    const point = analysis.evaluation;

    explanation(
      numerical,
      "Comparing the actual and approximate " +
        "function values at x = " +
        point,
    );

    equation(
      numerical,
      `f(${point})\\approx ${analysis.actual.toPrecision(10)}`,
    );

    equation(
      numerical,
      `P_{${n}}(${point})\\approx ${analysis.approximate.toPrecision(10)}`,
    );

    explanation(numerical, "Absolute error:");

    equation(numerical, "E=|f(x)-P_n(x)|");

    explanation(numerical, analysis.absolute_error.toExponential(8));

    explanation(numerical, "Relative percentage error:");

    equation(numerical, "E_r=\\frac{|f(x)-P_n(x)|}{|f(x)|}" + "\\times100\\%");

    explanation(
      numerical,
      analysis.relative_error === null
        ? "Undefined because the actual value is zero."
        : analysis.relative_error.toPrecision(8) + "%",
    );
  } else {
    explanation(
      numerical,
      analysis?.message || "Numerical evaluation is unavailable.",
    );
  }

  try {
    if (window.MathJax?.startup?.promise) {
      await window.MathJax.startup.promise;
    }

    if (window.MathJax?.typesetPromise) {
      await window.MathJax.typesetPromise([container]);
    }
  } catch (error) {
    console.error("Math rendering error:", error);
  }
}
