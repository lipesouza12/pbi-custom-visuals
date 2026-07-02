# Creating A New Visual

## Choose the product tier

Create the visual in one of these folders:

```text
visuals/free/<visual-name>
visuals/premium/<visual-name>
```

Use lowercase kebab-case for `<visual-name>`.

## Required files

Each visual must include:

- `package.json`
- `pbiviz.json`
- `capabilities.json`
- `tsconfig.json`
- `src/visual.ts`
- `style/visual.less`
- `assets/icon.png`
- `metadata.json`
- `README.md`
- `CHANGELOG.md`
- `LICENSE-NOTE.md`

## Metadata contract

Keep these values aligned:

- `package.json.version`
- `pbiviz.json.visual.version` as `X.Y.Z.0` for Power BI packaging
- `metadata.json.version`
- Release tag `<visual-name>/vX.Y.Z`
- Release title `<visual-name> vX.Y.Z`

## Versioning

Use Semantic Versioning:

```bash
npm run version:patch -- sample-free-visual
npm run version:minor -- sample-premium-visual
npm run version:major -- sample-premium-visual
```

After bumping, update the visual changelog and open a PR.

## Naming

The GitHub release artifact must be:

```text
<visual-name>.pbiviz
```

Do not reuse release tags across visuals.
