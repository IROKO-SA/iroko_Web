Add-Type -AssemblyName System.Drawing

$imageDirectory = Join-Path $PSScriptRoot "../Images"
$treePath = Join-Path $imageDirectory "Arbre iroko.jpeg"
$logoPath = Join-Path $imageDirectory "logo1.png"

function Get-EncoderParameter {
  param([System.Drawing.Imaging.Encoder]$Encoder, [long]$Value)
  return [System.Drawing.Imaging.EncoderParameter]::new($Encoder, $Value)
}

function Draw-ImageCentered {
  param(
    [System.Drawing.Graphics]$Graphics,
    [System.Drawing.Image]$Source,
    [float]$X,
    [float]$Y,
    [float]$Width,
    [float]$Height,
    [switch]$Crop
  )

  if ($Crop) {
    $scale = [Math]::Max($Width / $Source.Width, $Height / $Source.Height)
    $drawWidth = $Source.Width * $scale
    $drawHeight = $Source.Height * $scale
    $destination = [System.Drawing.RectangleF]::new($X + ($Width - $drawWidth) / 2, $Y + ($Height - $drawHeight) / 2, $drawWidth, $drawHeight)
    $clip = [System.Drawing.RectangleF]::new($X, $Y, $Width, $Height)
    $Graphics.SetClip($clip)
    $Graphics.DrawImage($Source, $destination)
    $Graphics.ResetClip()
    return
  }

  $scale = [Math]::Min($Width / $Source.Width, $Height / $Source.Height)
  $drawWidth = $Source.Width * $scale
  $drawHeight = $Source.Height * $scale
  $destination = [System.Drawing.RectangleF]::new($X + ($Width - $drawWidth) / 2, $Y + ($Height - $drawHeight) / 2, $drawWidth, $drawHeight)
  $Graphics.DrawImage($Source, $destination)
}

function New-SquareTreeIcon {
  param([int]$Size, [string]$Destination)

  $tree = [System.Drawing.Bitmap]::new($treePath)
  $bitmap = [System.Drawing.Bitmap]::new($Size, $Size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
  try {
    $graphics.Clear([System.Drawing.Color]::White)
    $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    Draw-ImageCentered -Graphics $graphics -Source $tree -X 0 -Y 0 -Width $Size -Height $Size -Crop
    $bitmap.Save($Destination, [System.Drawing.Imaging.ImageFormat]::Png)
  }
  finally {
    $graphics.Dispose()
    $bitmap.Dispose()
    $tree.Dispose()
  }
}

$applePath = Join-Path $imageDirectory "apple-touch-icon.png"
New-SquareTreeIcon -Size 180 -Destination $applePath

$faviconPngPath = Join-Path $env:TEMP "iroko-favicon.png"
New-SquareTreeIcon -Size 64 -Destination $faviconPngPath
$pngBytes = [System.IO.File]::ReadAllBytes($faviconPngPath)
$iconBytes = [byte[]]::new(22 + $pngBytes.Length)
$iconBytes[2] = 1
$iconBytes[4] = 1
$iconBytes[6] = 64
$iconBytes[7] = 64
$iconBytes[10] = 1
$iconBytes[12] = 32
[BitConverter]::GetBytes([uint32]$pngBytes.Length).CopyTo($iconBytes, 14)
[BitConverter]::GetBytes([uint32]22).CopyTo($iconBytes, 18)
[Array]::Copy($pngBytes, 0, $iconBytes, 22, $pngBytes.Length)
[System.IO.File]::WriteAllBytes((Join-Path $imageDirectory "favicon.ico"), $iconBytes)
Remove-Item $faviconPngPath

$openGraph = [System.Drawing.Bitmap]::new(1200, 630, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
$graphics = [System.Drawing.Graphics]::FromImage($openGraph)
$tree = [System.Drawing.Bitmap]::new($treePath)
$logo = [System.Drawing.Bitmap]::new($logoPath)
try {
  $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $gradient = [System.Drawing.Drawing2D.LinearGradientBrush]::new([System.Drawing.Rectangle]::new(0, 0, 1200, 630), [System.Drawing.Color]::FromArgb(8, 27, 75), [System.Drawing.Color]::FromArgb(19, 51, 79), 0)
  $graphics.FillRectangle($gradient, 0, 0, 1200, 630)
  $gradient.Dispose()
  $circleBrush = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(45, 201, 162, 75))
  $graphics.FillEllipse($circleBrush, 790, 60, 490, 490)
  $circleBrush.Dispose()
  $graphics.FillRectangle([System.Drawing.SolidBrush]::new([System.Drawing.Color]::White), 660, 95, 490, 440)
  Draw-ImageCentered -Graphics $graphics -Source $tree -X 660 -Y 145 -Width 490 -Height 320 -Crop
  $graphics.FillRectangle([System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(255, 255, 255)), 88, 85, 335, 118)
  Draw-ImageCentered -Graphics $graphics -Source $logo -X 88 -Y 85 -Width 335 -Height 118
  $goldBrush = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(227, 199, 122))
  $whiteBrush = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::White)
  $headingFont = [System.Drawing.Font]::new("Segoe UI", 39, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
  $subheadingFont = [System.Drawing.Font]::new("Segoe UI", 20, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
  $goldPen = [System.Drawing.Pen]::new([System.Drawing.Color]::FromArgb(227, 199, 122), 2)
  $graphics.DrawLine($goldPen, 88, 249, 146, 249)
  $goldPen.Dispose()
  $headline = "Le num" + [char]233 + "rique au service"
  $subheading = "Vos id" + [char]233 + "es, vos besoins, notre priorit" + [char]233 + "."
  $graphics.DrawString($headline, $headingFont, $whiteBrush, 86, 275)
  $graphics.DrawString("de vos ambitions.", $headingFont, $whiteBrush, 86, 327)
  $graphics.DrawString($subheading, $subheadingFont, $goldBrush, 90, 405)
  $openGraph.Save((Join-Path $imageDirectory "og-iroko.jpg"), [System.Drawing.Imaging.ImageFormat]::Jpeg)
  $headingFont.Dispose()
  $subheadingFont.Dispose()
  $goldBrush.Dispose()
  $whiteBrush.Dispose()
}
finally {
  $graphics.Dispose()
  $tree.Dispose()
  $logo.Dispose()
  $openGraph.Dispose()
}

Write-Output "Generated apple-touch-icon.png, favicon.ico and og-iroko.jpg from the original brand assets."