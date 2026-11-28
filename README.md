# SeriesLab

### An Interactive Taylor and Maclaurin Series Approximation System

![Python](https://img.shields.io/badge/Python-3.13-blue)
![Flask](https://img.shields.io/badge/Framework-Flask-green)
![Version](https://img.shields.io/badge/Version-1.0.0-blue)
![Status](https://img.shields.io/badge/Status-Working-success)

## Overview

SeriesLab is an interactive mathematical learning and visualisation platform designed to demonstrate Taylor and Maclaurin series expansions through symbolic computation, step-by-step solutions, numerical approximation and dynamic graphical analysis.

The project bridges the gap between theoretical mathematics and computational applications.

## Key Features

- Taylor and Maclaurin series expansion
- Custom mathematical function input
- Integrated scientific keyboard
- Symbolic differentiation
- Step-by-step mathematical solutions
- Polynomial approximation up to degree 8
- Interactive graphical visualisation
- Real-time degree adjustment
- Adjustable evaluation point
- Comparison between polynomial degrees
- Absolute and relative error analysis
- Mathematical input validation
- Responsive user interface
- Offline functionality after installation

## Mathematical Foundation

The Taylor polynomial of degree n for a function f(x), expanded about a point a, is:

$$
P_n(x)=\sum_{k=0}^{n}\frac{f^{(k)}(a)}{k!}(x-a)^k
$$

The Maclaurin series is a special case of the Taylor series where a = 0.

$$
P_n(x)=\sum_{k=0}^{n}\frac{f^{(k)}(0)}{k!}x^k
$$

SeriesLab computes successive derivatives, evaluates them at the expansion point and constructs the corresponding polynomial approximation.

## Technology Stack

| Technology | Purpose                         |
| ---------- | ------------------------------- |
| Python     | Backend computation             |
| Flask      | Web application framework       |
| SymPy      | Symbolic mathematics            |
| NumPy      | Numerical computation           |
| Plotly.js  | Interactive graphs              |
| MathJax    | Mathematical equation rendering |
| HTML       | Application structure           |
| CSS        | Responsive interface            |
| JavaScript | Client-side interaction         |

## System Architecture

```mermaid
flowchart TD
    A[User Interface] --> B[Flask Backend]
    B --> C[Expression Parser]
    C --> D[Mathematical Engine]
    D --> E[Graph Engine]
    D --> F[Step-by-Step Solution]
    E --> G[Interactive Visualisation]
    F --> A
    G --> A
```

## Project Structure

```text
SeriesLab/
├── app.py
├── math_engine.py
├── expression_parser.py
├── graph_engine.py
├── requirements.txt
├── Start-SeriesLab.bat
├── templates/
│   └── index.html
└── static/
    ├── style.css
    ├── script.js
    ├── solution.js
    ├── interface.js
    ├── graph.js
    ├── experiment.js
    └── libs/
```

## Installation

Clone the repository:

```bash
git clone https://github.com/nakadiprithvi-cell/SeriesLab.git
cd SeriesLab
```

Create a virtual environment:

```bash
python -m venv .venv
```

Activate the environment on Windows:

```cmd
.venv\Scripts\activate
```

Install dependencies:

```bash
python -m pip install -r requirements.txt
```

Start the application:

```bash
python app.py
```

Open the following address in your browser:

http://127.0.0.1:5000/

Windows users can also use Start-SeriesLab.bat after completing the installation.

## Applications

- Engineering mathematics education
- Numerical approximation
- Scientific computing
- Function behaviour analysis
- Computational mathematics demonstrations
- Interactive classroom learning

## Current Limitations

- Maximum polynomial degree is 8.
- Currently supports single-variable real-valued functions.
- Trigonometric inputs are evaluated in radians.
- Approximation accuracy depends on the function, expansion point and convergence properties.
- Public deployment requires additional production security measures.

## Future Scope

- Additional mathematical expansion methods
- Multivariable Taylor series
- Advanced convergence analysis
- Remainder estimation
- Exportable mathematical solutions
- Cloud deployment

## Developer

Designed and developed by **Prithvi Nakadi**.

Team SeriesLab — MATHVISTA 2026.

Developed with AI assistance.

## Acknowledgements

This project uses open-source mathematical and visualisation libraries, including SymPy, NumPy, Flask, Plotly and MathJax.

Third-party libraries remain subject to their respective licences.
