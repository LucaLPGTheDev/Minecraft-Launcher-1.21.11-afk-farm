const $ = id => document.getElementById(id);
let state = [];

function parsedNames() {
  return $("names").value.split(/\r?\n/).map(x => x.trim()).filter(Boolean);
}

function render() {
  $("count").textContent = `${state.filter(x => ["connecting", "online"].includes(x.status)).length} / 40 active`;
  const body = $("instances");
  const names = [...new Set(parsedNames())];
  const rows = names.map(name => {
    const current = state.find(x => x.username === name);
    const status = current?.status || "ready";
    return `<tr>
      <td><input type="checkbox" class="pick" value="${escapeHtml(name)}" ${current && status !== "stopped" ? "disabled" : ""}></td>
      <td>${escapeHtml(name)}</td>
      <td class="status">${escapeHtml(status)}${current?.error ? ` — ${escapeHtml(current.error)}` : ""}</td>
      <td>${current && status !== "stopped" ? `<button data-stop="${escapeHtml(name)}">Stop</button>` : "—"}</td>
    </tr>`;
  });
  body.innerHTML = rows.length ? rows.join("") : '<tr><td colspan="4" class="empty">Add usernames above to prepare instances.</td></tr>';
  body.querySelectorAll("[data-stop]").forEach(button => button.addEventListener("click", async () => {
    await window.launcher.stop(button.dataset.stop);
  }));
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

async function launch(names) {
  try {
    $("message").textContent = "Starting selected instances one by one…";
    await window.launcher.start({
      host: $("host").value,
      port: $("port").value,
      usernames: names,
      autoJump: $("autoJump").checked
    });
    $("message").textContent = "Launch requests completed.";
  } catch (error) {
    $("message").textContent = error.message;
  }
}

document.querySelectorAll("[data-batch]").forEach(button => {
  button.addEventListener("click", () => launch(parsedNames().slice(0, Number(button.dataset.batch))));
});
$("launchSelected").addEventListener("click", () => {
  const names = [...document.querySelectorAll(".pick:checked")].map(x => x.value);
  if (!names.length) return $("message").textContent = "Select at least one ready username.";
  launch(names);
});
$("stopAll").addEventListener("click", async () => {
  await window.launcher.stopAll();
  $("message").textContent = "All instances stopped.";
});
$("names").addEventListener("input", render);
window.launcher.onState(next => { state = next; render(); });
render();
