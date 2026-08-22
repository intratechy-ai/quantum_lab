// Renders every $...$ / $$...$$ formula on the page once KaTeX has loaded.
window.addEventListener("load", () => {
  if (window.renderMathInElement) {
    renderMathInElement(document.body, {
      delimiters: [
        { left: "$$", right: "$$", display: true },
        { left: "$", right: "$", display: false },
      ],
    });
  }
});

// Shared dark theme for every Plotly chart on the site, so the simulator
// and every theory-page mini demo look like one instrument.
function quantumPlotlyLayout(overrides) {
  const base = {
    paper_bgcolor: "rgba(0,0,0,0)",
    plot_bgcolor: "rgba(0,0,0,0)",
    font: { family: "Inter, sans-serif", color: "#8b8fa8", size: 12 },
    margin: { l: 50, r: 30, t: 30, b: 40 },
    xaxis: { gridcolor: "#1c1f2e", zerolinecolor: "#3a3f5c", linecolor: "#262a3d" },
    yaxis: { gridcolor: "#1c1f2e", zerolinecolor: "#3a3f5c", linecolor: "#262a3d" },
    legend: { orientation: "h", y: 1.12, font: { color: "#e8e9f2" } },
    hovermode: "x unified",
  };
  return Object.assign(base, overrides || {});
}
const PLOTLY_CONFIG = { displayModeBar: false, responsive: true };
