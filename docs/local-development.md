# Local Development

Each visual is a product workspace. Use the visual folder name as the command argument.

## Validate the monorepo

```bash
npm run validate
```

## Build one visual

```bash
npm run build:visual -- sample-free-visual
npm run build:visual -- sample-premium-visual
```

## Run one visual locally

Use npm prefix commands for the visual you want to test:

```bash
npm --prefix visuals/free/sample-free-visual run start
npm --prefix visuals/premium/sample-premium-visual run start
```

If the Power BI visual tooling asks for a local certificate, follow the certificate setup it prints for your machine. Local browser or Power BI developer settings are machine-specific and should not be committed.

## Package one visual locally

```bash
npm run package:visual -- sample-free-visual
```

The package script runs the visual package command and copies the generated artifact to:

```text
packages/local/sample-free-visual.pbiviz
```

## Package all visuals

```bash
npm run package:all
```

Local packages stay out of Git by design.
