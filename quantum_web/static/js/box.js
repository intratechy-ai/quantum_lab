const boxN = document.getElementById("boxN"), boxL = document.getElementById("boxL");
const boxValN = document.getElementById("boxValN"), boxValL = document.getElementById("boxValL");
let boxPlotted = false;

async function updateBox() {
  const n = parseInt(boxN.value), L = parseFloat(boxL.value);
  boxValN.textContent = n; boxValL.textContent = L.toFixed(3);

  const res = await fetch("/api/box", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ n, L }),
  });
  const d = await res.json();

  const traces = [
    { x: d.x, y: d.psi, name: "ψₙ(x)", line: { color: "#5eead4", width: 2.2 } },
    { x: d.x, y: d.prob, name: "|ψₙ(x)|²", line: { color: "#f472b6", width: 1.6, dash: "dot" } },
  ];
  const layout = quantumPlotlyLayout({
    xaxis: { title: "x" }, yaxis: { title: "amplitude / probability" },
    shapes: [
      { type: "line", x0: 0, x1: 0, y0: -1, y1: 1, line: { color: "#565b78", width: 2 } },
      { type: "line", x0: L, x1: L, y0: -1, y1: 1, line: { color: "#565b78", width: 2 } },
    ],
  });
  const el = document.getElementById("boxChart");
  if (!boxPlotted) { Plotly.newPlot(el, traces, layout, PLOTLY_CONFIG); boxPlotted = true; }
  else Plotly.react(el, traces, layout, PLOTLY_CONFIG);

  document.getElementById("boxE").textContent = `E${n} = ${d.E.toFixed(4)}`;
}
[boxN, boxL].forEach(s => s.addEventListener("input", updateBox));
updateBox();
