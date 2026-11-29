param(
  [string]$Profile = 'personal',
  [string]$Region = 'us-east-1',
  [string]$AppName = 'senderos-del-kai',
  [string]$Branch = 'main',
  [string]$ArchivePath
)

$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot
$Dist = Join-Path $Root 'dist'
$TemporaryArchive = !$ArchivePath
$Archive = if ($TemporaryArchive) {
  Join-Path ([IO.Path]::GetTempPath()) ('senderos-kai-' + [guid]::NewGuid() + '.zip')
} else {
  (Resolve-Path -LiteralPath $ArchivePath).Path
}

function Invoke-Aws([string[]]$CliArgs) {
  $RawOutput = & aws @CliArgs --profile $Profile --region $Region --output json --no-cli-pager
  if ($LASTEXITCODE -ne 0) { throw "AWS rechazó la operación $($CliArgs[0..1] -join ' '). Código $LASTEXITCODE." }
  if ($RawOutput) { return ($RawOutput -join "`n" | ConvertFrom-Json) }
}

try {
  if ($TemporaryArchive) {
    & node (Join-Path $PSScriptRoot 'build.mjs')
    if ($LASTEXITCODE -ne 0) { throw 'Falló la compilación.' }
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    [IO.Compression.ZipFile]::CreateFromDirectory($Dist, $Archive, [IO.Compression.CompressionLevel]::Optimal, $false)
  }

  $AppList = Invoke-Aws @('amplify', 'list-apps')
  $MatchesByName = @($AppList.apps | Where-Object { $_.name -eq $AppName })
  if ($MatchesByName.Count -gt 1) { throw "Hay más de una app de Amplify con el nombre $AppName." }
  if ($MatchesByName.Count -eq 1) {
    $App = $MatchesByName[0]
    if ($App.repository) { throw 'La app de Amplify existente está conectada a un repositorio.' }
  } else {
    $App = (Invoke-Aws @('amplify', 'create-app', '--name', $AppName, '--platform', 'WEB', '--description', 'Lector instalable con datos locales')).app
  }
  $AppId = $App.appId
  $BranchList = Invoke-Aws @('amplify', 'list-branches', '--app-id', $AppId)
  if (-not @($BranchList.branches | Where-Object { $_.branchName -eq $Branch }).Count) {
    $null = Invoke-Aws @('amplify', 'create-branch', '--app-id', $AppId, '--branch-name', $Branch, '--stage', 'PRODUCTION', '--no-enable-auto-build')
  }

  $Deployment = Invoke-Aws @('amplify', 'create-deployment', '--app-id', $AppId, '--branch-name', $Branch)
  $null = Invoke-WebRequest -Uri $Deployment.zipUploadUrl -Method Put -InFile $Archive -ContentType 'application/zip'
  $JobId = $Deployment.jobId
  $null = Invoke-Aws @('amplify', 'start-deployment', '--app-id', $AppId, '--branch-name', $Branch, '--job-id', $JobId)
  $Deadline = [DateTimeOffset]::UtcNow.AddMinutes(6)
  do {
    Start-Sleep -Seconds 4
    $Job = (Invoke-Aws @('amplify', 'get-job', '--app-id', $AppId, '--branch-name', $Branch, '--job-id', $JobId)).job.summary
    if ($Job.status -in @('FAILED', 'CANCELLED')) { throw "El trabajo de Amplify terminó en $($Job.status)." }
  } while ($Job.status -ne 'SUCCEED' -and [DateTimeOffset]::UtcNow -lt $Deadline)
  if ($Job.status -ne 'SUCCEED') { throw "Amplify aún reporta $($Job.status) para el trabajo $JobId." }

  $Url = "https://$Branch.$($App.defaultDomain)/"
  [ordered]@{ url = $Url; appId = $AppId; branch = $Branch; jobId = $JobId; region = $Region } |
    ConvertTo-Json | Set-Content -LiteralPath (Join-Path $Root '.aws-deploy.json')
  Write-Output $Url
} finally {
  if ($TemporaryArchive -and (Test-Path -LiteralPath $Archive)) { Remove-Item -LiteralPath $Archive }
}
