"use strict";

const { listVisuals } = require("./visual-utils");
const { packageVisual } = require("./package-visual");

function packageAll() {
  const visuals = listVisuals();

  if (visuals.length === 0) {
    throw new Error("No visuals found to package.");
  }

  for (const visual of visuals) {
    packageVisual(visual.name);
  }
}

if (require.main === module) {
  try {
    packageAll();
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}

module.exports = { packageAll };
