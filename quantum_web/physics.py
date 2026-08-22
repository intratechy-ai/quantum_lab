"""
physics.py — the quantum mechanics behind every page on the site.
Pure Python + NumPy. No plotting, no web code. The Flask layer in app.py
calls these functions and ships the numbers to the browser as JSON.
"""
from __future__ import annotations
import math
import numpy as np
from numpy.polynomial import hermite as _H

# Model constants (same reduced units as the original desktop lab app,
# chosen so E, V0, a produce nicely-scaled tunnelling curves)
HBAR = 1.055
MASS = 9.1 * 1.6
TWO_M_OVER_HBAR2 = 2.0 * MASS / HBAR ** 2

# Real SI Planck constant, used only by the de Broglie calculator where
# the point is to plug in real-world masses and speeds.
PLANCK_H = 6.62607015e-34


# ────────────────────────────────────────────────────────────────
# 1. Rectangular-barrier tunnelling
# ────────────────────────────────────────────────────────────────
def _wave_numbers(E, V0):
    if abs(V0 - E) < 1e-9:
        V0 = E + 1e-9
    k = math.sqrt(TWO_M_OVER_HBAR2 * E)
    kappa = np.sqrt(complex(TWO_M_OVER_HBAR2 * (V0 - E)))
    return k, kappa


def solve_barrier(E, V0, a):
    """Solve the 4x4 boundary-matching system for r, C, D, t."""
    k, kappa = _wave_numbers(E, V0)
    ep, em = np.exp(kappa * a), np.exp(-kappa * a)
    eik = np.exp(1j * k * a)
    M = np.array([
        [-1.0,     1.0,        1.0,         0.0],
        [-1j * k, -kappa,      kappa,       0.0],
        [0.0,      ep,         em,         -eik],
        [0.0,      kappa * ep, -kappa * em, -1j * k * eik],
    ], dtype=complex)
    rhs = np.array([1.0, -1j * k, 0.0, 0.0], dtype=complex)
    r, C, D, t = np.linalg.solve(M, rhs)
    return r, C, D, t, k, kappa


def barrier_wavefunction(x, E, V0, a):
    r, C, D, t, k, kappa = solve_barrier(E, V0, a)
    psi = np.zeros_like(x, dtype=complex)
    i1, i2, i3 = x < 0.0, (x >= 0.0) & (x <= a), x > a
    psi[i1] = np.exp(1j * k * x[i1]) + r * np.exp(-1j * k * x[i1])
    psi[i2] = C * np.exp(kappa * x[i2]) + D * np.exp(-kappa * x[i2])
    psi[i3] = t * np.exp(1j * k * x[i3])
    T, R = float(abs(t) ** 2), float(abs(r) ** 2)
    return psi, T, R, t, r, k, kappa


def transmission_analytical(E, V0, a):
    """Closed-form T, so students can check the matrix solve against it."""
    if abs(V0 - E) < 1e-9:
        V0 = E + 1e-9
    if E < V0:
        kap = math.sqrt(TWO_M_OVER_HBAR2 * (V0 - E))
        return 1.0 / (1.0 + V0 ** 2 * math.sinh(kap * a) ** 2 / (4.0 * E * (V0 - E)))
    q = math.sqrt(TWO_M_OVER_HBAR2 * (E - V0))
    return 1.0 / (1.0 + V0 ** 2 * math.sin(q * a) ** 2 / (4.0 * E * (E - V0)))


# ────────────────────────────────────────────────────────────────
# 2. Particle in an infinite square well ("particle in a box")
# ────────────────────────────────────────────────────────────────
def box_energy(n, L, hbar=HBAR, m=MASS):
    return (n ** 2 * math.pi ** 2 * hbar ** 2) / (2.0 * m * L ** 2)


def box_wavefunction(x, n, L):
    psi = np.zeros_like(x)
    inside = (x >= 0.0) & (x <= L)
    psi[inside] = math.sqrt(2.0 / L) * np.sin(n * math.pi * x[inside] / L)
    return psi


# ────────────────────────────────────────────────────────────────
# 3. Quantum harmonic oscillator
# ────────────────────────────────────────────────────────────────
def oscillator_energy(n, omega, hbar=HBAR):
    return (n + 0.5) * hbar * omega


def oscillator_wavefunction(x, n, omega, hbar=HBAR, m=MASS):
    xi = math.sqrt(m * omega / hbar) * x
    coeff = np.zeros(n + 1)
    coeff[n] = 1.0
    Hn = _H.hermval(xi, coeff)
    norm = (1.0 / math.sqrt((2.0 ** n) * math.factorial(n))) * (m * omega / (math.pi * hbar)) ** 0.25
    return norm * Hn * np.exp(-xi ** 2 / 2.0)


# ────────────────────────────────────────────────────────────────
# 4. Heisenberg uncertainty — minimum-uncertainty Gaussian wave packet
# ────────────────────────────────────────────────────────────────
def gaussian_packet(x, sigma_x, k0=5.0):
    return ((1.0 / (2 * math.pi * sigma_x ** 2)) ** 0.25
            * np.exp(-x ** 2 / (4 * sigma_x ** 2)) * np.exp(1j * k0 * x))


def momentum_sigma(sigma_x, hbar=HBAR):
    return hbar / (2.0 * sigma_x)


# ────────────────────────────────────────────────────────────────
# 5. de Broglie matter waves
# ────────────────────────────────────────────────────────────────
def de_broglie_wavelength(mass_kg, velocity_ms):
    p = mass_kg * velocity_ms
    return float('inf') if p == 0 else PLANCK_H / p
