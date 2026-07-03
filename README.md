# lipesouza-powerbi-visuals

Official monorepo foundation for free and premium Power BI Custom Visuals.

Each visual is treated as an independent product with its own source folder, version, changelog, `.pbiviz` package, and GitHub release.

## Structure

```text
visuals/free/                         Free visual products
visuals/premium/                      Premium visual products
packages/local/                       Local generated packages, ignored by Git
scripts/                              Validation, build, package, and version helpers
docs/                                 Development and release documentation
marketplace/                          AppSource and certification preparation
.github/workflows/                    PR validation, push builds, visual releases
```

## Install

```bash
npm install
npm run setup
npm run validate
```

## Build and package

```bash
npm run build:visual -- sample-free-visual
npm run package:visual -- sample-free-visual
npm run package:all
```

Local packages are copied to `packages/local/` and are not versioned.

## Version a visual

```bash
npm run version:patch -- sample-free-visual
npm run version:minor -- sample-premium-visual
npm run version:major -- sample-premium-visual
```

Tags and releases are visual-specific:

```text
sample-free-visual/v1.0.0       -> sample-free-visual v1.0.0
sample-premium-visual/v1.0.0    -> sample-premium-visual v1.0.0
```

Each release must attach only the matching `.pbiviz` artifact.

## Public repository rules

- Never commit `.venv/`, `venv/`, `env/`, `node_modules/`, `dist/`, `tmp/`, `.env`, `.env.local`, generated `.pbiviz` files, tokens, secrets, or credentials.
- Free visuals can keep code fully open.
- Premium visuals can have public code, but commercial features must depend on licensing, feature flags, backend validation, or another external control.
- Do not rely only on client-side visual code for sensitive monetization logic.
- AppSource or Power BI Store submission can require manual work in Microsoft Partner Center.

Start with:

- [Getting Started](docs/getting-started.md)
- [Local Development](docs/local-development.md)
- [Creating A New Visual](docs/creating-a-new-visual.md)
- [Release Process](docs/release-process.md)
- [Premium Visuals](docs/premium-visuals.md)
- [GitHub Configuration](docs/github-configuration.md)
- [Security Policy](SECURITY.md)
