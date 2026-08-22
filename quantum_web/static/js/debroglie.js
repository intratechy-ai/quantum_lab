const dbMass = document.getElementById("dbMass"), dbVel = document.getElementById("dbVel");

function fmt(x) {
  if (!isFinite(x)) return "∞";
  return x.toExponential(3);
}

async function updateDB() {
  const mass = parseFloat(dbMass.value), velocity = parseFloat(dbVel.value);
  const res = await fetch("/api/debroglie", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mass, velocity }),
  });
  const d = await res.json();
  document.getElementById("dbLambda").textContent = fmt(d.wavelength) + " m";
  const ratio = d.wavelength / 1e-10;
  document.getElementById("dbCompare").textContent =
    isFinite(ratio) ? `${ratio >= 1 ? ratio.toFixed(2) + "×" : (1/ratio).toFixed(2) + "× smaller"}` : "—";
}

document.querySelectorAll("button[data-m]").forEach(btn => {
  btn.addEventListener("click", () => {
    dbMass.value = btn.dataset.m; dbVel.value = btn.dataset.v; updateDB();
  });
});
[dbMass, dbVel].forEach(el => el.addEventListener("input", updateDB));
updateDB();
