param(
  [string]$Profile = 'personal',
  [string]$Region = 'us-east-1',
  [string]$Bucket,
  [switch]$IncludeBooks,
  [switch]$IncludeImageSources,
  [switch]$IncludeSceneAudit,
  [switch]$IncludeCollection
)

$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot

if (-not $Bucket) {
  $Listing = & aws s3api list-buckets --profile $Profile --region $Region --query 'Buckets[?starts_with(Name, `cronicas-del-kai-backup-`)].Name' --output json --no-cli-pager
  if ($LASTEXITCODE -ne 0) { throw 'No se pudo consultar el respaldo en S3. Ejecuta el script con -Bucket si conoces su nombre.' }
  $Candidates = @($Listing | ConvertFrom-Json)
  if ($Candidates.Count -ne 1) { throw 'Indica el nombre del respaldo con -Bucket.' }
  $Bucket = $Candidates[0]
}

function Restore-Prefix([string]$Prefix, [string]$Destination) {
  $LocalPath = Join-Path $Root $Destination
  New-Item -ItemType Directory -Path $LocalPath -Force | Out-Null
  & aws s3 sync "s3://$Bucket/$Prefix/" $LocalPath --profile $Profile --region $Region --checksum-mode ENABLED --only-show-errors
  if ($LASTEXITCODE -ne 0) { throw "No se pudo restaurar $Prefix desde S3." }
}

Restore-Prefix 'project/media' 'media'
if ($IncludeImageSources) {
  Restore-Prefix 'project/image-sources' '.private/image-sources'
  Restore-Prefix 'private/image-sources/scenes' '.private/image-sources/scenes'
}
if ($IncludeBooks) { Restore-Prefix 'private/books' '.private/books' }
if ($IncludeSceneAudit) { Restore-Prefix 'private/scene-audit' '.private/scene-audit' }
if ($IncludeCollection) { Restore-Prefix 'private/collections' '.private/collections' }
