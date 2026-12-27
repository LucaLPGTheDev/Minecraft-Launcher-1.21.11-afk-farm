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
  ).join("") : '<tr><td colspan="4" class="empty">No Prism instances found. Select the correct folder and scan again.</td></tr>';
  body.querySelectorAll("[data-launch]").forEach(b => b.addEventListener("click", () => launchOne(b.dataset.launch)));
}
function config(id) {
  return { prismPath: $("prismPath").value.trim(), instancesDir: $("instancesDir").value.trim(), instanceId: id, server: $("server").value.trim(), profile: $("profile").value.trim() };
}
async function launchOne(id) {
  try {
    $("message").textContent = "Starting " + id + "…";
    await window.launcher.launch(config(id));
    $("message").textContent = "Launch requested for " + id + ".";
  } catch (e) { $("message").textContent = e.message; }
}
$("choosePrism").addEventListener("click", async () => { const p = await window.launcher.choosePrism(); if (p) $("prismPath").value = p; });
$("chooseInstances").addEventListener("click", async () => { const p = await window.launcher.chooseInstances(); if (p) $("instancesDir").value = p; });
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
  if (!selected.length) { $("message").textContent = "Select at least one instance."; return; }
  for (const id of selected) { await launchOne(id); await new Promise(resolve => setTimeout(resolve, 2500)); }
});
window.launcher.onLaunched(id => { $("message").textContent = "Prism accepted the launch request for " + id + "."; });
window.launcher.onError(message => { $("message").textContent = "Launch error: " + message; });
render();
