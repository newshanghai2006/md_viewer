const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("mdviewDesktop", {
  chooseFile: () => ipcRenderer.invoke("choose-markdown-file"),
  readFile: (filePath) => ipcRenderer.invoke("read-markdown-file", filePath),
  onOpenPath: (callback) => {
    ipcRenderer.on("open-markdown-path", (_event, filePath) => callback(filePath));
  }
});
