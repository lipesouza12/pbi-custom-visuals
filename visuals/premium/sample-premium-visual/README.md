# Sample Premium Visual

Premium sample Power BI Custom Visual used as the baseline for commercial visuals in this repository.

## Local commands

```bash
npm run build:visual -- sample-premium-visual
npm run package:visual -- sample-premium-visual
```

The generated local package is copied to `packages/local/sample-premium-visual.pbiviz`.

## Premium note

This public repository must not contain private licensing secrets, API keys, tokens, or sensitive monetization logic. Premium features should be controlled by a license service, backend validation, feature flags, or a later validation step that does not rely only on client-side code.

## Release

Use the tag format:

```text
sample-premium-visual/v1.0.0
```

The GitHub release name must be `sample-premium-visual v1.0.0` and should attach only `sample-premium-visual.pbiviz`.
