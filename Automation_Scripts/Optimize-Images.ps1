param(
    [switch]$DryRun,
    [int]$MaxDimension = 1600,
    [int]$Quality = 85
)

if ($MyInvocation.MyCommand.Path) {
    $policy = Get-ExecutionPolicy
    if ($policy -ne 'Bypass' -and $policy -ne 'Unrestricted') {
        $bypassArgs = @('-ExecutionPolicy', 'Bypass', '-File', $MyInvocation.MyCommand.Path)
        if ($DryRun) { $bypassArgs += '-DryRun' }
        Start-Process powershell -ArgumentList $bypassArgs -NoNewWindow -Wait
        exit
    }
}

Add-Type -AssemblyName System.Drawing

$projectRoot = if ($PSScriptRoot) { Split-Path -Parent $PSScriptRoot } else { $PWD }
$assetsDir = Join-Path $projectRoot "assets"
$dataFile = Join-Path $projectRoot "data.js"
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)

$jpegCodec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' } | Select-Object -First 1
$encParams = New-Object System.Drawing.Imaging.EncoderParameters(1)
$encParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]$Quality)

$pngFiles = Get-ChildItem -Path $assetsDir -Recurse -File -Filter "*.png"
Write-Host "Found $($pngFiles.Count) PNG files under assets/." -ForegroundColor Cyan

$replacements = @{}
$savedBytes = 0L

foreach ($file in $pngFiles) {
    $relOld = $file.FullName.Substring($projectRoot.Length + 1).Replace('\', '/')
    $newFullName = [System.IO.Path]::ChangeExtension($file.FullName, ".jpg")
    $relNew = [System.IO.Path]::ChangeExtension($relOld, ".jpg")

    if ($DryRun) {
        Write-Host "  [DRY RUN] Would convert: $relOld -> $relNew" -ForegroundColor Yellow
        continue
    }

    $img = [System.Drawing.Image]::FromFile($file.FullName)
    $w = $img.Width
    $h = $img.Height
    if ($w -gt $MaxDimension -or $h -gt $MaxDimension) {
        if ($w -ge $h) {
            $newW = $MaxDimension
            $newH = [int][math]::Round($h * ($MaxDimension / $w))
        } else {
            $newH = $MaxDimension
            $newW = [int][math]::Round($w * ($MaxDimension / $h))
        }
    } else {
        $newW = $w
        $newH = $h
    }

    $bmp = New-Object System.Drawing.Bitmap($newW, $newH)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.Clear([System.Drawing.Color]::White)
    $g.DrawImage($img, 0, 0, $newW, $newH)
    $g.Dispose()
    $img.Dispose()

    $bmp.Save($newFullName, $jpegCodec, $encParams)
    $bmp.Dispose()

    $oldLen = $file.Length
    $newLen = (Get-Item $newFullName).Length
    $savedBytes += ($oldLen - $newLen)
    Remove-Item -Path $file.FullName -Force

    $replacements[$relOld] = $relNew
}

if (-not $DryRun -and $replacements.Count -gt 0 -and (Test-Path $dataFile)) {
    $dataText = [System.IO.File]::ReadAllText($dataFile, $utf8NoBom)
    foreach ($kv in $replacements.GetEnumerator()) {
        $dataText = $dataText.Replace($kv.Key, $kv.Value)
    }
    [System.IO.File]::WriteAllText($dataFile, $dataText, $utf8NoBom)
    Write-Host "Updated data.js with $($replacements.Count) converted paths." -ForegroundColor Green
}

$galleryScript = Join-Path $PSScriptRoot "Update-Gallery.ps1"
if (-not $DryRun -and (Test-Path $galleryScript)) {
    & $galleryScript
}

if (-not $DryRun) {
    Write-Host ("Done! Saved {0:N2} MB across {1} images." -f ($savedBytes / 1MB), $replacements.Count) -ForegroundColor Green
}
