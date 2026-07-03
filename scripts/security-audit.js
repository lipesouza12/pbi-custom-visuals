"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { gitTrackedFiles, listVisuals, rootDir } = require("./visual-utils");

const errors = [];

function fail(message) {
  errors.push(message);
}

function runCommand(command, args, cwd = rootDir) {
  const isWindows = process.platform === "win32";
  const executable = isWindows ? process.env.ComSpec || "cmd.exe" : command;
  const commandArgs = isWindows ? ["/d", "/s", "/c", command, ...args] : args;
  const result = spawnSync(executable, commandArgs, {
    cwd,
    env: process.env,
    stdio: "inherit"
  });

  if (result.error) {
    fail(`${command} ${args.join(" ")} failed: ${result.error.message}`);
    return;
  }

  if (result.status !== 0) {
    fail(`${command} ${args.join(" ")} exited with status ${result.status}`);
  }
}

function readTrackedFile(relativePath) {
  return fs.readFileSync(path.join(rootDir, relativePath), "utf8");
}

function scanForbiddenTrackedFiles(files) {
  const forbiddenPatterns = [
    /(^|\/)(\.venv|venv|env|node_modules|dist|tmp)(\/|$)/i,
    /(^|\/)\.env(\.|$)/i,
    /\.pbiviz$/i,
    /(^|\/)(tokens?|secrets?|credentials?)(\/|$)/i,
    /\.(pem|key|pfx|p12)$/i
  ];

  for (const filePath of files) {
    const normalized = filePath.replace(/\\/g, "/");
    if (forbiddenPatterns.some((pattern) => pattern.test(normalized))) {
      fail(`Forbidden tracked file: ${filePath}`);
    }
  }
}

function scanSecrets(files) {
  const secretPatterns = [
    { name: "private key", regex: /-----BEGIN (?:RSA |EC |OPENSSH |)PRIVATE KEY-----/ },
    { name: "GitHub token", regex: /gh[pousr]_[A-Za-z0-9_]{36,}/ },
    { name: "Azure storage key", regex: /AccountKey=[A-Za-z0-9+/=]{40,}/ },
    { name: "AWS access key", regex: /AKIA[0-9A-Z]{16}/ },
    { name: "OpenAI key", regex: /sk-[A-Za-z0-9]{32,}/ },
    {
      name: "assigned secret",
      regex:
        /\b(?:password|passwd|client_secret|api[_-]?key|secret|token)\b\s*[:=]\s*["']?(?!\$\{\{\s*secrets\.|process\.env|env\.|<|REPLACE_|CHANGE_ME|YOUR_|false\b|true\b|null\b)([A-Za-z0-9+/_=.-]{12,})/i
    }
  ];

  for (const filePath of files) {
    if (/\.(png|jpg|jpeg|gif|ico|lock)$/i.test(filePath)) {
      continue;
    }

    let content = "";
    try {
      content = readTrackedFile(filePath);
    } catch {
      continue;
    }

    for (const pattern of secretPatterns) {
      const match = content.match(pattern.regex);
      if (match) {
        fail(`Potential ${pattern.name} in ${filePath}. Remove it or rewrite as a GitHub secret reference.`);
      }
    }
  }
}

function runNpmAudits() {
  runCommand("npm", ["audit", "--audit-level=high"], rootDir);

  for (const visual of listVisuals()) {
    runCommand("npm", ["audit", "--prefix", visual.dir, "--audit-level=high"], rootDir);
  }
}

const trackedFiles = gitTrackedFiles();
scanForbiddenTrackedFiles(trackedFiles);
scanSecrets(trackedFiles);
runNpmAudits();

if (errors.length > 0) {
  console.error("Security audit failed:");
  for (const error of errors) {
    console.error(`- ${error}`);
  }
  process.exit(1);
}

console.log("Security audit passed.");
