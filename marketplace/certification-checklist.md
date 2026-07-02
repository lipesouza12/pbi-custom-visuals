# Certification Checklist

Certification requirements can change, so validate final rules in Microsoft documentation and Partner Center before submission.

## Package

- `.pbiviz` generated successfully in CI.
- Package version matches Git tag version.
- Visual has a unique GUID.
- Visual declares required capabilities only.
- `capabilities.json` includes `privileges`.
- No unnecessary external dependencies.

## Privacy and security

- No tokens, credentials, certificates, or secrets committed.
- No sensitive monetization logic in client-side code only.
- Network calls, if any, are documented and justified.
- Privacy policy is ready for publication.
- Terms of use are ready for publication.

## Quality

- Visual handles empty data.
- Visual handles small viewports.
- Visual handles large datasets according to its declared data reduction behavior.
- Visual can be removed without leaving persistent state.
- Changelog documents user-facing changes.

## Release controls

- Tag follows `<visual-name>/vX.Y.Z`.
- Release name follows `<visual-name> vX.Y.Z`.
- Release attaches only `<visual-name>.pbiviz`.
- No combined release is created for unrelated visuals.
