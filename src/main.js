const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("node:path");
const mineflayer = require("mineflayer");

const MAX_BOTS = 40;
const bots = new Map();
let mainWindow;

function isPrivateTestHost(host) {
  const value = String(host || "").trim().toLowerCase();
  if (value === "localhost" || value.endsWith(".local")) return true;

  const parts = value.split(".").map(Number);
  if (parts.length !== 4 || parts.some(n => !Number.isInteger(n) || n < 0 || n > 255)) {
    return false;
  }
  return parts[0] === 10 ||
    (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) ||
    (parts[0] === 192 && parts[1] === 168) ||
    (parts[0] === 127);
}

function sendState() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  mainWindow.webContents.send("bots:state", [...bots.values()].map(({ bot, ...entry }) => entry));
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1000,
    height: 720,
    minWidth: 760,
    minHeight: 560,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  mainWindow.loadFile(path.join(__dirname, "index.html"));
}

ipcMain.handle("bots:start", async (_event, config) => {
  const host = String(config.host || "").trim();
  const port = Number(config.port || 25565);
  const usernames = Array.isArray(config.usernames) ? config.usernames : [];
  const autoJump = Boolean(config.autoJump);

  if (!isPrivateTestHost(host)) {
    throw new Error("For safety, this test build only connects to localhost or private-network hosts.");
  }
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid server port.");
  if (bots.size + usernames.length > MAX_BOTS) throw new Error(`Maximum supported instances: ${MAX_BOTS}.`);

  for (const rawName of usernames) {
    const username = String(rawName).trim();
    if (!/^[A-Za-z0-9_]{3,16}$/.test(username)) throw new Error(`Invalid Minecraft username: ${username}`);
    if (bots.has(username)) continue;

    const entry = { username, status: "connecting", host, port, bot: null, error: null };
    bots.set(username, entry);
    sendState();

    try {
      const bot = mineflayer.createBot({
        host,
        port,
        username,
        auth: "offline",
        hideErrors: false
      });
      entry.bot = bot;
      bot.once("spawn", () => { entry.status = "online"; sendState(); });
      bot.on("kicked", reason => { entry.status = "kicked"; entry.error = String(reason); sendState(); });
      bot.on("error", error => { entry.status = "error"; entry.error = error.message; sendState(); });
      bot.on("end", () => { entry.status = "stopped"; sendState(); });

      if (autoJump) {
        const timer = setInterval(() => {
          if (entry.status !== "online" || !entry.bot) return;
          entry.bot.setControlState("jump", true);
          setTimeout(() => {
            if (entry.bot && entry.status === "online") entry.bot.setControlState("jump", false);
          }, 250);
        }, 10000);
        bot.once("end", () => clearInterval(timer));
      }
    } catch (error) {
      entry.status = "error";
      entry.error = error.message;
    }
    sendState();
    await new Promise(resolve => setTimeout(resolve, 1200));
  }
  return [...bots.keys()];
});

ipcMain.handle("bots:stop", async (_event, username) => {
  const entry = bots.get(String(username));
  if (entry?.bot) entry.bot.quit("Stopped from launcher");
  bots.delete(String(username));
  sendState();
  return true;
});

ipcMain.handle("bots:stopAll", async () => {
  for (const entry of bots.values()) {
    if (entry.bot) entry.bot.quit("Stopped from launcher");
  }
  bots.clear();
  sendState();
  return true;
});

app.whenReady().then(createWindow);
app.on("window-all-closed", () => {
  for (const entry of bots.values()) if (entry.bot) entry.bot.quit("Launcher closed");
  if (process.platform !== "darwin") app.quit();
});
