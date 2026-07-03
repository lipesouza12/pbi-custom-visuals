"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { packageVisual } = require("./package-visual");
const {
  ensureDir,
  findVisual,
  packageOutputPath,
  pbivizVersionForSemver,
  readJson,
  rootDir
} = require("./visual-utils");

function env(name) {
  return process.env[name] || "";
}

function requireHttpsUrl(name) {
  const value = env(name);
  if (!/^https:\/\/.+/i.test(value)) {
    throw new Error(`${name} must be configured as an https:// URL in the GitHub environment.`);
  }
  return value;
}

function validatePbivizMetadata(visual, expectedVersion) {
  const pbiviz = readJson(visual.pbivizPath);
  const visualMetadata = pbiviz.visual || {};
  const author = pbiviz.author || {};
  const requiredFields = [
    ["pbiviz.json visual.name", visualMetadata.name],
    ["pbiviz.json visual.displayName", visualMetadata.displayName],
    ["pbiviz.json visual.guid", visualMetadata.guid],
    ["pbiviz.json visual.description", visualMetadata.description],
    ["pbiviz.json visual.supportUrl", visualMetadata.supportUrl],
    ["pbiviz.json author.name", author.name],
    ["pbiviz.json author.email", author.email]
  ];

  for (const [label, value] of requiredFields) {
    if (!value || typeof value !== "string") {
      throw new Error(`${label} is required for AppSource preparation.`);
    }
  }

  if (visual.packageJson.version !== expectedVersion) {
    throw new Error(`${visual.name} package.json version ${visual.packageJson.version} does not match ${expectedVersion}.`);
  }

  const expectedPbivizVersion = pbivizVersionForSemver(expectedVersion);
  if (visualMetadata.version !== expectedPbivizVersion) {
    throw new Error(`${visual.name} pbiviz version must be ${expectedPbivizVersion}.`);
  }

  if (!/^https:\/\/.+/i.test(visualMetadata.supportUrl)) {
    throw new Error(`${visual.name} pbiviz supportUrl must be an https:// URL.`);
  }

  return pbiviz;
}

function configured(value) {
  return Boolean(value && value.trim().length > 0);
}

function parseProductMap() {
  const raw = env("MICROSOFT_PARTNER_CENTER_PRODUCT_MAP");
  if (!configured(raw)) {
    return {};
  }

  try {
    return JSON.parse(raw);
  } catch (error) {
    throw new Error(`MICROSOFT_PARTNER_CENTER_PRODUCT_MAP must be valid JSON: ${error.message}`);
  }
}

async function validatePartnerCenterTokenIfRequested() {
  if (env("MICROSOFT_PARTNER_CENTER_API_CHECK").toLowerCase() !== "true") {
    return false;
  }

  const tenantId = env("MICROSOFT_PARTNER_CENTER_TENANT_ID");
  const clientId = env("MICROSOFT_PARTNER_CENTER_CLIENT_ID");
  const clientSecret = env("MICROSOFT_PARTNER_CENTER_CLIENT_SECRET");

  for (const [name, value] of [
    ["MICROSOFT_PARTNER_CENTER_TENANT_ID", tenantId],
    ["MICROSOFT_PARTNER_CENTER_CLIENT_ID", clientId],
    ["MICROSOFT_PARTNER_CENTER_CLIENT_SECRET", clientSecret]
  ]) {
    if (!configured(value)) {
      throw new Error(`${name} is required when MICROSOFT_PARTNER_CENTER_API_CHECK=true.`);
    }
  }

  const body = new URLSearchParams({
    grant_type: "client_credentials",
    client_id: clientId,
    client_secret: clientSecret,
    resource: "https://api.partner.microsoft.com"
  });

  const response = await fetch(`https://login.microsoftonline.com/${tenantId}/oauth2/token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded; charset=utf-8"
    },
    body
  });

  if (!response.ok) {
    throw new Error(`Partner Center OAuth check failed with HTTP ${response.status}.`);
  }

  console.log("Partner Center OAuth check passed.");
  return true;
}

function writeSubmissionFiles(visual, version, pbiviz, partnerCenterAuthChecked) {
  const artifactPath = packageOutputPath(visual);
  if (!fs.existsSync(artifactPath)) {
    throw new Error(`Expected package not found: ${artifactPath}`);
  }

  const productMap = parseProductMap();
  const submissionDir = path.join(rootDir, "packages", "submission", visual.name, `v${version}`);
  ensureDir(submissionDir);

  const pbivizTarget = path.join(submissionDir, `${visual.name}.pbiviz`);
  fs.copyFileSync(artifactPath, pbivizTarget);

  const manifest = {
    visual: {
      name: visual.name,
      tier: visual.tier,
      version,
      pbivizVersion: pbiviz.visual.version,
      displayName: pbiviz.visual.displayName,
      guid: pbiviz.visual.guid,
      artifact: `${visual.name}.pbiviz`
    },
    appSource: {
      supportUrl: requireHttpsUrl("POWERBI_APPSOURCE_SUPPORT_URL"),
      privacyUrl: requireHttpsUrl("POWERBI_APPSOURCE_PRIVACY_URL"),
      eulaUrl: requireHttpsUrl("POWERBI_APPSOURCE_EULA_URL")
    },
    partnerCenter: {
      tenantIdConfigured: configured(env("MICROSOFT_PARTNER_CENTER_TENANT_ID")),
      clientIdConfigured: configured(env("MICROSOFT_PARTNER_CENTER_CLIENT_ID")),
      clientSecretConfigured: configured(env("MICROSOFT_PARTNER_CENTER_CLIENT_SECRET")),
      sellerIdConfigured: configured(env("MICROSOFT_PARTNER_CENTER_SELLER_ID")),
      productIdConfigured: configured(productMap[visual.name]),
      oauthCheckPassed: partnerCenterAuthChecked,
      submissionMode: "package-prepared-manual-partner-center-upload"
    }
  };

  fs.writeFileSync(path.join(submissionDir, "submission-manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
  fs.writeFileSync(
    path.join(submissionDir, "manual-submission-checklist.md"),
    [
      `# ${visual.name} v${version} Partner Center Checklist`,
      "",
      "- Upload the `.pbiviz` package from this artifact.",
      "- Upload the matching `.pbix` sample/report file in Partner Center.",
      "- Confirm support, privacy, and EULA URLs.",
      "- Confirm screenshots, product description, pricing, and availability.",
      "- Request certification only after the AppSource offer is publish-ready.",
      ""
    ].join("\n"),
    "utf8"
  );

  console.log(`Prepared Microsoft submission artifact at ${path.relative(rootDir, submissionDir)}`);
}

async function main() {
  const visualName = process.argv[2];
  const version = (process.argv[3] || "").replace(/^v/, "");

  if (!visualName || !version) {
    throw new Error("Usage: npm run store:prepare -- <visual-name> <version>");
  }

  const visual = findVisual(visualName);
  const pbiviz = validatePbivizMetadata(visual, version);
  packageVisual(visual.name);
  const partnerCenterAuthChecked = await validatePartnerCenterTokenIfRequested();
  writeSubmissionFiles(visual, version, pbiviz, partnerCenterAuthChecked);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
