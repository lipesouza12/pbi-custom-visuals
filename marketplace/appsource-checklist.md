# AppSource Checklist

Use this checklist before preparing a Power BI visual submission. Final submission can depend on Microsoft Partner Center and Microsoft review steps.

## Product readiness

- Visual has a stable product name.
- Visual has its own `README.md`.
- Visual has its own `CHANGELOG.md`.
- Visual has a SemVer version.
- Visual package is generated as one `.pbiviz`.
- Free or Premium tier is clearly declared in `metadata.json`.

## Listing content

- Short product description.
- Long product description.
- Feature list.
- Target users and use cases.
- Support URL.
- Documentation URL.
- Privacy policy URL.
- Terms of use URL.

## Assets

- AppSource screenshots.
- Product icon.
- Demo report or sample data when appropriate.
- Clear visuals showing real product states.

## Compliance

- No secrets or private endpoints in the repository.
- No generated local `.pbiviz` files committed.
- No `node_modules`, `dist`, `tmp`, `.env`, or virtual environments committed.
- Premium licensing model documented when applicable.
- GitHub `microsoft-partner-center` environment variables configured.
- Partner Center client secret stored only as a GitHub environment secret.
