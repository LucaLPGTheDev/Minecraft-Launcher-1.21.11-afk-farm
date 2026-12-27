const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("launcher", {
  start: config => ipcRenderer.invoke("bots:start", config),
  stop: username => ipcRenderer.invoke("bots:stop", username),
  stopAll: () => ipcRenderer.invoke("bots:stopAll"),
  onState: callback => ipcRenderer.on("bots:state", (_event, state) => callback(state))
});
