# Licensing Notes

This repository is public. Treat every committed file as visible to customers and competitors.

## Free visuals

- Free visuals can use open source code normally.
- Keep license notes in each visual folder.
- Do not commit tokens, credentials, private service URLs, or local environment files.

## Premium visuals

- Premium visuals can have public source code.
- Commercial access should depend on license validation, feature flags, backend services, marketplace entitlement, or another external control.
- Do not rely only on client-side code for paid feature enforcement.
- Do not commit signing keys, validation secrets, customer lists, private pricing rules, or production credentials.

## Premium licensing model checklist

- Define the paid feature set.
- Define trial, free, and paid states.
- Define how entitlement is checked.
- Define what happens when validation is unavailable.
- Define customer support and refund process.
- Define privacy impact for any telemetry or backend validation.
- Keep all sensitive implementation details outside this repository.
