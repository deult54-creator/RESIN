const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("resin", {
  minimize: () => ipcRenderer.send("resin:minimize"),
  close: () => ipcRenderer.send("resin:close"),
  setAlwaysOnTop: (enabled) => ipcRenderer.send("resin:always-on-top", enabled)
});
