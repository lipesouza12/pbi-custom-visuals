# Premium Visuals

Premium visuals can live in a public repository, but the public client-side package cannot be the only commercial control.

## Acceptable premium controls

- License validation through a backend service.
- Feature flags served by a controlled service.
- Tenant, user, or subscription validation outside the visual source.
- Paid distribution workflows managed after package creation.
- AppSource or Microsoft commercial marketplace configuration when applicable.

## Do not commit

- Tokens.
- API keys.
- Credentials.
- Private certificates.
- License signing secrets.
- Sensitive monetization rules that can be bypassed from client-side code.

## Recommended pattern

Keep the visual package responsible for rendering, UX, and non-sensitive feature checks. Keep commercial enforcement in a service or validation channel that can be rotated, audited, and secured without changing the public repository history.

## Free vs Premium

Free visuals can keep the full implementation open. Premium visuals can also keep source code public, but premium-only behavior must depend on license, feature flag, backend validation, or a similar external control.
