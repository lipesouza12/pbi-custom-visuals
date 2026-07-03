# Release Process

This repository releases each visual independently. There is no combined release for all visuals.

## Tag format

```text
<visual-name>/vX.Y.Z
```

Examples:

```text
sample-free-visual/v1.0.0
sample-premium-visual/v1.0.0
```

## Release name

```text
<visual-name> vX.Y.Z
```

## Manual release

1. Confirm the visual changelog is updated.
2. Confirm versions are aligned in `package.json`, `pbiviz.json`, and `metadata.json`.
3. Run:

```bash
npm run validate
npm run package:visual -- sample-free-visual
```

4. In GitHub Actions, run `Release Visual` manually with:

```text
visual_name = sample-free-visual
version = 1.0.0
```

The workflow creates or uses tag `sample-free-visual/v1.0.0`, packages only that visual, and attaches only `sample-free-visual.pbiviz`.

## Tag release

Push a tag in the required format:

```bash
git tag sample-free-visual/v1.0.0
git push origin sample-free-visual/v1.0.0
```

The release workflow validates the project, packages the visual named in the tag, verifies the package exists, and publishes the release.

## Failure rules

- If build or packaging fails, the workflow fails.
- If the `.pbiviz` file is missing, the workflow fails.
- If the tag version does not match the visual version, the workflow fails.
- A release must attach only the package for the visual in the tag.

## Microsoft Store preparation

Use the `Microsoft Store Prep` GitHub Actions workflow after release validation. It prepares one visual for Partner Center manual upload and can optionally validate Microsoft Partner Center OAuth credentials without submitting.

Required GitHub environment:

```text
microsoft-partner-center
```

Required setup is documented in [GitHub Configuration](github-configuration.md).
