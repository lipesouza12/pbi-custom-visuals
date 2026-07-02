# Getting Started

## Prerequisites

- Node.js 20 or newer.
- npm 10 or newer.
- Power BI Desktop or the Power BI Service developer visual workflow for local testing.
- GitHub access for tags and releases.

## Install

```bash
npm install
npm run setup
npm run validate
```

`npm install` prepares the root scripts. `npm run setup` installs each visual project using its own lockfile so the Power BI tooling can find local dependencies.

## Repository layout

```text
visuals/free/<visual-name>      Free visual products
visuals/premium/<visual-name>   Premium visual products
packages/local/                 Local generated .pbiviz packages
scripts/                        Build, package, validation, and version helpers
docs/                           Maintainer documentation
marketplace/                    AppSource and certification preparation
```

Generated `.pbiviz` packages, local environments, `node_modules`, `dist`, `tmp`, and environment files are intentionally ignored.
