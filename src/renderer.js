const $ = id => document.getElementById(id);
let instances = [];

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[character]));
}

function identities() {
  return $("identities").value
    .split(/\r?\n/)
    .map(value => value.trim())
    .filter(Boolean);
}

function authMode() {
  return $("authMode").value;
}

function render() {
  $("instanceCount").textContent = String(instances.length);
  const body = $("instances");

  body.innerHTML = instances.length
    ? instances.map(item =>
        '<tr><td><input type="checkbox" class="pick" value="' + escapeHtml(item.id) + '"></td><td>' +
        escapeHtml(item.id) + '</td><td>' + escapeHtml(item.path) + '</td><td><button data-launch="' +
        escapeHtml(item.id) + '">Launch</button></td></tr>'
      ).join("")
    : '<tr><td colspan="4" class="empty">No instances listed yet. Create one in Prism, then scan its instances folder.</td></tr>';

  body.querySelectorAll("[data-launch]").forEach(button => {
    button.addEventListener("click", () => {
      const values = identities();
      if (authMode() === "offline" && values.length !== 1) {
        $("message").textContent = "For a single Launch button, enter exactly one offline username.";
        return;
      }
      if (authMode() === "microsoft" && values.length > 1) {
        $("message").textContent = "For a single Launch button, enter one account profile or clear the field.";
        return;
      }
      launchOne(button.dataset.launch, values[0] || "");
    });
  });
}

function config(id, identity = "") {
  return {
    prismPath: $("prismPath").value.trim(),
    instancesDir: $("instancesDir").value.trim(),
    instanceId: id,
    server: $("server").value.trim(),
    authMode: authMode(),
    identity
  };
}

async function launchOne(id, identity = "") {
  try {
    $("message").textContent = "Starting " + id + "…";
    await window.launcher.launch(config(id, identity));
    $("message").textContent = "Launch requested for " + id + ".";
  } catch (error) {
    $("message").textContent = error.message;
  }
}

function updateIdentityHelp() {
  const offline = authMode() === "offline";
  $("identityLabel").textContent = offline
    ? "Offline usernames — one per selected instance"
    : "Prism account profile names — one per selected instance";
  $("identities").placeholder = offline
    ? "PlayerNameOne\nPlayerNameTwo"
    : "MicrosoftProfileOne\nMicrosoftProfileTwo";
  $("identityNote").textContent = offline
    ? "Offline usernames work only when the destination server is configured for offline-mode connections. Use one unique 3–16 character Minecraft username per selected instance. This does not authenticate you to online-mode servers."
    : "Leave empty to use Prism's default account. Enter one profile name to use it for all selected instances, or one profile per selected instance in selection order. Profiles must already be authenticated in Prism.";
}

$("authMode").addEventListener("change", updateIdentityHelp);

$("choosePrism").addEventListener("click", async () => {
  const selected = await window.launcher.choosePrism();
  if (selected) $("prismPath").value = selected;
});

$("chooseInstances").addEventListener("click", async () => {
  const selected = await window.launcher.chooseInstances();
  if (selected) $("instancesDir").value = selected;
});

$("downloadPrism").addEventListener("click", () => window.launcher.downloadPrism());

$("openPrism").addEventListener("click", async () => {
  try {
    await window.launcher.openPrism($("prismPath").value.trim());
    $("message").textContent = "Prism opened. Use Add Instance there, then return and scan.";
  } catch (error) {
    $("message").textContent = error.message;
  }
});

$("scan").addEventListener("click", async () => {
  try {
    $("message").textContent = "Scanning Prism instances…";
    instances = await window.launcher.scan($("instancesDir").value.trim());
    render();
    $("message").textContent = "Found " + instances.length + " Prism instance(s).";
  } catch (error) {
    $("message").textContent = error.message;
    instances = [];
    render();
  }
});

$("launchSelected").addEventListener("click", async () => {
  const selected = [...document.querySelectorAll(".pick:checked")].map(input => input.value);
  const values = identities();
  const offline = authMode() === "offline";

  if (!selected.length) {
    $("message").textContent = "Select at least one instance.";
    return;
  }

  if (offline) {
    if (values.length !== selected.length) {
      $("message").textContent = "Enter exactly one offline username per selected instance.";
      return;
    }
    if (new Set(values.map(value => value.toLowerCase())).size !== values.length) {
      $("message").textContent = "Use a different offline username for each selected instance.";
      return;
    }
  } else if (values.length && values.length !== 1 && values.length !== selected.length) {
    $("message").textContent = "Enter either one account profile for all selected instances, or exactly one profile per selected instance.";
    return;
  }

  for (let index = 0; index < selected.length; index++) {
    const identity = offline
      ? values[index]
      : values.length === 1 ? values[0] : values[index] || "";

    await launchOne(selected[index], identity);
    if (index < selected.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 2500));
    }
  }
});

window.launcher.onLaunched(id => {
  $("message").textContent = "Prism accepted the launch request for " + id + ".";
});
window.launcher.onError(message => {
  $("message").textContent = "Launch error: " + message;
});

updateIdentityHelp();
render();
