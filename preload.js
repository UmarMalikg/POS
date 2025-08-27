const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
  printSlip: (html) => ipcRenderer.send("print-slip", html),
  // Agar aur IPC calls hain toh yahan add kar sakte hain
});
