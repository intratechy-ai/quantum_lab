"""
app.py — Flask backend for the Quantum Lab website.
Run with:  python app.py    then open http://127.0.0.1:5000
All physics happens in physics.py; this file only routes pages and
serves JSON to the front-end JavaScript, which draws the Plotly charts.
"""
import math
import numpy as np
from flask import Flask, render_template, request, jsonify

import physics as qm

app = Flask(__name__)


# ─────────────────────────── pages ───────────────────────────
@app.route("/")
def home():
    return render_template("index.html", active="home")


@app.route("/simulator")
def simulator():
    return render_template("simulator.html", active="simulator")


@app.route("/theory/tunneling")
def theory_tunneling():
    return render_template("theory_tunneling.html", active="tunneling")


@app.route("/theory/box")
def theory_box():
    return render_template("theory_box.html", active="box")


@app.route("/theory/oscillator")
def theory_oscillator():
    return render_template("theory_oscillator.html", active="oscillator")


@app.route("/theory/uncertainty")
def theory_uncertainty():
    return render_template("theory_uncertainty.html", active="uncertainty")


@app.route("/theory/debroglie")
def theory_debroglie():
    return render_template("theory_debroglie.html", active="debroglie")


@app.route("/formulas")
def formulas():
    return render_template("formulas.html", active="formulas")


# ─────────────────────────── API ───────────────────────────
@app.route("/api/tunneling", methods=["POST"])
def api_tunneling():
    d = request.get_json()
    E, V0, a = float(d["E"]), float(d["V0"]), float(d["a"])
    x = np.linspace(-3.0, 3.0, 800)
    psi, T, R, t, r, k, kappa = qm.barrier_wavefunction(x, E, V0, a)
    V = np.where((x >= 0.0) & (x <= a), V0, 0.0)
    return jsonify({
        "x": x.tolist(),
        "re_psi": np.real(psi).tolist(),
        "abs_psi": np.abs(psi).tolist(),
        "V": V.tolist(),
        "T": T, "R": R, "t_abs": float(abs(t)),
        "k": float(k),
        "kappa_re": float(np.real(kappa)), "kappa_im": float(np.imag(kappa)),
        "T_analytic": qm.transmission_analytical(E, V0, a),
        "a": a,
    })


@app.route("/api/tunneling-curve", methods=["POST"])
def api_tunneling_curve():
    """T as a function of E, for a fixed barrier — reveals the resonance
    oscillations above V0 that a single wavefunction snapshot can't show."""
    d = request.get_json()
    V0, a = float(d["V0"]), float(d["a"])
    E = np.linspace(0.02, 2.0, 300)
    T = np.array([qm.transmission_analytical(float(e), V0, a) for e in E])
    return jsonify({"E": E.tolist(), "T": T.tolist(), "V0": V0})


@app.route("/api/box", methods=["POST"])
def api_box():
    d = request.get_json()
    n, L = int(d["n"]), float(d["L"])
    x = np.linspace(-0.2 * L, 1.2 * L, 600)
    psi = qm.box_wavefunction(x, n, L)
    return jsonify({
        "x": x.tolist(), "psi": psi.tolist(), "prob": (psi ** 2).tolist(),
        "E": qm.box_energy(n, L), "L": L,
    })


@app.route("/api/oscillator", methods=["POST"])
def api_oscillator():
    d = request.get_json()
    n, omega = int(d["n"]), float(d["omega"])
    x = np.linspace(-3.0, 3.0, 600)
    psi = qm.oscillator_wavefunction(x, n, omega)
    V = 0.5 * qm.MASS * omega ** 2 * x ** 2
    return jsonify({
        "x": x.tolist(), "psi": psi.tolist(), "prob": (psi ** 2).tolist(),
        "V": V.tolist(), "E": qm.oscillator_energy(n, omega),
    })


@app.route("/api/uncertainty", methods=["POST"])
def api_uncertainty():
    d = request.get_json()
    sigma_x = float(d["sigma_x"])
    x = np.linspace(-10.0, 10.0, 600)
    psi = qm.gaussian_packet(x, sigma_x)
    sigma_p = qm.momentum_sigma(sigma_x)
    return jsonify({
        "x": x.tolist(), "prob": (np.abs(psi) ** 2).tolist(),
        "sigma_x": sigma_x, "sigma_p": sigma_p,
        "product": sigma_x * sigma_p, "hbar_half": qm.HBAR / 2.0,
    })


@app.route("/api/debroglie", methods=["POST"])
def api_debroglie():
    d = request.get_json()
    mass, v = float(d["mass"]), float(d["velocity"])
    return jsonify({"wavelength": qm.de_broglie_wavelength(mass, v)})


if __name__ == "__main__":
    app.run(debug=True)
