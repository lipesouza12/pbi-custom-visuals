"use strict";

const fs = require("node:fs");
const path = require("node:path");
const {
  assertSemver,
  gitTrackedFiles,
  listVisuals,
  pbivizVersionForSemver,
  pathExists,
  readJson,
  rootDir,
  visualTiers
} = require("./visual-utils");

const errors = [];

function fail(message) {
  errors.push(message);
}

function requireFile(relativePath) {
  const targetPath = path.join(rootDir, relativePath);
  if (!pathExists(targetPath) || !fs.statSync(targetPath).isFile()) {
    fail(`Missing required file: ${relativePath}`);
  }
}

function requireDir(relativePath) {
  const targetPath = path.join(rootDir, relativePath);
  if (!pathExists(targetPath) || !fs.statSync(targetPath).isDirectory()) {
    fail(`Missing required directory: ${relativePath}`);
  }
}

function validateRootPackage() {
  requireFile("package.json");
  const packageJson = readJson(path.join(rootDir, "package.json"));
  const requiredScripts = {
    setup: "node scripts/install-visuals.js",
    validate: "node scripts/validate.js",
    "build:visual": "node scripts/build-visual.js",
    "package:visual": "node scripts/package-visual.js",
    "package:all": "node scripts/package-all.js",
    "version:patch": "node scripts/version-visual.js patch",
    "version:minor": "node scripts/version-visual.js minor",
    "version:major": "node scripts/version-visual.js major"
  };

  for (const [name, command] of Object.entries(requiredScripts)) {
    if (packageJson.scripts[name] !== command) {
      fail(`Root package.json script "${name}" must be "${command}".`);
    }
  }
}

function validateGitignore() {
  requireFile(".gitignore");
  const gitignore = fs.readFileSync(path.join(rootDir, ".gitignore"), "utf8");
  const requiredPatterns = [
    ".venv/",
    "venv/",
    "env/",
    "node_modules/",
    "dist/",
    "tmp/",
    ".env",
    ".env.local",
    "*.pbiviz",
    "tokens/",
    "secrets/",
    "credentials/",
    "*.pem",
    "*.key"
  ];

  for (const pattern of requiredPatterns) {
    if (!gitignore.includes(pattern)) {
      fail(`.gitignore must include ${pattern}`);
    }
  }
}

function validateTrackedFiles() {
  const trackedFiles = gitTrackedFiles();
  const forbiddenPatterns = [
    /(^|\/)(\.venv|venv|env|node_modules|dist|tmp)(\/|$)/i,
    /(^|\/)\.env(\.|$)/i,
    /\.pbiviz$/i,
    /(^|\/)(tokens?|secrets?|credentials?)(\/|$)/i,
    /\.(pem|key|pfx|p12)$/i
  ];

  for (const filePath of trackedFiles) {
    const normalized = filePath.replace(/\\/g, "/");
    if (forbiddenPatterns.some((pattern) => pattern.test(normalized))) {
      fail(`Forbidden tracked file: ${filePath}`);
    }
  }
}

function validateVisual(visual) {
  const relativeDir = path.relative(rootDir, visual.dir).replace(/\\/g, "/");
  const requiredFiles = [
    "package.json",
    "package-lock.json",
    "README.md",
    "CHANGELOG.md",
    "LICENSE-NOTE.md",
    "metadata.json",
    "pbiviz.json",
    "capabilities.json",
    "tsconfig.json",
    "src/visual.ts",
    "style/visual.less",
    "assets/icon.png"
  ];

  for (const fileName of requiredFiles) {
    requireFile(`${relativeDir}/${fileName}`);
  }

  if (!visualTiers.includes(visual.tier)) {
    fail(`${visual.name} has invalid tier ${visual.tier}.`);
  }

  if (visual.pbiviz.visual.version !== pbivizVersionForSemver(visual.packageJson.version)) {
    fail(`${visual.name} pbiviz.json version must be ${visual.packageJson.version}.0 for Power BI packaging.`);
  }

  try {
    assertSemver(visual.packageJson.version);
  } catch (error) {
    fail(`${visual.name}: ${error.message}`);
  }

  if (visual.metadata.name !== visual.name) {
    fail(`${visual.name} metadata.json name must match its folder name.`);
  }

  if (visual.metadata.tier !== visual.tier) {
    fail(`${visual.name} metadata.json tier must be ${visual.tier}.`);
  }

  if (visual.metadata.version !== visual.packageJson.version) {
    fail(`${visual.name} metadata.json version must match package.json.`);
  }

  if (!visual.packageJson.scripts || !visual.packageJson.scripts.build || !visual.packageJson.scripts.package) {
    fail(`${visual.name} package.json must define build and package scripts.`);
  }

  if (!visual.pbiviz.visual || !visual.pbiviz.visual.name || !visual.pbiviz.visual.guid) {
    fail(`${visual.name} pbiviz.json must include visual name and guid.`);
  }

  const capabilities = readJson(visual.capabilitiesPath);
  if (!Array.isArray(capabilities.privileges)) {
    fail(`${visual.name} capabilities.json must include a privileges array.`);
  }
}

function validateVisuals() {
  for (const tier of visualTiers) {
    requireDir(`visuals/${tier}`);
  }

  const visuals = listVisuals();
  const requiredSamples = ["sample-free-visual", "sample-premium-visual"];

  for (const sample of requiredSamples) {
    if (!visuals.some((visual) => visual.name === sample)) {
      fail(`Missing sample visual: ${sample}`);
    }
  }

  for (const visual of visuals) {
    validateVisual(visual);
  }
}

function validateRepositoryShape() {
  const requiredFiles = [
    "README.md",
    "LICENSE",
    "scripts/build-visual.js",
    "scripts/install-visuals.js",
    "scripts/package-visual.js",
    "scripts/package-all.js",
    "scripts/security-audit.js",
    "scripts/prepare-store-submission.js",
    "scripts/configure-github-repository.ps1",
    "scripts/version-visual.js",
    "scripts/validate.js",
    "docs/getting-started.md",
    "docs/local-development.md",
    "docs/creating-a-new-visual.md",
    "docs/release-process.md",
    "docs/premium-visuals.md",
    "docs/github-configuration.md",
    "docs/legal/privacy-policy.md",
    "docs/legal/terms-of-use.md",
    "SECURITY.md",
    "marketplace/appsource-checklist.md",
    "marketplace/certification-checklist.md",
    "marketplace/licensing-notes.md",
    "marketplace/partner-center-submission.md",
    ".github/workflows/validate.yml",
    ".github/workflows/build.yml",
    ".github/workflows/release-visual.yml",
    ".github/workflows/security.yml",
    ".github/workflows/microsoft-store-prep.yml",
    ".github/dependabot.yml"
  ];

  for (const filePath of requiredFiles) {
    requireFile(filePath);
  }

  requireDir("packages/local");
}

validateRepositoryShape();
validateRootPackage();
validateGitignore();
validateVisuals();
validateTrackedFiles();

if (errors.length > 0) {
  console.error("Validation failed:");
  for (const error of errors) {
    console.error(`- ${error}`);
  }
  process.exit(1);
}

console.log("Validation passed.");
