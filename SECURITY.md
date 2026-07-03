# Security Policy

## Supported Branches

Security fixes should target `develop` first and promote to `main` after validation.

## Reporting A Vulnerability

Open a private security advisory in GitHub when possible. Do not open a public issue with credentials, tokens, exploit details, customer data, or private Partner Center information.

## Repository Rules

- Do not commit `.env`, generated `.pbiviz`, `node_modules`, `dist`, `tmp`, certificates, tokens, secrets, or credentials.
- Keep Microsoft Partner Center credentials in GitHub environment secrets.
- Keep AppSource listing URLs and non-sensitive identifiers in GitHub environment variables.
- Premium licensing must not depend only on client-side visual code.

## Required Checks

Run before release:

```bash
npm run validate
npm run security:audit
npm run package:all
```
