# Make the icons.
#
# The picture is drawn here rather than kept as a picture, so that it stays
# in step with the colours in src/index.css.
#
#   powershell -ExecutionPolicy Bypass -File tools/make-icons.ps1
Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$out = Join-Path (Split-Path -Parent $root) 'public\icons'
New-Item -ItemType Directory -Force -Path $out | Out-Null

$ink = [System.Drawing.Color]::FromArgb(255, 11, 13, 16)
$sole = [System.Drawing.Color]::FromArgb(255, 227, 167, 44)

function New-Icon([int]$size, [string]$name) {
  $bmp = New-Object System.Drawing.Bitmap($size, $size)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.Clear($ink)

  # The rounded square.
  $radius = $size * 0.22
  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $d = $radius * 2
  $path.AddArc(0, 0, $d, $d, 180, 90)
  $path.AddArc($size - $d, 0, $d, $d, 270, 90)
  $path.AddArc($size - $d, $size - $d, $d, $d, 0, 90)
  $path.AddArc(0, $size - $d, $d, $d, 90, 90)
  $path.CloseFigure()
  $g.FillPath((New-Object System.Drawing.SolidBrush($ink)), $path)

  $brush = New-Object System.Drawing.SolidBrush($sole)

  # The sole of a foot: the ball of the foot and the heel.
  $g.FillEllipse($brush, $size * 0.34, $size * 0.26, $size * 0.20, $size * 0.30)
  $g.FillEllipse($brush, $size * 0.30, $size * 0.52, $size * 0.17, $size * 0.22)

  # The toes.
  $g.FillEllipse($brush, $size * 0.50, $size * 0.22, $size * 0.10, $size * 0.11)
  $g.FillEllipse($brush, $size * 0.59, $size * 0.27, $size * 0.085, $size * 0.09)
  $g.FillEllipse($brush, $size * 0.66, $size * 0.33, $size * 0.07, $size * 0.075)

  $file = Join-Path $out $name
  $bmp.Save($file, [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose()
  $bmp.Dispose()
  Write-Output "wrote $file"
}

New-Icon 192 'icon-192.png'
New-Icon 512 'icon-512.png'
New-Icon 180 'apple-touch-icon.png'
