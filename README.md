# mdview

一个界面简单的本地 Markdown 阅读器。

## 使用方式

### 网页版

```powershell
npm install
node .\server.js
```

启动后打开终端显示的本地地址，例如：

```text
http://127.0.0.1:4173
```

然后点击“打开 Markdown”或把 `.md` 文件拖到页面中即可阅读。

### 本地 GUI 版

```powershell
npm install
npm run gui
```

GUI 版会打开一个桌面窗口，可点击“打开 Markdown”，也可以用菜单“文件 -> 打开 Markdown...”。

### 打包成单独 exe

```powershell
npm install
npm run dist
```

打包完成后，可执行文件会生成到 `release` 目录，例如 `release\mdview-1.0.0-x64.exe`。

当前配置生成的是 Windows x64 便携版单文件 exe。为了避免低内存环境下压缩失败，打包配置使用 `store` 压缩方式，文件体积会比高压缩模式更大。

## 功能

- 打开本地 `.md`、`.markdown`、`.mdown`、`.mkd` 文件
- 支持标题、段落、加粗、斜体、删除线、链接、图片、引用、列表、任务列表、表格、分隔线、代码块
- 支持浅色/深色主题
- 支持预览和源文切换
- 支持网页版和 Electron 桌面 GUI 版

文件读取发生在浏览器本地，不会上传文档。
