const cV0 = document.getElementById("cV0"), cA = document.getElementById("cA");
const cValV = document.getElementById("cValV"), cValA = document.getElementById("cValA");
let tCurvePlotted = false;

async function updateCurve() {
  const V0 = parseFloat(cV0.value), a = parseFloat(cA.value);
  cValV.textContent = V0.toFixed(3);
  cValA.textContent = a.toFixed(3);

  const res = await fetch("/api/tunneling-curve", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ V0, a }),
  });
  const d = await res.json();

  const trace = { x: d.E, y: d.T, line: { color: "#5eead4", width: 2.4 }, name: "T(E)" };
  const layout = quantumPlotlyLayout({
    xaxis: { title: "Energy E" }, yaxis: { title: "Transmission T", range: [0, 1.05] },
    shapes: [{ type: "line", x0: V0, x1: V0, y0: 0, y1: 1, line: { color: "#fbbf24", width: 1.5, dash: "dot" } }],
    annotations: [{ x: V0, y: 1.02, text: "E = V₀", showarrow: false, font: { color: "#fbbf24", size: 11 } }],
  });
  const el = document.getElementById("tCurve");
  if (!tCurvePlotted) { Plotly.newPlot(el, [trace], layout, PLOTLY_CONFIG); tCurvePlotted = true; }
  else Plotly.react(el, [trace], layout, PLOTLY_CONFIG);
}
[cV0, cA].forEach(s => s.addEventListener("input", updateCurve));
updateCurve();
