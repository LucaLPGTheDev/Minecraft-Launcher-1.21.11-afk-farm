const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("launcher", {
  downloadPrism: () => ipcRenderer.invoke("setup:downloadPrism"),
  generateIdentities: () => ipcRenderer.invoke("identities:generate"),
  openPrism: path => ipcRenderer.invoke("setup:openPrism", path),
  choosePrism: () => ipcRenderer.invoke("dialog:choosePrism"),
  chooseInstances: () => ipcRenderer.invoke("dialog:chooseInstances"),
  scan: folder => ipcRenderer.invoke("instances:scan", folder),
  launch: config => ipcRenderer.invoke("instances:launch", config),
  onLaunched: callback => ipcRenderer.on("launcher:launched", (_event, id) => callback(id)),
  onError: callback => ipcRenderer.on("launcher:error", (_event, message) => callback(message))
});
