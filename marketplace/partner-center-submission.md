# Partner Center Submission Preparation

Power BI visual submission is prepared in GitHub Actions, but final publishing can require Microsoft Partner Center review and manual steps.

## What The Workflow Does

- Validates repository structure.
- Runs the security audit.
- Packages exactly one visual.
- Verifies AppSource URLs are configured.
- Creates a submission artifact containing:
  - `<visual-name>.pbiviz`
  - `submission-manifest.json`
  - `manual-submission-checklist.md`

## What The Workflow Does Not Do By Default

- It does not publish automatically to AppSource.
- It does not create or update a Partner Center offer.
- It does not store Microsoft credentials in the repository.

## Optional API Readiness Check

When `partner_center_api_check` is true, the workflow validates that the configured Microsoft Entra app can obtain a Partner Center OAuth token. It still does not submit the offer.

## Required Microsoft Assets

- Microsoft Partner Center account.
- Microsoft Entra application associated with Partner Center.
- Tenant ID.
- Client ID.
- Client secret stored as a GitHub environment secret.
- Seller ID.
- Partner Center product IDs mapped per visual.
