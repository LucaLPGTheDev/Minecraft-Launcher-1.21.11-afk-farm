const { app, BrowserWindow, ipcMain, dialog, shell } = require("electron");
const path = require("node:path");
const fs = require("node:fs/promises");
const { spawn } = require("node:child_process");

let mainWindow;
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1080, height: 800, minWidth: 820, minHeight: 620,
    webPreferences: { preload: path.join(__dirname, "preload.js"), contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  mainWindow.loadFile(path.join(__dirname, "index.html"));
}
ipcMain.handle("setup:downloadPrism", () => shell.openExternal("https://prismlauncher.org/download/windows/"));
ipcMain.handle("setup:openPrism", async (_event, prismPath) => {
  const exe = path.resolve(String(prismPath || ""));
  if (!exe.toLowerCase().endsWith("prismlauncher.exe")) throw new Error("Select the official prismlauncher.exe file first.");
  await fs.access(exe);
  const child = spawn(exe, [], { cwd: path.dirname(exe), windowsHide: false, stdio: "ignore" });
  child.once("error", e => { if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send("launcher:error", e.message); });
  child.unref();
  return true;
});
ipcMain.handle("dialog:choosePrism", async () => {
  const r = await dialog.showOpenDialog(mainWindow, { title: "Select Prism Launcher executable", properties: ["openFile"], filters: [{ name: "Prism Launcher", extensions: ["exe"] }] });
  return r.canceled ? null : r.filePaths[0];
});
ipcMain.handle("dialog:chooseInstances", async () => {
  const r = await dialog.showOpenDialog(mainWindow, { title: "Select Prism instances folder", properties: ["openDirectory"] });
  return r.canceled ? null : r.filePaths[0];
});
ipcMain.handle("instances:scan", async (_event, folder) => {
  if (!folder) throw new Error("Choose your Prism instances folder first.");
  const root = path.resolve(String(folder));
  const entries = await fs.readdir(root, { withFileTypes: true });
  const result = [];
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const instancePath = path.join(root, entry.name);
    try { await fs.access(path.join(instancePath, "instance.cfg")); result.push({ id: entry.name, path: instancePath }); } catch {}
  }
  return result.sort((a, b) => a.id.localeCompare(b.id));
});
function validateServer(value) {
  const server = String(value || "").trim();
  if (!server) return "";
  if (server.length > 260 || /\\s/.test(server) || !/^[a-zA-Z0-9.-]+(?::\\d{1,5})?$/.test(server)) throw new Error("Enter a valid server address, optionally followed by :port.");
  const p = server.match(/:(\\d+)$/);
  if (p && (Number(p[1]) < 1 || Number(p[1]) > 65535)) throw new Error("Server port must be between 1 and 65535.");
  return server;
}
ipcMain.handle("instances:launch", async (_event, config) => {
  const prismPath = path.resolve(String(config.prismPath || ""));
  const instanceId = String(config.instanceId || "");
  const instancesDir = path.resolve(String(config.instancesDir || ""));
  const profile = String(config.profile || "").trim();
  const server = validateServer(config.server);
  if (!prismPath.toLowerCase().endsWith("prismlauncher.exe")) throw new Error("Select the official prismlauncher.exe file.");
  await fs.access(prismPath);
  if (!/^[A-Za-z0-9._ -]{1,100}$/.test(instanceId)) throw new Error("Invalid Prism instance ID.");
  await fs.access(path.join(instancesDir, instanceId, "instance.cfg"));
  if (profile.length > 200) throw new Error("Account profile name is too long.");
  const args = ["--launch", instanceId];
  if (server) args.push("--server", server);
  if (profile) args.push("--profile", profile);
  const child = spawn(prismPath, args, { cwd: path.dirname(prismPath), windowsHide: false, stdio: "ignore" });
  child.once("error", e => { if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send("launcher:error", e.message); });
  child.once("spawn", () => { if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send("launcher:launched", instanceId); });
  child.unref();
  return { instanceId, pid: child.pid || null };
});
app.whenReady().then(createWindow);
app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
