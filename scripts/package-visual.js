"use strict";

const fs = require("node:fs");
const path = require("node:path");
const {
  ensureDir,
  ensureVisualDependencies,
  findVisual,
  latestPbivizFile,
  packageOutputPath,
  packagesLocalDir,
  removePbivizFiles,
  rootDir,
  runNpm
} = require("./visual-utils");

function packageVisual(identifier) {
  const visual = findVisual(identifier);
  const distDir = path.join(visual.dir, "dist");

  ensureVisualDependencies(visual);
  console.log(`Packaging ${visual.name} (${visual.tier})`);
  removePbivizFiles(distDir);
  runNpm(["--prefix", visual.dir, "--workspaces=false", "run", "package"], rootDir);

  const generatedPackage = latestPbivizFile(distDir);
  if (!generatedPackage) {
    throw new Error(`No .pbiviz package was generated for ${visual.name}.`);
  }

  ensureDir(packagesLocalDir);
  const outputPath = packageOutputPath(visual);
  fs.copyFileSync(generatedPackage, outputPath);

  console.log(`Saved ${visual.name} package to ${path.relative(rootDir, outputPath)}`);
  return { visual, outputPath };
}

if (require.main === module) {
  try {
    packageVisual(process.argv[2]);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}

module.exports = { packageVisual };
