const sE = document.getElementById("E"), sV = document.getElementById("V0"), sA = document.getElementById("a");
const valE = document.getElementById("valE"), valV = document.getElementById("valV"), valA = document.getElementById("valA");
const chart = document.getElementById("chart");
let plotted = false;

async function update() {
  const E = parseFloat(sE.value), V0 = parseFloat(sV.value), a = parseFloat(sA.value);
  valE.textContent = E.toFixed(3);
  valV.textContent = V0.toFixed(3);
  valA.textContent = a.toFixed(3);

  const res = await fetch("/api/tunneling", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ E, V0, a }),
  });
  const d = await res.json();

  const traces = [
    { x: d.x, y: d.re_psi, name: "Re ψ(x)", line: { color: "#5eead4", width: 2 } },
    { x: d.x, y: d.abs_psi, name: "|ψ(x)|", line: { color: "#565b78", width: 1.3, dash: "dot" } },
    { x: d.x, y: d.V, name: "V(x)", yaxis: "y2", line: { color: "#fbbf24", width: 2, shape: "hv" } },
  ];
  const layout = quantumPlotlyLayout({
    xaxis: { title: "x", gridcolor: "#1c1f2e", zerolinecolor: "#3a3f5c" },
    yaxis: { title: "amplitude (incident = 1)", gridcolor: "#1c1f2e", zerolinecolor: "#3a3f5c" },
    yaxis2: { title: "energy", overlaying: "y", side: "right", gridcolor: "transparent" },
    shapes: [{ type: "rect", x0: 0, x1: a, y0: 0, y1: 1, yref: "paper", fillcolor: "#fbbf24", opacity: 0.07, line: { width: 0 } }],
  });

  if (!plotted) { Plotly.newPlot(chart, traces, layout, PLOTLY_CONFIG); plotted = true; }
  else Plotly.react(chart, traces, layout, PLOTLY_CONFIG);

  document.getElementById("outT").textContent = d.T.toFixed(5);
  document.getElementById("outR").textContent = d.R.toFixed(5);
  document.getElementById("outSum").textContent = (d.T + d.R).toFixed(6);
  document.getElementById("outT2").textContent = d.t_abs.toFixed(5);
  document.getElementById("outK").textContent = d.k.toFixed(4);
  document.getElementById("outKap").textContent =
    d.kappa_im === 0 ? d.kappa_re.toFixed(4) : `${d.kappa_re.toFixed(3)} + ${d.kappa_im.toFixed(3)}i (E>V₀: oscillatory)`;

  const f = document.getElementById("liveFormula");
  f.innerHTML = E < V0
    ? "$$T=\\dfrac{1}{1+\\dfrac{V_0^2\\sinh^2(\\kappa a)}{4E(V_0-E)}} \\qquad \\kappa=\\sqrt{\\tfrac{2m}{\\hbar^2}(V_0-E)}$$"
    : "$$T=\\dfrac{1}{1+\\dfrac{V_0^2\\sin^2(qa)}{4E(E-V_0)}} \\qquad q=\\sqrt{\\tfrac{2m}{\\hbar^2}(E-V_0)}$$";
  if (window.renderMathInElement) renderMathInElement(f, { delimiters: [{ left: "$$", right: "$$", display: true }] });
}

[sE, sV, sA].forEach(s => s.addEventListener("input", update));
update();
