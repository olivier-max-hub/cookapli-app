/* Poelita : fabrique toutes les icônes et tous les écrans de démarrage (web, Android, iPhone) à partir de logo/*.svg.
   À relancer seulement si le logo change : node scripts/icones.cjs (demande Playwright avec Chromium). */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), lire = n => fs.readFileSync(path.join(R, 'logo', n + '.svg'), 'utf8');
const RES = 'android/app/src/main/res/', IOS = 'ios/App/App/Assets.xcassets/', T = '#0f6b78';
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  /* svg centré, de taille t, dans une image l × h ; fond : couleur ou transparent ; rond : découpe en cercle */
  async function image(fichier, svg, l, h, t, fond, rond) {
    await p.setViewportSize({ width: l, height: h });
    await p.setContent('<style>html,body{margin:0;background:transparent}main{width:' + l + 'px;height:' + h + 'px;display:grid;place-items:center;overflow:hidden;background:' + (fond || 'transparent') + (rond ? ';border-radius:50%' : '') + '}svg{display:block;width:' + t + 'px;height:' + t + 'px}</style><main>' + lire(svg) + '</main>');
    await p.screenshot({ path: path.join(R, fichier), omitBackground: !fond || !!rond });
  }
  for (const d of ['cookapli', 'friscan', 'recettes']) {
    const w = 'src/' + d + '/';
    fs.copyFileSync(path.join(R, 'logo/icon.svg'), path.join(R, w + 'icon.svg'));
    /* le manifeste du Livre utilise la même image en « any maskable » : carré plein avec marge */
    for (const t of [192, 512]) await image(w + 'icon-' + t + '.png', d === 'recettes' ? 'icon-maskable' : 'icon', t, t, t);
    if (d !== 'recettes') await image(w + 'icon-maskable.png', 'icon-maskable', 512, 512, 512, T);
  }
  await image('src/cookapli/apple-touch-icon.png', 'icone-carree', 180, 180, 180, T);
  const D = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
  for (const k in D) {
    const m = RES + 'mipmap-' + k + '/', n = 48 * D[k], g = 108 * D[k];
    await image(m + 'ic_launcher.png', 'icon', n, n, n);
    await image(m + 'ic_launcher_round.png', 'motif-blanc', n, n, Math.round(n * .7), T, true);
    await image(m + 'ic_launcher_foreground.png', 'motif-blanc', g, g, Math.round(g * .5));   /* zone sûre : cercle de 66/108 */
  }
  for (const d of fs.readdirSync(path.join(R, RES))) {
    const f = RES + d + '/splash.png'; if (!fs.existsSync(path.join(R, f))) continue;
    const o = fs.readFileSync(path.join(R, f)), l = o.readUInt32BE(16), h = o.readUInt32BE(20);
    await image(f, 'motif-blanc', l, h, Math.round(Math.min(l, h) * .4), T);
  }
  await image(IOS + 'AppIcon.appiconset/AppIcon-512@2x.png', 'icone-carree', 1024, 1024, 1024, T);
  await image(IOS + 'Splash.imageset/splash-2732x2732.png', 'motif-blanc', 2732, 2732, 620, T);
  for (const n of [1, 2]) fs.copyFileSync(path.join(R, IOS + 'Splash.imageset/splash-2732x2732.png'), path.join(R, IOS + 'Splash.imageset/splash-2732x2732-' + n + '.png'));
  await b.close();
})();
