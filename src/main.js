const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("node:path");

let window;

function createWindow() {
  window = new BrowserWindow({
    width: 390,
    height: 760,
    minWidth: 340,
    minHeight: 620,
    frame: false,
    transparent: true,
    resizable: true,
    alwaysOnTop: true,
    backgroundColor: "#00000000",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  window.loadFile(path.join(__dirname, "index.html"));
}

app.whenReady().then(() => {
  ipcMain.on("resin:minimize", () => window?.minimize());
  ipcMain.on("resin:close", () => app.quit());
  ipcMain.on("resin:always-on-top", (_event, enabled) => {
    window?.setAlwaysOnTop(Boolean(enabled), "floating");
  });

  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
    else window?.show();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
