"use strict";

const { bumpSemver, findVisual, pbivizVersionForSemver, readJson, writeJson } = require("./visual-utils");

function versionVisual(bumpType, identifier) {
  const visual = findVisual(identifier);
  const packageJson = readJson(visual.packageJsonPath);
  const pbiviz = readJson(visual.pbivizPath);
  const metadata = readJson(visual.metadataPath);
  const currentVersion = packageJson.version;
  const pbivizVersion = pbiviz.visual && pbiviz.visual.version;
  const expectedPbivizVersion = pbivizVersionForSemver(currentVersion);

  if (pbivizVersion !== expectedPbivizVersion) {
    throw new Error(
      `${visual.name} has mismatched versions: package.json=${currentVersion}, pbiviz.json=${pbivizVersion}, expected pbiviz=${expectedPbivizVersion}`
    );
  }

  const nextVersion = bumpSemver(currentVersion, bumpType);
  packageJson.version = nextVersion;
  pbiviz.visual.version = pbivizVersionForSemver(nextVersion);
  metadata.version = nextVersion;

  writeJson(visual.packageJsonPath, packageJson);
  writeJson(visual.pbivizPath, pbiviz);
  writeJson(visual.metadataPath, metadata);

  console.log(`${visual.name} version updated: ${currentVersion} -> ${nextVersion}`);
  console.log(`Release tag: ${visual.name}/v${nextVersion}`);
  console.log("Update the visual CHANGELOG before opening a release PR.");
}

if (require.main === module) {
  try {
    versionVisual(process.argv[2], process.argv[3]);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}

module.exports = { versionVisual };
