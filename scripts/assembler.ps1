# Poelita app : prépare www/ pour Capacitor à partir du code de l'appli (src/cookapli, src/friscan, src/recettes).
# Depuis le 07/12/2026, src/ est la seule version de travail ; les anciens dépôts du site ne sont plus lus ni modifiés.
# Lancer : powershell -ExecutionPolicy Bypass -File scripts\assembler.ps1
$ErrorActionPreference = 'Stop'
$racine = Split-Path $PSScriptRoot -Parent
$src = Join-Path $racine 'src'
$www = Join-Path $racine 'www'
$utf8 = New-Object System.Text.UTF8Encoding $false
# Adresse en ligne des voix des chefs (365 Mo, src/recettes/audio) : trop lourdes pour l'APK,
# lues depuis la mise en ligne de ce dépôt (GitHub Pages de cookapli-app)
$AUDIO_EN_LIGNE = 'https://olivier-max-hub.github.io/cookapli-app/src/recettes/audio/'

if (Test-Path $www) { Remove-Item $www -Recurse -Force }
New-Item -ItemType Directory $www | Out-Null

# Fichiers jamais copiés : historique git, voix, outils de travail
$exclusDossiers = @('.git', 'audio', 'node_modules', '.github')
$exclusFichiers = @('generer-voix.html', '*.gs', 'essai-fond-*.html', '*.md', '.gitignore', 'CNAME')

foreach ($depot in 'cookapli', 'friscan', 'recettes') {
  $de = Join-Path $src $depot
  $vers = Join-Path $www $depot
  # robocopy : copie rapide en excluant dossiers et fichiers (codes de sortie < 8 = succès)
  $opts = @($de, $vers, '/E', '/NFL', '/NDL', '/NJH', '/NJS', '/NP', '/XD') + ($exclusDossiers | ForEach-Object { Join-Path $de $_ }) + @('/XF') + $exclusFichiers
  & robocopy @opts | Out-Null
  if ($LASTEXITCODE -ge 8) { throw "Copie de $depot impossible (robocopy $LASTEXITCODE)" }
}

# Adaptations de la copie
Get-ChildItem $www -Recurse -Include *.html, *.js | ForEach-Object {
  $t = [IO.File]::ReadAllText($_.FullName, $utf8); $avant = $t
  # 1. pas de service worker dans l'appli : c'est l'appli elle-même qui garde les fichiers
  $t = $t.Replace("'serviceWorker' in navigator", "false&&'serviceWorker' in navigator")
  $t = $t.Replace('"serviceWorker" in navigator', 'false&&"serviceWorker" in navigator')
  # 2. voix des chefs lues en ligne
  if ($_.Name -eq 'chef-video.js') {
    $t = $t.Replace('var AUDIO_DIR = (function () {', "var AUDIO_DIR = '$AUDIO_EN_LIGNE' || (function () {")
  }
  # 3. micro et voix natifs : natif.js chargé en premier dans chaque page
  if ($_.Extension -eq '.html') {
    # 07/12/2026 : seulement la balise <head> (avant, <header> la recevait aussi et natif.js était chargé deux fois)
    $t = ([regex]'<head(\s[^>]*)?>').Replace($t, { param($m) $m.Value + '<script src="/natif.js"></script>' }, 1)
  }
  if ($t -ne $avant) { [IO.File]::WriteAllText($_.FullName, $t, $utf8) }
}

Copy-Item (Join-Path $racine 'natif\natif.js') (Join-Path $www 'natif.js')

# ---------- Hors ligne (07/12/2026) : l'appli marche sans réseau, sauf les voix des chefs ----------
# Les fichiers téléchargés sont gardés dans natif\ressources (non publié) : sans réseau, la copie précédente sert.
$res = Join-Path $racine 'natif\ressources'
New-Item -ItemType Directory -Force $res | Out-Null
$UA = 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36'
function Get-Ressource($url, $fichier, [switch]$Toujours) {
  if ((Test-Path $fichier) -and -not $Toujours) { return $true }
  try { Invoke-WebRequest $url -UseBasicParsing -UserAgent $UA -OutFile "$fichier.tmp" -TimeoutSec 60; Move-Item "$fichier.tmp" $fichier -Force; return $true }
  catch { Remove-Item "$fichier.tmp" -ErrorAction SilentlyContinue; Write-Warning "Téléchargement impossible : $url"; return (Test-Path $fichier) }
}
$fichiersTexte = Get-ChildItem $www -Recurse -Include *.html, *.js

# 1. Copie des recettes (feuille + fiches) du jour de la construction, utilisée tant que le téléphone n'a rien chargé
$data = [IO.File]::ReadAllText((Join-Path $src 'friscan\data.js'), $utf8)
$csvUrl = [regex]::Match($data, 'https://docs\.google\.com/spreadsheets/[^''"\s]+output=csv').Value
$fichesUrl = [regex]::Match([IO.File]::ReadAllText((Join-Path $src 'recettes\index.html'), $utf8), 'RECIPES_URL="([^"]+)"').Groups[1].Value
$inst = Join-Path $www 'hors-ligne'; New-Item -ItemType Directory $inst | Out-Null
if (Get-Ressource $csvUrl (Join-Path $res 'recettes.csv') -Toujours) { Copy-Item (Join-Path $res 'recettes.csv') $inst }
if (Get-Ressource "$fichesUrl`?all=1" (Join-Path $res 'fiches.json') -Toujours) { Copy-Item (Join-Path $res 'fiches.json') $inst }

# 2. Polices Google (Nunito, Economica) copiées dans l'appli, alphabet latin seulement
$polRes = Join-Path $res 'polices'; New-Item -ItemType Directory -Force $polRes | Out-Null
$polWww = Join-Path $www 'polices'; New-Item -ItemType Directory $polWww | Out-Null
$urlsPolices = $fichiersTexte | ForEach-Object { [regex]::Matches([IO.File]::ReadAllText($_.FullName, $utf8), 'https://fonts\.googleapis\.com/css2\?[^"''\s)]+') | ForEach-Object { $_.Value } } | Sort-Object -Unique
$remplacePolices = @{}
foreach ($u in $urlsPolices) {
  $nom = ([BitConverter]::ToString([Security.Cryptography.MD5]::Create().ComputeHash($utf8.GetBytes($u.Replace('&amp;', '&')))) -replace '-', '').Substring(0, 10).ToLower()
  $css = Join-Path $polRes "$nom.css"
  if (-not (Test-Path $css)) {
    try {
      $t = (Invoke-WebRequest $u.Replace('&amp;', '&') -UseBasicParsing -UserAgent $UA -TimeoutSec 60).Content
      # garde les blocs « latin » et « latin-ext » ; chaque fichier woff2 est téléchargé à côté
      $blocs = [regex]::Matches($t, '/\* (latin|latin-ext) \*/\s*@font-face\s*\{[^}]*\}') | ForEach-Object { $_.Value }
      $sortie = foreach ($b in $blocs) {
        $f = [regex]::Match($b, 'url\((https://[^)]+\.woff2)\)').Groups[1].Value
        $local = ($f -split '/')[-1]
        [void](Get-Ressource $f (Join-Path $polRes $local))
        $b.Replace($f, "/polices/$local")
      }
      [IO.File]::WriteAllText($css, ($sortie -join "`n"), $utf8)
    } catch { Write-Warning "Police non téléchargée : $u" }
  }
  if (Test-Path $css) { $remplacePolices[$u] = "/polices/$nom.css" }
}
Copy-Item (Join-Path $polRes '*') $polWww

# 3. Lecteur de codes-barres (ZXing) et photos des fiches anti-gaspi copiés dans l'appli
$zxUrl = 'https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js'
$libs = Join-Path $www 'libs'; New-Item -ItemType Directory $libs | Out-Null
if (Get-Ressource $zxUrl (Join-Path $res 'zxing.min.js')) { Copy-Item (Join-Path $res 'zxing.min.js') $libs; $remplacePolices[$zxUrl] = '/libs/zxing.min.js' }
$ag = Join-Path $www 'cookapli\anti-gaspi.html'
if (Test-Path $ag) {
  $photosRes = Join-Path $res 'photos'; New-Item -ItemType Directory -Force $photosRes | Out-Null
  $photosWww = Join-Path $www 'photos'; New-Item -ItemType Directory $photosWww | Out-Null
  $t = [IO.File]::ReadAllText($ag, $utf8)
  $bloc = [regex]::Match($t, 'const PHOTOS = \{([^}]*)\}').Groups[1].Value
  $toutes = $true
  foreach ($m in [regex]::Matches($bloc, '"([\w-]+)":\s*"([\w-]+)"')) {
    $f = Join-Path $photosRes ($m.Groups[1].Value + '.jpg')
    if (Get-Ressource ('https://lh3.googleusercontent.com/d/' + $m.Groups[2].Value + '=w800') $f) { Copy-Item $f $photosWww } else { $toutes = $false }
  }
  if ($toutes) { [IO.File]::WriteAllText($ag, $t.Replace('"https://lh3.googleusercontent.com/d/"+PHOTOS[id]+"=w1200"', '"/photos/"+id+".jpg"'), $utf8) }
}

# 4. Adresses en ligne remplacées par les copies locales
if ($remplacePolices.Count) {
  foreach ($fi in Get-ChildItem $www -Recurse -Include *.html, *.js) {
    $t = [IO.File]::ReadAllText($fi.FullName, $utf8); $avant = $t
    foreach ($k in $remplacePolices.Keys) { $t = $t.Replace($k, $remplacePolices[$k]) }
    if ($t -ne $avant) { [IO.File]::WriteAllText($fi.FullName, $t, $utf8) }
  }
}

# Page d'entrée : ouvre l'accueil Poelita
[IO.File]::WriteAllText((Join-Path $www 'index.html'), @'
<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta http-equiv="refresh" content="0;url=cookapli/index.html"><title>Poelita</title>
<style>html,body{margin:0;height:100%;background:#0f6b78}</style></head>
<body><script>location.replace("cookapli/index.html")</script></body></html>
'@, $utf8)

$f = Get-ChildItem $www -Recurse -File
"www prêt : {0} fichiers, {1:N0} Mo" -f $f.Count, (($f | Measure-Object Length -Sum).Sum / 1MB)
