"use strict";

const { ensureVisualDependencies, listVisuals } = require("./visual-utils");

function installVisuals() {
  const visuals = listVisuals();

  if (visuals.length === 0) {
    throw new Error("No visuals found to install.");
  }

  for (const visual of visuals) {
    ensureVisualDependencies(visual, { force: true });
  }
}

if (require.main === module) {
  try {
    installVisuals();
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}

module.exports = { installVisuals };
