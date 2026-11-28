
import numpy as np
import sympy as sp

from math_engine import x


def generate_graph(f, polynomial, center, span=3):

    # Generate 601 equally spaced x coordinates

    center = float(center)

    x_values = np.linspace(
        center - span,
        center + span,
        601
    )

    # Convert symbolic expressions
    # into numerical functions

    original_function = sp.lambdify(
        x, f, modules="numpy"
    )

    approximate_function = sp.lambdify(
        x, polynomial, modules="numpy"
    )

    def evaluate(function):

        results = []

        for point in x_values:

            try:

                with np.errstate(all="ignore"):

                    value = complex(
                        function(float(point))
                    )

                if (
                    value.imag == 0
                    and np.isfinite(value.real)
                ):

                    results.append(
                        float(value.real)
                    )

                else:

                    results.append(None)

            except (
                ValueError,
                TypeError,
                OverflowError,
                ZeroDivisionError
            ):

                results.append(None)

        return results

    # Calculate both curves

    original_values = evaluate(
        original_function
    )

    approximate_values = evaluate(
        approximate_function
    )

    # Calculate absolute error at each point

    error_values = []

    for actual, approximate in zip(
        original_values,
        approximate_values
    ):

        if actual is None or approximate is None:

            error_values.append(None)

        else:

            error = abs(actual - approximate)

            error_values.append(
                error if np.isfinite(error) else None
            )

    # Return graph coordinates

    return {
        "x": x_values.tolist(),
        "original": original_values,
        "approximation": approximate_values,
        "error": error_values
    }


# Test the graphical engine

if __name__ == "__main__":

    f = sp.sin(x)

    polynomial = (
        x - x**3 / 6 + x**5 / 120
    )

    graph = generate_graph(
        f, polynomial, 0
    )

    print("Graph engine working!")

    print(
        "Total graph points:",
        len(graph["x"])
    )

    print(
        "Original value at center:",
        graph["original"][300]
    )

    print(
        "Approximate value at center:",
        graph["approximation"][300]
    )
