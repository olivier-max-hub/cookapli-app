// Poelita app : prépare www/ pour Capacitor à partir de src/ (même travail que assembler.ps1, mais sur Mac/Linux).
// Sert à la compilation iPhone en ligne (Codemagic, pas de Windows). Sur le PC, assembler.ps1 reste l'outil habituel.
// Lancer : node scripts/assembler.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(racine, 'src');
const www = path.join(racine, 'www');
const res = path.join(racine, 'natif', 'ressources');
const AUDIO_EN_LIGNE = 'https://olivier-max-hub.github.io/cookapli-app/src/recettes/audio/';
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';

const exclusDossiers = new Set(['.git', 'audio', 'node_modules', '.github']);
const exclus = n => n === 'generer-voix.html' || n.endsWith('.gs') || /^essai-fond-.*\.html$/.test(n) || n.endsWith('.md') || n === '.gitignore' || n === 'CNAME';
const lire = f => fs.readFileSync(f, 'utf8');
const ecrire = (f, t) => fs.writeFileSync(f, t, 'utf8');
const md = d => fs.mkdirSync(d, { recursive: true });
function* fichiers(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) yield* fichiers(p); else yield p; } }
const textes = () => [...fichiers(www)].filter(f => /\.(html|js)$/.test(f));

function copier(de, vers) {
  md(vers);
  for (const e of fs.readdirSync(de, { withFileTypes: true })) {
    const a = path.join(de, e.name), b = path.join(vers, e.name);
    if (e.isDirectory()) { if (!exclusDossiers.has(e.name)) copier(a, b); }
    else if (!exclus(e.name)) fs.copyFileSync(a, b);
  }
}
async function ressource(url, fichier, toujours = false) {
  if (fs.existsSync(fichier) && !toujours) return true;
  try {
    const r = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(60000) });
    if (!r.ok) throw new Error(r.status);
    fs.writeFileSync(fichier, Buffer.from(await r.arrayBuffer())); return true;
  } catch (e) { console.warn('Téléchargement impossible : ' + url); return fs.existsSync(fichier); }
}

fs.rmSync(www, { recursive: true, force: true }); md(www); md(res);
for (const d of ['cookapli', 'friscan', 'recettes']) copier(path.join(src, d), path.join(www, d));

// Adaptations de la copie : pas de service worker, voix des chefs en ligne, natif.js en tête de chaque page
for (const f of textes()) {
  let t = lire(f); const avant = t;
  t = t.replaceAll("'serviceWorker' in navigator", "false&&'serviceWorker' in navigator").replaceAll('"serviceWorker" in navigator', 'false&&"serviceWorker" in navigator');
  if (path.basename(f) === 'chef-video.js') t = t.replace('var AUDIO_DIR = (function () {', `var AUDIO_DIR = '${AUDIO_EN_LIGNE}' || (function () {`);
  if (f.endsWith('.html')) t = t.replace(/<head(\s[^>]*)?>/, m => m + '<script src="/natif.js"></script>');
  if (t !== avant) ecrire(f, t);
}
fs.copyFileSync(path.join(racine, 'natif', 'natif.js'), path.join(www, 'natif.js'));

// 1. Copie des recettes du jour (hors ligne)
const csvUrl = (lire(path.join(src, 'friscan', 'data.js')).match(/https:\/\/docs\.google\.com\/spreadsheets\/[^'"\s]+output=csv/) || [''])[0];
const fichesUrl = (lire(path.join(src, 'recettes', 'index.html')).match(/RECIPES_URL="([^"]+)"/) || [, ''])[1];
const inst = path.join(www, 'hors-ligne'); md(inst);
if (csvUrl && await ressource(csvUrl, path.join(res, 'recettes.csv'), true)) fs.copyFileSync(path.join(res, 'recettes.csv'), path.join(inst, 'recettes.csv'));
if (fichesUrl && await ressource(fichesUrl + '?all=1', path.join(res, 'fiches.json'), true)) fs.copyFileSync(path.join(res, 'fiches.json'), path.join(inst, 'fiches.json'));

// 2. Polices Google copiées dans l'appli (latin seulement)
const remplace = {};
const polRes = path.join(res, 'polices'), polWww = path.join(www, 'polices'); md(polRes); md(polWww);
const urlsPolices = [...new Set(textes().flatMap(f => lire(f).match(/https:\/\/fonts\.googleapis\.com\/css2\?[^"'\s)]+/g) || []))];
for (const u of urlsPolices) {
  const vrai = u.replaceAll('&amp;', '&');
  const nom = crypto.createHash('md5').update(vrai).digest('hex').slice(0, 10);
  const css = path.join(polRes, nom + '.css');
  if (!fs.existsSync(css)) {
    try {
      const t = await (await fetch(vrai, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(60000) })).text();
      const blocs = t.match(/\/\* (latin|latin-ext) \*\/\s*@font-face\s*\{[^}]*\}/g) || [];
      const sortie = [];
      for (const b of blocs) {
        const f = (b.match(/url\((https:\/\/[^)]+\.woff2)\)/) || [, ''])[1]; const local = f.split('/').pop();
        await ressource(f, path.join(polRes, local)); sortie.push(b.replace(f, '/polices/' + local));
      }
      ecrire(css, sortie.join('\n'));
    } catch (e) { console.warn('Police non téléchargée : ' + u); }
  }
  if (fs.existsSync(css)) remplace[u] = `/polices/${nom}.css`;
}
for (const f of fs.readdirSync(polRes)) fs.copyFileSync(path.join(polRes, f), path.join(polWww, f));

// 3. Lecteur de codes-barres (ZXing) et photos anti-gaspi
const zxUrl = 'https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js';
const libs = path.join(www, 'libs'); md(libs);
if (await ressource(zxUrl, path.join(res, 'zxing.min.js'))) { fs.copyFileSync(path.join(res, 'zxing.min.js'), path.join(libs, 'zxing.min.js')); remplace[zxUrl] = '/libs/zxing.min.js'; }
const ag = path.join(www, 'cookapli', 'anti-gaspi.html');
if (fs.existsSync(ag)) {
  const photosRes = path.join(res, 'photos'), photosWww = path.join(www, 'photos'); md(photosRes); md(photosWww);
  const t = lire(ag); const bloc = (t.match(/const PHOTOS = \{([^}]*)\}/) || [, ''])[1]; let toutes = true;
  for (const m of bloc.matchAll(/"([\w-]+)":\s*"([\w-]+)"/g)) {
    const f = path.join(photosRes, m[1] + '.jpg');
    if (await ressource(`https://lh3.googleusercontent.com/d/${m[2]}=w800`, f)) fs.copyFileSync(f, path.join(photosWww, m[1] + '.jpg')); else toutes = false;
  }
  if (toutes) ecrire(ag, t.replace('"https://lh3.googleusercontent.com/d/"+PHOTOS[id]+"=w1200"', '"/photos/"+id+".jpg"'));
}

// 4. Adresses en ligne remplacées par les copies locales
for (const f of textes()) {
  let t = lire(f); const avant = t;
  for (const [k, v] of Object.entries(remplace)) t = t.replaceAll(k, v);
  if (t !== avant) ecrire(f, t);
}

// Page d'entrée : ouvre l'accueil Poelita. Sur iPhone, l'appli démarre directement sur cookapli/index.html
// (server.appStartPath ajouté par codemagic.yaml) ; cette page ne sert que de secours, avec un bouton visible.
ecrire(path.join(www, 'index.html'), `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Poelita</title>
<style>html,body{margin:0;height:100%;background:#0f6b78;color:#fff;font:700 1.1rem system-ui,sans-serif}
body{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px}
a{color:#0f6b78;background:#fff;padding:14px 26px;border-radius:26px;text-decoration:none}</style></head>
<body><p>Poelita</p><a href="cookapli/index.html">Ouvrir Poelita</a>
<script>setTimeout(function(){location.href="cookapli/index.html"},50)</script></body></html>
`);

const tous = [...fichiers(www)];
console.log(`www prêt : ${tous.length} fichiers, ${(tous.reduce((s, f) => s + fs.statSync(f).size, 0) / 1048576).toFixed(0)} Mo`);
