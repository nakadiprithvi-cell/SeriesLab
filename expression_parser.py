
import ast
import math
import sympy as sp

from math_engine import x


FUNCTIONS = {
    "sin": sp.sin,
    "cos": sp.cos,
    "tan": sp.tan,
    "sec": sp.sec,
    "cosec": sp.csc,
    "csc": sp.csc,
    "cot": sp.cot,

    "asin": sp.asin,
    "acos": sp.acos,
    "atan": sp.atan,
    "asec": sp.asec,
    "acosec": sp.acsc,
    "acsc": sp.acsc,
    "acot": sp.acot,

    "sinh": sp.sinh,
    "cosh": sp.cosh,
    "tanh": sp.tanh,
    "sech": sp.sech,
    "cosech": sp.csch,
    "csch": sp.csch,
    "coth": sp.coth,

    "exp": sp.exp,
    "log": sp.log,
    "ln": sp.log,
    "sqrt": sp.sqrt
}


CONSTANTS = {
    "x": x,
    "pi": sp.pi,
    "e": sp.E
}


def parse_function(expression):

    expression = expression.strip()

    if not expression:
        raise ValueError("Please enter a function.")

    if len(expression) > 150:
        raise ValueError("Expression is too long.")

    expression = expression.replace("^", "**")
    expression = expression.replace("×", "*")
    expression = expression.replace("÷", "/")
    expression = expression.replace("−", "-")
    expression = expression.replace("π", "pi")

    try:
        tree = ast.parse(expression, mode="eval")

    except SyntaxError:
        raise ValueError(
            "Invalid mathematical expression. "
            "Check brackets and multiplication signs."
        )

    if sum(1 for _ in ast.walk(tree)) > 100:
        raise ValueError("Expression is too complex.")

    validate_tree(tree.body)

    return convert_node(tree.body)


def validate_tree(node, depth=0):

    if depth > 12:
        raise ValueError("Expression nesting is too deep.")

    if isinstance(node, ast.Constant):

        if type(node.value) not in (int, float):
            raise ValueError("Invalid number.")

        if not -1000000 <= node.value <= 1000000:
            raise ValueError(
                "Number is outside the allowed range."
            )

        if not math.isfinite(node.value):
            raise ValueError("Invalid number.")

    if isinstance(node, ast.BinOp):

        if isinstance(node.op, ast.Pow):

            exponent = node.right

            if isinstance(exponent, ast.UnaryOp):
                exponent = exponent.operand

            if isinstance(exponent, ast.Constant):

                if type(exponent.value) not in (int, float):
                    raise ValueError("Invalid exponent.")

                if abs(exponent.value) > 20:
                    raise ValueError("Exponent is too large.")

            elif not (
                isinstance(exponent, ast.Name)
                and exponent.id == "x"
            ):

                raise ValueError(
                    "Use a simple numeric exponent or x."
                )

    for child in ast.iter_child_nodes(node):

        validate_tree(child, depth + 1)


def convert_node(node):

    if isinstance(node, ast.Constant):

        if type(node.value) in (int, float):

            if abs(node.value) > 1000000:
                raise ValueError("Number is too large.")

            return sp.Rational(str(node.value))

        raise ValueError("Invalid number.")


    if isinstance(node, ast.Name):

        if node.id in CONSTANTS:
            return CONSTANTS[node.id]

        raise ValueError(
            f"Unknown variable: {node.id}"
        )


    if isinstance(node, ast.BinOp):

        left = convert_node(node.left)
        right = convert_node(node.right)

        if isinstance(node.op, ast.Add):

            return sp.Add(
                left, right, evaluate=False
            )

        if isinstance(node.op, ast.Sub):

            return sp.Add(
                left,
                sp.Mul(-1, right, evaluate=False),
                evaluate=False
            )

        if isinstance(node.op, ast.Mult):

            return sp.Mul(
                left, right, evaluate=False
            )

        if isinstance(node.op, ast.Div):

            return sp.Mul(
                left,
                sp.Pow(right, -1, evaluate=False),
                evaluate=False
            )

        if isinstance(node.op, ast.Pow):

            if right.is_number:

                if right.count_ops() > 3:
                    raise ValueError(
                        "Exponent is too complex."
                    )

                if right.is_real is not True:
                    raise ValueError("Invalid exponent.")

                if abs(float(right)) > 20:
                    raise ValueError(
                        "Exponent is too large."
                    )

            return sp.Pow(
                left, right, evaluate=False
            )


    if isinstance(node, ast.UnaryOp):

        value = convert_node(node.operand)

        if isinstance(node.op, ast.USub):

            return sp.Mul(
                -1, value, evaluate=False
            )

        if isinstance(node.op, ast.UAdd):

            return value


    if isinstance(node, ast.Call):

        if (
            isinstance(node.func, ast.Name)
            and node.func.id in FUNCTIONS
            and len(node.args) == 1
            and not node.keywords
        ):

            function = FUNCTIONS[node.func.id]

            argument = convert_node(node.args[0])

            return function(
                argument, evaluate=False
            )


    raise ValueError(
        "Unsupported mathematical expression."
    )


if __name__ == "__main__":

    examples = [
        "sin(x)",
        "sin(2*x)",
        "e^x",
        "x^4+3*x^2+1",
        "log(1+x)",
        "sqrt(1+x)",
        "exp(x)*sin(x)",
        "1/(1+x^2)",
        "atan(x)"
    ]

    for example in examples:

        try:

            result = parse_function(example)

            print("Input:", example)
            print("Parsed:", result)
            print()

        except ValueError as error:

            print(error)
