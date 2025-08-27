// main.js
const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const { spawn } = require("child_process");

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1024,
    height: 768,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, "preload.js"), // frontend preload file
    },
  });

  // ✅ Load React frontend (after npm run build)
  mainWindow.loadFile(path.join(__dirname, "build", "index.html"));

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  // ✅ 1. Start backend server automatically
  const backendProcess = spawn(
    process.platform === "win32" ? "npm.cmd" : "npm",
    ["start"],
    {
      cwd: path.join(__dirname, "backend"), // backend directory
      shell: true,
      env: process.env,
      stdio: "inherit", // show backend logs in terminal (you can change to "ignore" later)
    }
  );

  backendProcess.on("error", (err) => {
    console.error("Failed to start backend process:", err);
  });

  // ✅ 2. Launch frontend window
  createWindow();
});

// ✅ 3. Silent Printing Logic
ipcMain.on("print-slip", (event, htmlContent) => {
  const printWindow = new BrowserWindow({
    show: false,
    webPreferences: {
      nodeIntegration: true,
    },
  });

  printWindow.loadURL(
    `data:text/html;charset=utf-8,${encodeURIComponent(htmlContent)}`
  );

  printWindow.webContents.on("did-finish-load", () => {
    printWindow.webContents.print(
      {
        silent: true,
        printBackground: true,
        deviceName: "", // optional: set specific printer name
      },
      (success, failureReason) => {
        if (!success) console.error("Failed to print:", failureReason);
        printWindow.close();
      }
    );
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
