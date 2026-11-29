param(
  [Parameter(Mandatory)]
  [ValidatePattern('^ls-(?:[1-9]|1[0-2])$')]
  [string]$Volume,
  [Parameter(Mandatory)]
  [string]$MappingPath,
  [string]$PreviewPath
)

$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot
$Masters = Join-Path $Root ".private/image-sources/scenes/$Volume"
$Reader = Join-Path $Root "media/scenes/$Volume"
$Sources = Get-Content -LiteralPath $MappingPath -Raw | ConvertFrom-Json
$Files = @($Sources.PSObject.Properties)
if (!$Files.Count) { throw 'El archivo debe asociar números de escena con archivos PNG.' }
foreach ($Entry in $Files) {
  if ($Entry.Name -notmatch '^[1-9][0-9]*(?:-[a-z]+)*$' -or
      $Entry.Value -isnot [string] -or [IO.Path]::GetExtension($Entry.Value) -ne '.png' -or
      !(Test-Path -LiteralPath $Entry.Value -PathType Leaf)) {
    throw "Revisa el archivo PNG de $($Entry.Name)."
  }
}

New-Item -ItemType Directory -Path $Masters, $Reader -Force | Out-Null
Add-Type -AssemblyName System.Drawing
$Jpeg = [Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object MimeType -eq 'image/jpeg'
$Quality = [Drawing.Imaging.EncoderParameters]::new(1)
$Quality.Param[0] = [Drawing.Imaging.EncoderParameter]::new([Drawing.Imaging.Encoder]::Quality, 85L)
$Sheet = if ($PreviewPath) { [Drawing.Bitmap]::new(1250, [int]([Math]::Ceiling($Files.Count / 5) * 200)) }
$Grid = if ($Sheet) { [Drawing.Graphics]::FromImage($Sheet) }
$Labels = if ($Sheet) { [Drawing.Font]::new('Arial', 11) }
try {
  if ($Grid) { $Grid.Clear([Drawing.Color]::FromArgb(25,25,25)) }
  for ($Index = 0; $Index -lt $Files.Count; $Index++) {
    $Entry = $Files[$Index]
    $Scene = $Entry.Name
    $SourcePath = (Resolve-Path -LiteralPath $Entry.Value).Path
    $Original = [Drawing.Image]::FromFile($SourcePath)
    try {
      $Portrait = $Scene.EndsWith('-portrait')
      if (($Portrait -and ($Original.Width -ne $Original.Height -or $Original.Width -lt 384)) -or
          (!$Portrait -and ($Original.Width -lt 1200 -or $Original.Height -lt 800 -or $Original.Width -lt $Original.Height * 1.35))) {
        throw "Las dimensiones de ${Scene} son $($Original.Width) por $($Original.Height)."
      }
      $Width = if ($Portrait) { 384 } else { $Original.Width }
      $Height = if ($Portrait) { 384 } else { $Original.Height }
      $Bitmap = [Drawing.Bitmap]::new($Width, $Height)
      try {
        $Draw = [Drawing.Graphics]::FromImage($Bitmap)
        try {
          $Draw.InterpolationMode = [Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
          $Draw.DrawImage($Original, 0, 0, $Width, $Height)
        } finally { $Draw.Dispose() }
        $Bitmap.Save((Join-Path $Reader "$Scene.jpg"), $Jpeg, $Quality)
        $MasterPath = Join-Path $Masters "$Scene.png"
        if ($SourcePath -ne $MasterPath) { Copy-Item -LiteralPath $SourcePath -Destination $MasterPath -Force }
        if ($Grid) {
          $X = ($Index % 5) * 250
          $Y = [int]([Math]::Floor($Index / 5) * 200)
          $Grid.DrawImage($Bitmap, $X, $Y, [int][Math]::Min(245, $Width * 162 / $Height), 162)
          $Grid.DrawString($Scene, $Labels, [Drawing.Brushes]::White, [single]$X, [single]($Y + 170))
        }
      } finally { $Bitmap.Dispose() }
    } finally { $Original.Dispose() }
  }
  if ($Sheet) { $Sheet.Save([IO.Path]::GetFullPath($PreviewPath), $Jpeg, $Quality) }
  Write-Output "$Volume tiene $($Files.Count) PNG originales y sus JPEG de lectura preparados."
} finally {
  if ($Labels) { $Labels.Dispose() }
  if ($Grid) { $Grid.Dispose() }
  if ($Sheet) { $Sheet.Dispose() }
  $Quality.Dispose()
}
