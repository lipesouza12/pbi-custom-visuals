"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { execFileSync, spawnSync } = require("node:child_process");

const rootDir = path.resolve(__dirname, "..");
const visualsDir = path.join(rootDir, "visuals");
const packagesLocalDir = path.join(rootDir, "packages", "local");
const visualTiers = ["free", "premium"];

function pathExists(targetPath) {
  return fs.existsSync(targetPath);
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function writeJson(filePath, value) {
  fs.writeFileSync(filePath, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function listDirectories(dirPath) {
  if (!pathExists(dirPath)) {
    return [];
  }

  return fs
    .readdirSync(dirPath, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b));
}

function listVisuals() {
  const visuals = [];

  for (const tier of visualTiers) {
    const tierDir = path.join(visualsDir, tier);

    for (const visualName of listDirectories(tierDir)) {
      const visualDir = path.join(tierDir, visualName);
      const packageJsonPath = path.join(visualDir, "package.json");
      const pbivizPath = path.join(visualDir, "pbiviz.json");
      const metadataPath = path.join(visualDir, "metadata.json");
      const capabilitiesPath = path.join(visualDir, "capabilities.json");
      const packageJson = pathExists(packageJsonPath) ? readJson(packageJsonPath) : {};
      const pbiviz = pathExists(pbivizPath) ? readJson(pbivizPath) : {};
      const metadata = pathExists(metadataPath) ? readJson(metadataPath) : {};

      visuals.push({
        name: visualName,
        tier,
        dir: visualDir,
        packageJsonPath,
        pbivizPath,
        metadataPath,
        capabilitiesPath,
        packageJson,
        pbiviz,
        metadata,
        workspaceName: packageJson.name || visualName,
        version: packageJson.version || (pbiviz.visual && pbiviz.visual.version)
      });
    }
  }

  return visuals;
}

function formatVisualList(visuals = listVisuals()) {
  if (visuals.length === 0) {
    return "No visuals found under visuals/free or visuals/premium.";
  }

  return visuals.map((visual) => `- ${visual.name} (${visual.tier})`).join("\n");
}

function findVisual(identifier) {
  if (!identifier) {
    throw new Error(`Visual name is required.\nAvailable visuals:\n${formatVisualList()}`);
  }

  const visuals = listVisuals();
  const matches = visuals.filter((visual) => {
    const pbivizName = visual.pbiviz.visual && visual.pbiviz.visual.name;
    return [visual.name, visual.workspaceName, pbivizName].includes(identifier);
  });

  if (matches.length === 0) {
    throw new Error(`Visual "${identifier}" was not found.\nAvailable visuals:\n${formatVisualList(visuals)}`);
  }

  if (matches.length > 1) {
    throw new Error(`Visual "${identifier}" matched more than one project. Use the folder name.`);
  }

  return matches[0];
}

function runNpm(args, cwd = rootDir) {
  const command = process.platform === "win32" ? process.env.ComSpec || "cmd.exe" : "npm";
  const commandArgs = process.platform === "win32" ? ["/d", "/s", "/c", "npm", ...args] : args;
  const result = spawnSync(command, commandArgs, {
    cwd,
    env: process.env,
    stdio: "inherit"
  });

  if (result.error) {
    throw result.error;
  }

  if (result.status !== 0) {
    process.exit(result.status || 1);
  }
}

function ensureVisualDependencies(visual, options = {}) {
  const requiredApi = path.join(visual.dir, "node_modules", "powerbi-visuals-api");
  const requiredTools = path.join(visual.dir, "node_modules", "powerbi-visuals-tools");

  if (!options.force && pathExists(requiredApi) && pathExists(requiredTools)) {
    return;
  }

  const hasLockfile = pathExists(path.join(visual.dir, "package-lock.json"));
  const installArgs = hasLockfile
    ? ["ci", "--prefix", visual.dir, "--workspaces=false"]
    : ["install", "--prefix", visual.dir, "--workspaces=false"];

  console.log(`Installing dependencies for ${visual.name}`);
  runNpm(installArgs, rootDir);
}

function gitTrackedFiles() {
  try {
    return execFileSync("git", ["ls-files"], {
      cwd: rootDir,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"]
    })
      .split(/\r?\n/)
      .filter(Boolean);
  } catch {
    return [];
  }
}

function findFilesByExtension(startDir, extension) {
  const matches = [];

  if (!pathExists(startDir)) {
    return matches;
  }

  for (const entry of fs.readdirSync(startDir, { withFileTypes: true })) {
    const entryPath = path.join(startDir, entry.name);

    if (entry.isDirectory()) {
      if (entry.name === "node_modules") {
        continue;
      }

      matches.push(...findFilesByExtension(entryPath, extension));
      continue;
    }

    if (entry.isFile() && entry.name.toLowerCase().endsWith(extension.toLowerCase())) {
      matches.push(entryPath);
    }
  }

  return matches;
}

function removePbivizFiles(dirPath) {
  for (const filePath of findFilesByExtension(dirPath, ".pbiviz")) {
    fs.unlinkSync(filePath);
  }
}

function latestPbivizFile(dirPath) {
  const files = findFilesByExtension(dirPath, ".pbiviz");

  if (files.length === 0) {
    return null;
  }

  return files
    .map((filePath) => ({ filePath, mtimeMs: fs.statSync(filePath).mtimeMs }))
    .sort((a, b) => b.mtimeMs - a.mtimeMs)[0].filePath;
}

function packageOutputPath(visual) {
  return path.join(packagesLocalDir, `${visual.name}.pbiviz`);
}

function assertSemver(version) {
  if (!/^\d+\.\d+\.\d+$/.test(version || "")) {
    throw new Error(`Invalid Semantic Versioning value: ${version}`);
  }
}

function pbivizVersionForSemver(version) {
  assertSemver(version);
  return `${version}.0`;
}

function bumpSemver(version, bumpType) {
  assertSemver(version);

  const [major, minor, patch] = version.split(".").map((part) => Number.parseInt(part, 10));

  if (bumpType === "patch") {
    return `${major}.${minor}.${patch + 1}`;
  }

  if (bumpType === "minor") {
    return `${major}.${minor + 1}.0`;
  }

  if (bumpType === "major") {
    return `${major + 1}.0.0`;
  }

  throw new Error(`Unsupported version bump "${bumpType}". Use patch, minor, or major.`);
}

module.exports = {
  assertSemver,
  bumpSemver,
  ensureDir,
  ensureVisualDependencies,
  findVisual,
  formatVisualList,
  gitTrackedFiles,
  latestPbivizFile,
  listVisuals,
  packageOutputPath,
  packagesLocalDir,
  pbivizVersionForSemver,
  pathExists,
  readJson,
  removePbivizFiles,
  rootDir,
  runNpm,
  visualTiers,
  writeJson
};
