const { app, BrowserWindow, ipcMain, dialog, shell } = require("electron");
const path = require("node:path");
const fs = require("node:fs/promises");
const { spawn } = require("node:child_process");
const { validateServer, validateOfflineName, validateInstanceId } = require("./validation");

let mainWindow;

function notify(channel, value) {
  if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send(channel, value);
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1080,
    height: 800,
    minWidth: 820,
    minHeight: 620,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  mainWindow.loadFile(path.join(__dirname, "index.html"));
}

ipcMain.handle("setup:downloadPrism", () =>
  shell.openExternal("https://prismlauncher.org/download/windows/")
);

ipcMain.handle("setup:openPrism", async (_event, prismPath) => {
  const exe = path.resolve(String(prismPath || ""));
  if (!exe.toLowerCase().endsWith("prismlauncher.exe")) {
    throw new Error("Select the official prismlauncher.exe file first.");
  }
  await fs.access(exe);
  const child = spawn(exe, [], {
    cwd: path.dirname(exe),
    windowsHide: false,
    stdio: "ignore"
  });
  child.once("error", error => notify("launcher:error", error.message));
  child.unref();
  return true;
});

ipcMain.handle("dialog:choosePrism", async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: "Select Prism Launcher executable",
    properties: ["openFile"],
    filters: [{ name: "Prism Launcher", extensions: ["exe"] }]
  });
  return result.canceled ? null : result.filePaths[0];
});

ipcMain.handle("dialog:chooseInstances", async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: "Select Prism instances folder",
    properties: ["openDirectory"]
  });
  return result.canceled ? null : result.filePaths[0];
});

ipcMain.handle("instances:scan", async (_event, folder) => {
  if (!folder) throw new Error("Choose your Prism instances folder first.");
  const root = path.resolve(String(folder));
  const entries = await fs.readdir(root, { withFileTypes: true });
  const result = [];

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const instancePath = path.join(root, entry.name);
    try {
      await fs.access(path.join(instancePath, "instance.cfg"));
      result.push({ id: entry.name, path: instancePath });
    } catch {
      // Ignore folders that are not Prism instances.
    }
  }

  return result.sort((a, b) => a.id.localeCompare(b.id));
});

ipcMain.handle("instances:launch", async (_event, config = {}) => {
  const prismPath = path.resolve(String(config.prismPath || ""));
  const instanceId = validateInstanceId(config.instanceId);
  const instancesDir = path.resolve(String(config.instancesDir || ""));
  const server = validateServer(config.server);
  const authMode = config.authMode === "offline" ? "offline" : "microsoft";

  if (!prismPath.toLowerCase().endsWith("prismlauncher.exe")) {
    throw new Error("Select the official prismlauncher.exe file.");
  }
  await fs.access(prismPath);
  await fs.access(path.join(instancesDir, instanceId, "instance.cfg"));

  const args = ["--launch", instanceId];

  if (server) args.push("--server", server);

  if (authMode === "offline") {
    const offlineName = validateOfflineName(config.identity);
    if (!server) {
      throw new Error("Enter a server address when using an offline username.");
    }
    // Official Prism CLI option: --offline <player name>.
    args.push("--offline", offlineName);
  } else {
    const profile = String(config.identity || "").trim();
    if (profile.length > 200) throw new Error("Account profile name is too long.");
    if (profile) args.push("--profile", profile);
  }

  const child = spawn(prismPath, args, {
    cwd: path.dirname(prismPath),
    windowsHide: false,
    stdio: "ignore"
  });

  child.once("error", error => notify("launcher:error", error.message));
  child.once("spawn", () => notify("launcher:launched", instanceId));
  child.unref();

  return { instanceId, pid: child.pid || null, authMode };
});

app.whenReady().then(createWindow);
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
