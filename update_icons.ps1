
param(
    [string]$SourceFile,
    [string]$ResDir
)

Add-Type -AssemblyName System.Drawing

function Resize-Image {
    param(
        [string]$InputFile,
        [string]$OutputFile,
        [int]$Width,
        [int]$Height,
        [double]$ScaleFactor = 1.0
    )

    $srcImage = [System.Drawing.Image]::FromFile($InputFile)
    $newImage = new-object System.Drawing.Bitmap $Width, $Height
    $graphics = [System.Drawing.Graphics]::FromImage($newImage)
    
    $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality

    $graphics.Clear([System.Drawing.Color]::Transparent)

    # Calculate scaled dimensions to preserve aspect ratio and fit within scale factor
    $ratioX = ($Width * $ScaleFactor) / $srcImage.Width
    $ratioY = ($Height * $ScaleFactor) / $srcImage.Height
    $ratio = [Math]::Min($ratioX, $ratioY)

    $newW = [int]($srcImage.Width * $ratio)
    $newH = [int]($srcImage.Height * $ratio)

    $posX = [int](($Width - $newW) / 2)
    $posY = [int](($Height - $newH) / 2)

    $graphics.DrawImage($srcImage, $posX, $posY, $newW, $newH)
    
    $newImage.Save($OutputFile, [System.Drawing.Imaging.ImageFormat]::Png)
    
    $graphics.Dispose()
    $newImage.Dispose()
    $srcImage.Dispose()
}

$legacyConfig = @{
    "mipmap-mdpi"    = 48
    "mipmap-hdpi"    = 72
    "mipmap-xhdpi"   = 96
    "mipmap-xxhdpi"  = 144
    "mipmap-xxxhdpi" = 192
}

$adaptiveConfig = @{
    "mipmap-mdpi"    = 108
    "mipmap-hdpi"    = 162
    "mipmap-xhdpi"   = 216
    "mipmap-xxhdpi"  = 324
    "mipmap-xxxhdpi" = 432
}

# Generate Legacy Icons (Slight padding for safety, 90%)
foreach ($folder in $legacyConfig.Keys) {
    $size = $legacyConfig[$folder]
    $targetDir = Join-Path $ResDir $folder
    
    if (Test-Path $targetDir) {
        Write-Host "Updating legacy icons in $folder ($size x $size)..."
        Resize-Image -InputFile $SourceFile -OutputFile (Join-Path $targetDir "ic_launcher.png") -Width $size -Height $size -ScaleFactor 0.9
        Resize-Image -InputFile $SourceFile -OutputFile (Join-Path $targetDir "ic_launcher_round.png") -Width $size -Height $size -ScaleFactor 0.9
    }
}

# Generate Adaptive Foreground Icons (Significant padding for safe zone, 65%)
foreach ($folder in $adaptiveConfig.Keys) {
    $size = $adaptiveConfig[$folder]
    $targetDir = Join-Path $ResDir $folder
    
    if (Test-Path $targetDir) {
        Write-Host "Updating adaptive foreground in $folder ($size x $size)..."
        Resize-Image -InputFile $SourceFile -OutputFile (Join-Path $targetDir "ic_launcher_foreground.png") -Width $size -Height $size -ScaleFactor 0.75
    }
}

Write-Host "Icons updated successfully!"
