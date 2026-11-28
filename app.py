
from flask import Flask, render_template, request, jsonify
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address

import sympy as sp
import math

from math_engine import generate_series, x
from expression_parser import parse_function
from graph_engine import generate_graph


# Flask application

app = Flask(__name__)

app.config["MAX_CONTENT_LENGTH"] = 4096


# API rate limiting

limiter = Limiter(
    get_remote_address,
    app=app,
    storage_uri="memory://"
)


# Error handlers

@app.errorhandler(429)
def rate_limit_error(error):

    return jsonify({
        "success": False,
        "error": "Too many requests. Please wait and try again."
    }), 429


@app.errorhandler(413)
def request_size_error(error):

    return jsonify({
        "success": False,
        "error": "Request is too large."
    }), 413


@app.errorhandler(500)
def internal_error(error):

    return jsonify({
        "success": False,
        "error": "Calculation could not be completed."
    }), 500


# Home page

@app.route("/")
def home():

    return render_template("index.html")


# Mathematical calculation API

@app.route("/calculate", methods=["POST"])
@limiter.limit("120 per minute")
def calculate():

    try:

        data = request.get_json(silent=True)

        # Request validation

        if not isinstance(data, dict):
            raise ValueError("Invalid request format.")

        if not isinstance(data.get("function"), str):
            raise ValueError("Invalid mathematical function.")

        function = data["function"].strip()

        method = data["method"]
        a = float(data["center"])
        n = data["degree"]

        evaluation = float(
            data.get("evaluation", 0.5)
        )

        span = float(
            data.get("span", 3)
        )

        compare_degree = data.get("compare_degree")


        # Input validation

        if not function:
            raise ValueError(
                "Please enter a mathematical function."
            )

        if len(function) > 150:
            raise ValueError("Expression is too long.")

        if method not in ("taylor", "maclaurin"):
            raise ValueError("Invalid expansion method.")

        if type(n) is not int or not 0 <= n <= 8:
            raise ValueError(
                "Degree must be between 0 and 8."
            )

        if not math.isfinite(a) or not -100 <= a <= 100:
            raise ValueError("Invalid expansion point.")

        if (
            not math.isfinite(evaluation)
            or not -100 <= evaluation <= 100
        ):
            raise ValueError("Invalid evaluation point.")

        if span not in (1, 2, 3, 5, 10):
            raise ValueError("Invalid graph range.")

        if compare_degree is not None:

            if (
                type(compare_degree) is not int
                or not 0 <= compare_degree <= 8
            ):
                raise ValueError(
                    "Invalid comparison degree."
                )


        # Maclaurin expansion point

        if method == "maclaurin":
            a = 0


        # Parse mathematical expression

        f = parse_function(function)

        a = sp.Rational(str(a))

        evaluation_x = sp.Rational(
            str(evaluation)
        )


        # Generate polynomial and solution steps

        polynomial, steps = generate_series(
            f, a, n
        )


        # Numerical approximation

        analysis = {
            "available": False,
            "evaluation": evaluation
        }

        try:

            actual = (
                f.subs(x, evaluation_x)
                .evalf(30)
            )

            approximate = (
                sp.sympify(polynomial)
                .subs(x, evaluation_x)
                .evalf(30)
            )

            if (
                actual.is_real is True
                and actual.is_finite is True
                and approximate.is_real is True
                and approximate.is_finite is True
            ):

                absolute_error = abs(
                    actual - approximate
                )

                if actual.is_zero is True:

                    relative_error = None

                else:

                    relative_error = float(
                        absolute_error / abs(actual) * 100
                    )

                actual_number = float(actual)

                approximate_number = float(
                    approximate
                )

                error_number = float(
                    absolute_error
                )

                numbers = [
                    actual_number,
                    approximate_number,
                    error_number
                ]

                if relative_error is not None:
                    numbers.append(relative_error)

                if not all(
                    math.isfinite(v) for v in numbers
                ):
                    raise ValueError(
                        "Numerical value is too large."
                    )

                analysis = {
                    "available": True,
                    "evaluation": evaluation,
                    "actual": actual_number,
                    "approximate": approximate_number,
                    "absolute_error": error_number,
                    "relative_error": relative_error
                }

            else:

                analysis["message"] = (
                    "The function or approximation is not "
                    "real and finite at this evaluation point."
                )

        except (
            ValueError,
            TypeError,
            OverflowError,
            ZeroDivisionError
        ):

            analysis["message"] = (
                "Numerical evaluation is unavailable."
            )


        # Generate main graph

        graph = generate_graph(
            f,
            polynomial,
            a,
            span
        )


        # Optional comparison polynomial

        comparison = None

        if compare_degree is not None:

            comparison_polynomial, _ = generate_series(
                f,
                a,
                compare_degree
            )

            comparison_graph = generate_graph(
                f,
                comparison_polynomial,
                a,
                span
            )

            comparison = {

                "degree": compare_degree,

                "polynomial": str(
                    comparison_polynomial
                ),

                "polynomial_latex": sp.latex(
                    comparison_polynomial
                ),

                "values": comparison_graph[
                    "approximation"
                ],

                "error": comparison_graph[
                    "error"
                ]

            }


        # Return calculation results

        return jsonify({

            "success": True,

            "function": str(f),

            "input_function": function,

            "function_latex": sp.latex(f),

            "method": method,

            "center": str(a),

            "center_numeric": float(a),

            "center_latex": sp.latex(a),

            "degree": n,

            "span": span,

            "polynomial": str(polynomial),

            "polynomial_latex": sp.latex(
                polynomial
            ),

            "analysis": analysis,

            "graph": graph,

            "comparison": comparison,

            "steps": [

                {

                    "order": step["order"],

                    "derivative": str(
                        step["derivative"]
                    ),

                    "derivative_latex": sp.latex(
                        step["derivative"]
                    ),

                    "value": str(
                        step["value"]
                    ),

                    "value_latex": sp.latex(
                        step["value"]
                    ),

                    "factorial": str(
                        step["factorial"]
                    ),

                    "coefficient": str(
                        step["coefficient"]
                    ),

                    "coefficient_latex": sp.latex(
                        step["coefficient"]
                    ),

                    "term": str(
                        step["term"]
                    ),

                    "term_latex": sp.latex(
                        step["term"]
                    )

                }

                for step in steps

            ]

        })


    # Handle expected mathematical errors

    except ValueError as error:

        return jsonify({
            "success": False,
            "error": str(error)
        }), 400


    except (
        TypeError,
        KeyError,
        AttributeError,
        OverflowError,
        ZeroDivisionError
    ):

        return jsonify({
            "success": False,
            "error": "Invalid input or mathematical operation."
        }), 400


# Start local development server

if __name__ == "__main__":

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=False
    )
