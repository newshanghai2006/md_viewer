const fileInput = document.querySelector("#fileInput");
const openButtonText = document.querySelector("#openButtonText");
const dropZone = document.querySelector("#dropZone");
const fileName = document.querySelector("#fileName");
const fileMeta = document.querySelector("#fileMeta");
const docTitle = document.querySelector("#docTitle");
const statusText = document.querySelector("#status");
const preview = document.querySelector("#preview");
const emptyState = document.querySelector("#emptyState");
const sourceView = document.querySelector("#sourceView");
const themeToggle = document.querySelector("#themeToggle");
const sourceToggle = document.querySelector("#sourceToggle");

let currentMarkdown = "";
let showingSource = false;
const desktopApi = window.mdviewDesktop;

function setStatus(message) {
  statusText.textContent = message;
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function isMarkdownFile(file) {
  const name = typeof file === "string" ? file : file.name;
  return /\.(md|markdown|mdown|mkd)$/i.test(name);
}

function renderMarkdownDocument({ name, size, lastModified, content }) {
  currentMarkdown = content;
  const html = MarkdownRenderer.render(currentMarkdown);
  preview.innerHTML = html;
  sourceView.value = currentMarkdown;

  fileName.textContent = name;
  fileMeta.textContent = `${formatBytes(size)} · ${new Date(lastModified).toLocaleString()}`;
  docTitle.textContent = name.replace(/\.(md|markdown|mdown|mkd)$/i, "");

  emptyState.hidden = true;
  preview.hidden = showingSource;
  sourceView.hidden = !showingSource;
  setStatus("渲染完成");
}

async function openBrowserMarkdownFile(file) {
  if (!file) return;

  if (!isMarkdownFile(file)) {
    setStatus("请选择 .md 或 .markdown 文件");
    return;
  }

  setStatus("正在读取...");
  try {
    renderMarkdownDocument({
      name: file.name,
      size: file.size,
      lastModified: file.lastModified,
      content: await file.text()
    });
  } catch (error) {
    setStatus("读取失败");
    console.error(error);
  }
}

async function openDesktopMarkdownPath(filePath) {
  if (!filePath) return;

  if (!isMarkdownFile(filePath)) {
    setStatus("请选择 .md 或 .markdown 文件");
    return;
  }

  setStatus("正在读取...");
  try {
    const document = await desktopApi.readFile(filePath);
    renderMarkdownDocument(document);
  } catch (error) {
    setStatus("读取失败");
    console.error(error);
  }
}

fileInput.addEventListener("change", (event) => {
  openBrowserMarkdownFile(event.target.files[0]);
  fileInput.value = "";
});

if (desktopApi) {
  openButtonText.textContent = "打开 Markdown";
  fileInput.addEventListener("click", async (event) => {
    event.preventDefault();
    const filePath = await desktopApi.chooseFile();
    openDesktopMarkdownPath(filePath);
  });
  desktopApi.onOpenPath(openDesktopMarkdownPath);
}

dropZone.addEventListener("dragover", (event) => {
  event.preventDefault();
  dropZone.classList.add("dragging");
});

dropZone.addEventListener("dragleave", () => {
  dropZone.classList.remove("dragging");
});

dropZone.addEventListener("drop", (event) => {
  event.preventDefault();
  dropZone.classList.remove("dragging");
  openBrowserMarkdownFile(event.dataTransfer.files[0]);
});

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  themeToggle.classList.toggle("active", document.body.classList.contains("dark"));
});

sourceToggle.addEventListener("click", () => {
  if (!currentMarkdown) return;
  showingSource = !showingSource;
  sourceToggle.classList.toggle("active", showingSource);
  preview.hidden = showingSource;
  sourceView.hidden = !showingSource;
  setStatus(showingSource ? "正在显示源文" : "正在显示预览");
});
