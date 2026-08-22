const uncSigma = document.getElementById("uncSigma"), uncValS = document.getElementById("uncValS");
let uncPlotted = false;

async function updateUnc() {
  const sigma_x = parseFloat(uncSigma.value);
  uncValS.textContent = sigma_x.toFixed(3);

  const res = await fetch("/api/uncertainty", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sigma_x }),
  });
  const d = await res.json();

  const trace = { x: d.x, y: d.prob, fill: "tozeroy", line: { color: "#f472b6", width: 2.2 }, fillcolor: "rgba(244,114,182,0.15)", name: "|ψ(x)|²" };
  const layout = quantumPlotlyLayout({ xaxis: { title: "x (position)" }, yaxis: { title: "probability density" } });
  const el = document.getElementById("uncChart");
  if (!uncPlotted) { Plotly.newPlot(el, [trace], layout, PLOTLY_CONFIG); uncPlotted = true; }
  else Plotly.react(el, [trace], layout, PLOTLY_CONFIG);

  document.getElementById("uncSx").textContent = d.sigma_x.toFixed(4);
  document.getElementById("uncSp").textContent = d.sigma_p.toFixed(4);
  document.getElementById("uncProd").textContent = d.product.toFixed(4);
  document.getElementById("uncFloor").textContent = d.hbar_half.toFixed(4);
}
uncSigma.addEventListener("input", updateUnc);
updateUnc();
