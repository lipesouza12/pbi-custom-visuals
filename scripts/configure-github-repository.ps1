param(
  [string]$EnvironmentName = "microsoft-partner-center",
  [string]$SupportUrl,
  [string]$PrivacyUrl,
  [string]$EulaUrl,
  [string]$TenantId,
  [string]$ClientId,
  [string]$SellerId,
  [string]$ProductMapJson = "{}",
  [switch]$SetClientSecret
)

$ErrorActionPreference = "Stop"

if (-not (Get-Command gh -ErrorAction SilentlyContinue)) {
  throw "GitHub CLI is required. Install it with: winget install --id GitHub.cli"
}

gh auth status | Out-Null

$repo = gh repo view --json nameWithOwner,url | ConvertFrom-Json
$repoName = $repo.nameWithOwner
$repoUrl = $repo.url

if (-not $SupportUrl) {
  $SupportUrl = "$repoUrl/issues"
}

if (-not $PrivacyUrl) {
  $PrivacyUrl = "$repoUrl/blob/main/docs/legal/privacy-policy.md"
}

if (-not $EulaUrl) {
  $EulaUrl = "$repoUrl/blob/main/docs/legal/terms-of-use.md"
}

gh api --method PUT "repos/$repoName/environments/$EnvironmentName" | Out-Null

gh variable set POWERBI_APPSOURCE_SUPPORT_URL --env $EnvironmentName --body $SupportUrl
gh variable set POWERBI_APPSOURCE_PRIVACY_URL --env $EnvironmentName --body $PrivacyUrl
gh variable set POWERBI_APPSOURCE_EULA_URL --env $EnvironmentName --body $EulaUrl
gh variable set MICROSOFT_PARTNER_CENTER_PRODUCT_MAP --env $EnvironmentName --body $ProductMapJson

if ($TenantId) {
  gh variable set MICROSOFT_PARTNER_CENTER_TENANT_ID --env $EnvironmentName --body $TenantId
}

if ($ClientId) {
  gh variable set MICROSOFT_PARTNER_CENTER_CLIENT_ID --env $EnvironmentName --body $ClientId
}

if ($SellerId) {
  gh variable set MICROSOFT_PARTNER_CENTER_SELLER_ID --env $EnvironmentName --body $SellerId
}

if ($SetClientSecret) {
  $secureSecret = Read-Host "Microsoft Partner Center client secret" -AsSecureString
  $plainSecret = [System.Net.NetworkCredential]::new("", $secureSecret).Password
  try {
    $plainSecret | gh secret set MICROSOFT_PARTNER_CENTER_CLIENT_SECRET --env $EnvironmentName --body-file -
  }
  finally {
    $plainSecret = $null
    $secureSecret.Dispose()
  }
}

Write-Host "Configured GitHub environment '$EnvironmentName' for $repoName."
Write-Host "No secret values were written to the repository."
