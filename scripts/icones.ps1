# Cookapli app : dessine l'icône (assiette + couverts, comme cookapli/icon.svg) et l'écran de démarrage Android.
# Lancer : powershell -ExecutionPolicy Bypass -File scripts\icones.ps1
Add-Type -AssemblyName System.Drawing
$res = Join-Path (Split-Path $PSScriptRoot -Parent) 'android\app\src\main\res'
$teal = [Drawing.ColorTranslator]::FromHtml('#0f6b78')
$pale = [Drawing.ColorTranslator]::FromHtml('#d9f0f3')

function Rond-Rect($g, $brush, $x, $y, $w, $h, $r) {
  $p = New-Object Drawing.Drawing2D.GraphicsPath
  $d = 2 * $r
  $p.AddArc($x, $y, $d, $d, 180, 90); $p.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
  $p.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90); $p.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
  $p.CloseFigure(); $g.FillPath($brush, $p); $p.Dispose()
}

# Dessine l'assiette et les couverts (coordonnées de icon.svg, 512 unités) : échelle s, centre de l'assiette en (cx, cy)
function Assiette($g, $s, $cx, $cy) {
  $ox = $cx - 256 * $s; $oy = $cy - 268 * $s
  $blanc = [Drawing.Brushes]::White
  $g.FillEllipse($blanc, $ox + 106 * $s, $oy + 118 * $s, 300 * $s, 300 * $s)
  $b = New-Object Drawing.SolidBrush $pale; $g.FillEllipse($b, $ox + 154 * $s, $oy + 166 * $s, 204 * $s, 204 * $s); $b.Dispose()
  Rond-Rect $g $blanc ($ox + 58 * $s) ($oy + 130 * $s) (30 * $s) (280 * $s) (15 * $s)
  Rond-Rect $g $blanc ($ox + 424 * $s) ($oy + 130 * $s) (30 * $s) (280 * $s) (15 * $s)
  $pen = New-Object Drawing.Pen $teal, (20 * $s); $pen.StartCap = 'Round'; $pen.EndCap = 'Round'
  # sourire : arc de cercle passant par (206,238), (256,212), (306,238)
  $r = 61.8; $cyA = 212.5 + $r
  $g.DrawArc($pen, $ox + (256 - $r) * $s, $oy + ($cyA - $r) * $s, 2 * $r * $s, 2 * $r * $s, 215.75, 108.5)
  $pen.Dispose()
}

function Nouvelle($w, $h) {
  $bmp = New-Object Drawing.Bitmap $w, $h
  $g = [Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = 'AntiAlias'; $g.PixelOffsetMode = 'HighQuality'
  return $bmp, $g
}

$tailles = @{ mdpi = 1; hdpi = 1.5; xhdpi = 2; xxhdpi = 3; xxxhdpi = 4 }
foreach ($k in $tailles.Keys) {
  $f = $tailles[$k]; $dir = Join-Path $res "mipmap-$k"

  # avant-plan de l'icône adaptative (108 dp, motif dans la zone sûre centrale)
  $n = [int](108 * $f); $bmp, $g = Nouvelle $n $n
  Assiette $g (0.145 * $f) ($n / 2) ($n / 2)
  $bmp.Save("$dir\ic_launcher_foreground.png"); $g.Dispose(); $bmp.Dispose()

  # icône classique (anciens Android) : carré arrondi, puis version ronde
  $n = [int](48 * $f)
  foreach ($rond in $false, $true) {
    $bmp, $g = Nouvelle $n $n; $b = New-Object Drawing.SolidBrush $teal
    if ($rond) { $g.FillEllipse($b, 0, 0, $n, $n) } else { Rond-Rect $g $b 0 0 $n $n ($n * 0.22) }
    Assiette $g ($n / 512 * 0.86) ($n / 2) ($n / 2) ; $b.Dispose()
    $nom = if ($rond) { 'ic_launcher_round.png' } else { 'ic_launcher.png' }
    $bmp.Save("$dir\$nom"); $g.Dispose(); $bmp.Dispose()
  }
}

# couleur de fond de l'icône adaptative
[IO.File]::WriteAllText("$res\values\ic_launcher_background.xml", @'
<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">#0F6B78</color>
</resources>
'@)

# écrans de démarrage : fond Cookapli et assiette au centre, aux dimensions d'origine
Get-ChildItem $res -Recurse -Filter splash.png | ForEach-Object {
  $im = [Drawing.Image]::FromFile($_.FullName); $w = $im.Width; $h = $im.Height; $im.Dispose()
  $bmp, $g = Nouvelle $w $h; $g.Clear($teal)
  Assiette $g ([Math]::Min($w, $h) * 0.32 / 396) ($w / 2) ($h / 2)
  $bmp.Save($_.FullName); $g.Dispose(); $bmp.Dispose()
}
"Icônes et écrans de démarrage prêts"
