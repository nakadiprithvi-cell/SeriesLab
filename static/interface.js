// SeriesLab - Interface Controller

const navButtons = document.querySelectorAll(".nav-button");

const appPages = document.querySelectorAll(".page");

// Page navigation

navButtons.forEach(function (button) {
  button.addEventListener("click", async function () {
    const pageName = button.dataset.page;

    appPages.forEach(function (page) {
      page.hidden = page.id !== pageName + "-page";
    });

    navButtons.forEach(function (item) {
      item.classList.remove("active");
    });

    button.classList.add("active");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });

    // Render equations on the selected page

    try {
      if (window.MathJax?.startup?.promise) {
        await window.MathJax.startup.promise;
      }

      if (window.MathJax?.typesetPromise) {
        const page = document.getElementById(pageName + "-page");

        await window.MathJax.typesetPromise([page]);
      }
    } catch (error) {
      console.error("Equation rendering error:", error);
    }
  });
});

// Quick mathematical examples

const exampleSelect = document.getElementById("example");

exampleSelect.addEventListener("change", function () {
  if (!exampleSelect.value) return;

  const input = document.getElementById("function");

  input.value = exampleSelect.value;

  input.dispatchEvent(new Event("input"));

  input.focus();
});
