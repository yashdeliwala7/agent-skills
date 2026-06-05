import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

const roots = [".", "src", "scripts", "tests"];
const extensions = new Set([".css", ".html", ".js", ".mjs"]);
const ignoredDirs = new Set([".git", ".agents", ".claude", ".claude-plugin", ".gemini", ".github", ".opencode", "node_modules"]);
const issues = [];

async function collectFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const path = join(directory, entry.name);

    if (entry.isDirectory()) {
      if (!ignoredDirs.has(entry.name) && directory !== ".") {
        files.push(...(await collectFiles(path)));
      }
      continue;
    }

    const extension = entry.name.slice(entry.name.lastIndexOf("."));
    if (extensions.has(extension)) {
      files.push(path);
    }
  }

  return files;
}

for (const root of roots) {
  let files = [];

  try {
    files = await collectFiles(root);
  } catch {
    continue;
  }

  for (const file of files) {
    const content = await readFile(file, "utf8");

    if (content.includes("\t")) {
      issues.push(`${file}: tabs are not allowed`);
    }

    if (/[ \t]$/m.test(content)) {
      issues.push(`${file}: trailing whitespace found`);
    }

    if (!content.endsWith("\n")) {
      issues.push(`${file}: missing final newline`);
    }
  }
}

if (issues.length > 0) {
  console.error(issues.join("\n"));
  process.exit(1);
}

console.log("Lint check passed.");
