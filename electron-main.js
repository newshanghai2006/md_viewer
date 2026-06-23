const { app, BrowserWindow, Menu, dialog, ipcMain } = require("electron");
const fs = require("fs/promises");
const path = require("path");

let mainWindow;

function isMarkdownPath(filePath) {
  return /\.(md|markdown|mdown|mkd)$/i.test(filePath);
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1180,
    height: 780,
    minWidth: 880,
    minHeight: 560,
    title: "mdview",
    backgroundColor: "#f5f7fa",
    webPreferences: {
      preload: path.join(__dirname, "electron-preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, "public", "index.html"));
}

async function openMarkdownDialog() {
  if (!mainWindow) return;

  const result = await dialog.showOpenDialog(mainWindow, {
    title: "打开 Markdown 文档",
    properties: ["openFile"],
    filters: [
      { name: "Markdown 文档", extensions: ["md", "markdown", "mdown", "mkd"] },
      { name: "所有文件", extensions: ["*"] }
    ]
  });

  if (result.canceled || result.filePaths.length === 0) return;
  mainWindow.webContents.send("open-markdown-path", result.filePaths[0]);
}

function buildMenu() {
  const isMac = process.platform === "darwin";
  const template = [
    ...(isMac
      ? [
          {
            label: app.name,
            submenu: [{ role: "about" }, { type: "separator" }, { role: "quit" }]
          }
        ]
      : []),
    {
      label: "文件",
      submenu: [
        {
          label: "打开 Markdown...",
          accelerator: "CmdOrCtrl+O",
          click: openMarkdownDialog
        },
        { type: "separator" },
        isMac ? { role: "close", label: "关闭窗口" } : { role: "quit", label: "退出" }
      ]
    },
    {
      label: "视图",
      submenu: [
        { role: "reload", label: "重新加载" },
        { role: "toggleDevTools", label: "开发者工具" },
        { type: "separator" },
        { role: "resetZoom", label: "实际大小" },
        { role: "zoomIn", label: "放大" },
        { role: "zoomOut", label: "缩小" }
      ]
    }
  ];

  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

ipcMain.handle("choose-markdown-file", async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: "打开 Markdown 文档",
    properties: ["openFile"],
    filters: [
      { name: "Markdown 文档", extensions: ["md", "markdown", "mdown", "mkd"] },
      { name: "所有文件", extensions: ["*"] }
    ]
  });

  if (result.canceled || result.filePaths.length === 0) return null;
  return result.filePaths[0];
});

ipcMain.handle("read-markdown-file", async (_event, filePath) => {
  if (!isMarkdownPath(filePath)) {
    throw new Error("Only Markdown files can be opened.");
  }

  const stats = await fs.stat(filePath);
  const content = await fs.readFile(filePath, "utf8");

  return {
    name: path.basename(filePath),
    path: filePath,
    size: stats.size,
    lastModified: stats.mtimeMs,
    content
  };
});

app.whenReady().then(() => {
  buildMenu();
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
