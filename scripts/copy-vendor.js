const fs = require("fs");
const path = require("path");

const source = path.join(__dirname, "..", "node_modules", "markdown-it", "dist", "markdown-it.min.js");
const targetDir = path.join(__dirname, "..", "public", "vendor");
const target = path.join(targetDir, "markdown-it.min.js");

fs.mkdirSync(targetDir, { recursive: true });
fs.copyFileSync(source, target);
