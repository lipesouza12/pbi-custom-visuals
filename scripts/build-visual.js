"use strict";

const { ensureVisualDependencies, findVisual, rootDir, runNpm } = require("./visual-utils");

function buildVisual(identifier) {
  const visual = findVisual(identifier);
  ensureVisualDependencies(visual);
  console.log(`Building ${visual.name} (${visual.tier})`);
  runNpm(["--prefix", visual.dir, "--workspaces=false", "run", "build"], rootDir);
  return visual;
}

if (require.main === module) {
  try {
    buildVisual(process.argv[2]);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}

module.exports = { buildVisual };
