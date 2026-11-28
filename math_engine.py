
import sympy as sp
from math import factorial as calculate_factorial
from typing import cast


# Define mathematical variable

x = sp.Symbol("x", real=True)


# Mathematical complexity limits

MAX_DEGREE = 8
MAX_FUNCTION_OPS = 100
MAX_DERIVATIVE_OPS = 500
MAX_POLYNOMIAL_OPS = 1000


def check_complexity(expression, limit):

    if sp.count_ops(expression) > limit:
        raise ValueError(
            "Expression is too complex. "
            "Try a simpler function or a lower degree."
        )


# Taylor and Maclaurin series generator

def generate_series(f, a, n):

    if type(n) is not int or not 0 <= n <= MAX_DEGREE:
        raise ValueError(
            "Degree must be between 0 and 8."
        )

    f = sp.sympify(f)
    a = sp.sympify(a)

    if f.free_symbols - {x}:
        raise ValueError(
            "Only the variable x is supported."
        )

    if a.is_real is not True or a.is_finite is not True:
        raise ValueError("Invalid expansion point.")

    check_complexity(f, MAX_FUNCTION_OPS)

    polynomial = sp.S.Zero
    derivative = f
    steps = []

    for k in range(n + 1):

        # Check derivative complexity

        check_complexity(
            derivative,
            MAX_DERIVATIVE_OPS
        )

        # Substitute expansion point

        value = cast(
            sp.Expr,
            derivative.subs(x, a)
        )

        # Validate derivative value

        if (
            getattr(value, "is_finite", None) is not True
            or getattr(value, "is_real", None) is not True
        ):
            raise ValueError(
                "Invalid derivative at expansion point."
            )

        check_complexity(
            value,
            MAX_DERIVATIVE_OPS
        )

        # Calculate factorial

        factorial = calculate_factorial(k)

        # Calculate coefficient

        coefficient = cast(
            sp.Expr,
            sp.Mul(
                value,
                sp.Rational(1, factorial)
            )
        )

        # Generate individual term

        term = coefficient * (x - a) ** k

        # Add term to polynomial

        polynomial += term

        check_complexity(
            polynomial,
            MAX_POLYNOMIAL_OPS
        )

        # Store mathematical steps

        steps.append({
            "order": k,
            "derivative": derivative,
            "value": value,
            "factorial": factorial,
            "coefficient": coefficient,
            "term": term
        })

        # Calculate next derivative

        if k < n:

            derivative = sp.diff(
                derivative,
                x
            )

    return polynomial, steps


# Test mathematical engine

if __name__ == "__main__":

    f = sp.sin(x)
    a = 0
    n = 5

    polynomial, steps = generate_series(f, a, n)

    print("Mathematical engine working!")
    print("Given function:", f)
    print("Expansion point:", a)
    print("Polynomial degree:", n)

    print("\nSuccessive derivatives:")

    for step in steps:

        print(
            "Order:", step["order"],
            "| Derivative:", step["derivative"],
            "| Value:", step["value"],
            "| Term:", step["term"]
        )

    print("\nFinal expansion:")
    print(polynomial)
