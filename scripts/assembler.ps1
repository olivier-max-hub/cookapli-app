# Cookapli app : prépare www/ pour Capacitor à partir du code de l'appli (src/cookapli, src/friscan, src/recettes).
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
    $t = [regex]::Replace($t, '<head[^>]*>', { param($m) $m.Value + '<script src="/natif.js"></script>' }, 1)
  }
  if ($t -ne $avant) { [IO.File]::WriteAllText($_.FullName, $t, $utf8) }
}

Copy-Item (Join-Path $racine 'natif\natif.js') (Join-Path $www 'natif.js')

# Page d'entrée : ouvre l'accueil Cookapli
[IO.File]::WriteAllText((Join-Path $www 'index.html'), @'
<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="refresh" content="0;url=cookapli/index.html"><title>Cookapli</title>
<style>html,body{margin:0;height:100%;background:#0f6b78}</style></head>
<body><script>location.replace("cookapli/index.html")</script></body></html>
'@, $utf8)

$f = Get-ChildItem $www -Recurse -File
"www prêt : {0} fichiers, {1:N0} Mo" -f $f.Count, (($f | Measure-Object Length -Sum).Sum / 1MB)
