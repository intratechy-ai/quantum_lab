# Quantum Lab

An interactive quantum mechanics website: a Flask + NumPy backend does every
calculation, the browser only draws the result (Plotly for charts, KaTeX for
formulas). Six modules: barrier tunnelling (with the full interactive
simulator), particle in a box, harmonic oscillator, Heisenberg uncertainty,
de Broglie waves, and a formula reference page.

## Run it

```bash
pip install -r requirements.txt
python app.py
```

Then open **http://127.0.0.1:5000** in a browser.

## Project layout

```
app.py                  Flask routes + JSON API
physics.py               all quantum mechanics math (no web code)
templates/                Jinja2 pages (base.html is the shared shell)
static/css/style.css      the design system (one file, CSS variables)
static/js/                one small JS file per page, talks to /api/*
```

## Extending it

Adding a 7th topic is three steps: write the math in `physics.py`, add a
route + `/api/...` endpoint in `app.py`, copy an existing `theory_*.html` +
its JS file as a template. Every page already inherits the nav, fonts,
KaTeX and Plotly setup from `base.html`, so a new page is mostly content.

Real photographs weren't embedded (to respect copyright); every diagram
is a custom inline SVG instead. Drop your own images into a new
`static/img/` folder and reference them with `url_for('static', ...)`
if you'd like to add real photos (e.g. an STM image, a tunnel diode).
