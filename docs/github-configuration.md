# GitHub Configuration

This repository uses a protected deployment environment named `microsoft-partner-center` for Microsoft Store and AppSource preparation.

## Install GitHub CLI

```powershell
winget install --id GitHub.cli
gh auth login
```

## Configure Safe Variables

Run from the repository root:

```powershell
.\scripts\configure-github-repository.ps1
```

This creates the `microsoft-partner-center` environment and sets:

- `POWERBI_APPSOURCE_SUPPORT_URL`
- `POWERBI_APPSOURCE_PRIVACY_URL`
- `POWERBI_APPSOURCE_EULA_URL`
- `MICROSOFT_PARTNER_CENTER_PRODUCT_MAP`

## Configure Partner Center API Values

Only configure these after the Microsoft Partner Center account and Microsoft Entra application exist:

```powershell
.\scripts\configure-github-repository.ps1 `
  -TenantId "<tenant-id>" `
  -ClientId "<client-id>" `
  -SellerId "<seller-id>" `
  -ProductMapJson '{"sample-free-visual":"<partner-center-product-id>","sample-premium-visual":"<partner-center-product-id>"}' `
  -SetClientSecret
```

The client secret is entered through a secure prompt and sent directly to GitHub Actions secrets. It is not written to the repository.

## Required GitHub Environment Secret

- `MICROSOFT_PARTNER_CENTER_CLIENT_SECRET`

## Required GitHub Environment Variables

- `POWERBI_APPSOURCE_SUPPORT_URL`
- `POWERBI_APPSOURCE_PRIVACY_URL`
- `POWERBI_APPSOURCE_EULA_URL`
- `MICROSOFT_PARTNER_CENTER_TENANT_ID`
- `MICROSOFT_PARTNER_CENTER_CLIENT_ID`
- `MICROSOFT_PARTNER_CENTER_SELLER_ID`
- `MICROSOFT_PARTNER_CENTER_PRODUCT_MAP`

The Microsoft Store prep workflow can run without the Partner Center secret when `partner_center_api_check` is false. It prepares the package and manual upload artifact only.
