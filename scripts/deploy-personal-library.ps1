param(
  [string]$Profile = 'personal',
  [string]$Region = 'us-east-1',
  [string]$Bucket = 'cronicas-del-kai-backup-d1c57d2dd18f',
  [string]$Origin = 'https://main.d2rtfznd29qvz9.amplifyapp.com',
  [string]$Stack = 'senderos-kai-personal-library'
)

$ErrorActionPreference = 'Stop'
$Directory = Join-Path (Split-Path -Parent $PSScriptRoot) '.private'
$null = New-Item -Path $Directory -ItemType Directory -Force
$KeyPath = Join-Path $Directory 'kai-access-key.txt'
if (!(Test-Path -LiteralPath $KeyPath)) {
  $bytes = [Security.Cryptography.RandomNumberGenerator]::GetBytes(32)
  $key = [Convert]::ToBase64String($bytes).TrimEnd('=').Replace('+', '-').Replace('/', '_')
  Set-Content -LiteralPath $KeyPath -Value $key -NoNewline
}
$Key = (Get-Content -Raw -LiteralPath $KeyPath).Trim()
if ($Key -cnotmatch '^[A-Za-z0-9_-]{43}$') { throw 'La clave privada local no es válida.' }
$Hash = [Convert]::ToHexString([Security.Cryptography.SHA256]::HashData([Text.Encoding]::UTF8.GetBytes($Key))).ToLowerInvariant()
$Template = Join-Path $PSScriptRoot 'personal-library.yml'
& aws cloudformation deploy --template-file $Template --stack-name $Stack --capabilities CAPABILITY_IAM --parameter-overrides "BookBucket=$Bucket" "AppOrigin=$Origin" "KeyHash=$Hash" --no-fail-on-empty-changeset --profile $Profile --region $Region --no-cli-pager
if ($LASTEXITCODE -ne 0) { throw 'No se pudo preparar el acceso personal.' }
$Endpoint = & aws cloudformation describe-stacks --stack-name $Stack --query "Stacks[0].Outputs[?OutputKey=='Endpoint'].OutputValue | [0]" --output text --profile $Profile --region $Region --no-cli-pager
if ($LASTEXITCODE -ne 0 -or $Endpoint -notmatch '^https://[^/]+/$') { throw 'El acceso personal no devolvió una dirección válida.' }
@{ endpoint = $Endpoint } | ConvertTo-Json | Set-Content -LiteralPath (Join-Path $Directory 'library-config.json')
$Activation = "$Origin/#acceso=$Key"
Set-Content -LiteralPath (Join-Path $Directory 'activar-kai.url') -Value "[InternetShortcut]`r`nURL=$Activation"
Write-Output 'Acceso personal configurado. Enlace privado guardado en .private/activar-kai.url.'
