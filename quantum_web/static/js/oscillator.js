const oscN = document.getElementById("oscN"), oscW = document.getElementById("oscW");
const oscValN = document.getElementById("oscValN"), oscValW = document.getElementById("oscValW");
let oscPlotted = false;

async function updateOsc() {
  const n = parseInt(oscN.value), omega = parseFloat(oscW.value);
  oscValN.textContent = n; oscValW.textContent = omega.toFixed(3);

  const res = await fetch("/api/oscillator", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ n, omega }),
  });
  const d = await res.json();

  const traces = [
    { x: d.x, y: d.psi, name: "ψₙ(x)", line: { color: "#5eead4", width: 2.2 } },
    { x: d.x, y: d.prob, name: "|ψₙ(x)|²", line: { color: "#f472b6", width: 1.6, dash: "dot" } },
    { x: d.x, y: d.V, name: "V(x)", yaxis: "y2", line: { color: "#fbbf24", width: 1.4 } },
  ];
  const layout = quantumPlotlyLayout({
    xaxis: { title: "x" }, yaxis: { title: "amplitude / probability" },
    yaxis2: { title: "potential", overlaying: "y", side: "right", gridcolor: "transparent", range: [0, 8] },
  });
  const el = document.getElementById("oscChart");
  if (!oscPlotted) { Plotly.newPlot(el, traces, layout, PLOTLY_CONFIG); oscPlotted = true; }
  else Plotly.react(el, traces, layout, PLOTLY_CONFIG);

  document.getElementById("oscE").textContent = `E${n} = ${d.E.toFixed(4)}`;
}
[oscN, oscW].forEach(s => s.addEventListener("input", updateOsc));
updateOsc();
