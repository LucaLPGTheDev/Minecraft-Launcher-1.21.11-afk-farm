const $ = id => document.getElementById(id);
let instances = [];
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function render() {
  $("instanceCount").textContent = String(instances.length);
  const body = $("instances");
  body.innerHTML = instances.length ? instances.map(item =>
    '<tr><td><input type="checkbox" class="pick" value="' + escapeHtml(item.id) + '"></td><td>' +
    escapeHtml(item.id) + '</td><td>' + escapeHtml(item.path) + '</td><td><button data-launch="' +
    escapeHtml(item.id) + '">Launch</button></td></tr>'
  ).join("") : '<tr><td colspan="4" class="empty">No instances listed yet. Create one in Prism, then scan its instances folder.</td></tr>';
  body.querySelectorAll("[data-launch]").forEach(b => b.addEventListener("click", () => launchOne(b.dataset.launch)));
}
function profiles() {
  return $("profiles").value.split(/\\r?\\n/).map(x => x.trim()).filter(Boolean);
}
function config(id, profile = "") {
  return { prismPath: $("prismPath").value.trim(), instancesDir: $("instancesDir").value.trim(), instanceId: id, server: $("server").value.trim(), profile };
}
async function launchOne(id, profile = "") {
  try {
    $("message").textContent = "Starting " + id + (profile ? " with profile " + profile : "") + "…";
    await window.launcher.launch(config(id, profile));
    $("message").textContent = "Launch requested for " + id + ".";
  } catch (e) { $("message").textContent = e.message; }
}
$("choosePrism").addEventListener("click", async () => { const p = await window.launcher.choosePrism(); if (p) $("prismPath").value = p; });
$("chooseInstances").addEventListener("click", async () => { const p = await window.launcher.chooseInstances(); if (p) $("instancesDir").value = p; });
$("downloadPrism").addEventListener("click", () => window.launcher.downloadPrism());
$("openPrism").addEventListener("click", async () => {
  try { await window.launcher.openPrism($("prismPath").value.trim()); $("message").textContent = "Prism opened. Use Add Instance there, then return and scan."; }
  catch (e) { $("message").textContent = e.message; }
});
$("scan").addEventListener("click", async () => {
  try {
    $("message").textContent = "Scanning Prism instances…";
    instances = await window.launcher.scan($("instancesDir").value.trim());
    render();
    $("message").textContent = "Found " + instances.length + " Prism instance(s).";
  } catch (e) { $("message").textContent = e.message; instances = []; render(); }
});
$("launchSelected").addEventListener("click", async () => {
  const selected = [...document.querySelectorAll(".pick:checked")].map(x => x.value);
  const names = profiles();
  if (!selected.length) { $("message").textContent = "Select at least one instance."; return; }
  if (names.length && names.length !== 1 && names.length !== selected.length) {
    $("message").textContent = "Enter either one profile for all selected instances, or exactly one profile line per selected instance.";
    return;
  }
  for (let i = 0; i < selected.length; i++) {
    await launchOne(selected[i], names.length === 1 ? names[0] : (names[i] || ""));
    if (i < selected.length - 1) await new Promise(resolve => setTimeout(resolve, 2500));
  }
});
window.launcher.onLaunched(id => { $("message").textContent = "Prism accepted the launch request for " + id + "."; });
window.launcher.onError(message => { $("message").textContent = "Launch error: " + message; });
render();
