/* Livre de recettes : une seule source de recettes pour toute l'appli (11/12/2026).
   Le Sheet « Liste de recettes » (CSV publié) + les fiches Google Docs (script « fiches », ?all=1) sont lus ici,
   chaque ligne d'ingrédient est reliée au référentiel ING de data.js, et la liste est gardée sur le téléphone
   (clé friscan.mine, la même que Mes réserves). À charger après data.js.
   Avant le 11/12/2026, 66 « recettes intégrées » étaient codées dans data.js avec leur propre page :
   elles sont devenues des fiches du Livre (RECETTES_ANCIENNES dans data.js garde le lien ancien id → fiche). */
(function () {
'use strict';
const norm = s => ' ' + String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
const lire = () => { try { const v = localStorage.getItem('friscan.mine'); const o = v ? JSON.parse(v) : null;
  /* 12/12/2026 : copie gardée avant le passage des photos en WebP -> chemins corrigés à la lecture */
  if (o && Array.isArray(o.list)) o.list.forEach(m => { if (m && m.img) m.img = String(m.img).replace(/^(images\/.+)\.(jpe?g|png)$/i, '$1.webp'); });
  return o; } catch (e) { return null; } };
const garder = v => { try { localStorage.setItem('friscan.mine', JSON.stringify(v)); } catch (e) {} };

/* ---------- reconnaissance d'un produit ou d'une ligne d'ingrédient -> ingrédient ---------- */
/* 12/12/2026 : mots-clés normalisés une seule fois et résultats mémorisés (avant : ~1 500 normalisations par ligne,
   plusieurs secondes sur téléphone pour trier par budget les 560 recettes à chaque page) */
let PATS = null; const MEMO = new Map();
function guessIng(name, tags) {
  const txt = norm(name);
  if (!PATS) { PATS = []; for (const [id, d] of Object.entries(ING)) for (const k of d.k) PATS.push([id, ' ' + norm(k).trim() + (k.endsWith(' ') ? ' ' : '')]); }
  let best = typeof devineIng === 'function' ? devineIng(name) : MEMO.get(txt);
  if (best === undefined) {
    best = null; let bi = 1e9, bl = 0;
    for (const [id, pat] of PATS) {
      const i = txt.indexOf(pat);
      if (i >= 0 && (i < bi || (i === bi && pat.length > bl))) { best = id; bi = i; bl = pat.length; }
    }
    MEMO.set(txt, best);
  }
  if (best) return best;
  const t = (tags || []).map(x => x.toLowerCase());
  for (const [id, d] of Object.entries(ING))
    if (d.t.some(x => t.includes(x))) return id;
  return null;
}
function dureeMin(v) {
  const n = norm(v).trim();
  if (!n || /^(sans cuisson|0( min| mn)?)$/.test(n)) return 0;
  let tot = 0, ok = false;
  String(v).split('+').forEach(p => {
    p = norm(p).replace(/(\d+) (?:a|ou) (\d+)/g, '$2');
    let m = p.match(/(\d+) h(?:eures?)?(?: (\d+))?/);
    if (m) { tot += m[1] * 60 + (+m[2] || 0); ok = true; return; }
    m = p.match(/(\d+)/); if (m) { tot += +m[1]; ok = true; }
  });
  return ok ? tot : null;
}
const imgCol = r => (r.slice(5).find(x => /\.(jpe?g|png|webp|gif)\s*$/i.test(x || '')) || '').trim().replace(/^(images\/.+)\.(jpe?g|png)$/i, '$1.webp'); /* 12/12/2026 : photos en WebP (le Sheet garde .jpg) */
const iaCol = r => { const x = r.slice(5).find(v => /^\s*(rl\s*\/\s*ia|ia)\s*$/i.test(v || '')); return x ? (/rl/i.test(x) ? 'rl' : 'ia') : ''; };
function csvRows(t) {
  const rows = []; let r = [], f = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ',') { r.push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; r.push(f); f = ''; rows.push(r); r = []; }
    else f += c;
  }
  if (f !== '' || r.length) { r.push(f); rows.push(r); }
  return rows;
}
const slugify = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/* une ligne d'ingrédient -> identifiant Friscan (ou null) */
const VERBES = /^(pelez|pelez|coupez|versez|ajoutez|faites|dans|baissez|epluchez|mettre|mettez|laver|lavez|couper|emincer|emincez|ajouter|verifier|portez|laissez|servez|bout|passer|remettre|blanchir|verser|melanger|melangez|prechauffer|prechauffez|faire|cuire|reserver)( |$)/;
const EAU = /^(\d+|cl|ml|l|g|gr|litre|litres|de|d|du|eau|froide|chaude|tiede|bouillante|un|une|peu|verre|verres|bol)$/;
function lineIng(t) {
  const n = norm(t).trim();
  if (!n || /inserez/.test(n)) return { skip: 1 };
  /* 07/12/2026 : titres de partie (« Pour la sauce : ») et ustensiles ne sont pas des ingrédients manquants */
  if (/:\s*$/.test(t) || /(^| )(ficelle|cure dents?|glacons?|colorant)( |$)/.test(n)) return { skip: 1 };
  const w = n.split(' ');
  if (w.length > 16 || VERBES.test(n)) return { skip: 1 };          /* phrase d'explication */
  if (/^moule (a|de|en) /.test(n) || /facultati|falcultati|optionnel|pour servir/.test(n) || /( |^)deco(ration)?( |$)/.test(n)) return { skip: 1 };
  /* bouquet garni et eau du robinet : jamais comptés comme ingrédients manquants (10/12/2026 : règle de l'eau commune, estEau dans data.js) */
  if (/bouquet garni/.test(n) || estEau(t)) return { skip: 1 };
  /* « 1 c. à café de cannelle » : la cuillère à café ne doit pas être prise pour du café */
  const id = guessIng(t.replace(/(cuill?[eè]res?|c\.)\s*(à|a|de)\s*(caf[eé]|th[eé]|c\b\.?)/gi, ' '), []);
  return id ? { id } : { unk: 1 };
}
/* lignes d'une fiche -> ingrédients du référentiel, ligne d'origine de chacun, nombre de lignes non reconnues */
function relier(lignes) {
  const ings = new Set(), iq = {}; let unk = 0;
  for (const l of lignes) { if (l.l && (/:\s*$/.test(l.t || '') || !/^\s*(?:\d|[½¼¾⅓⅔]|une?\s|environ\s)/i.test(l.t || ''))) continue; const r = lineIng(l.t || ''); if (r.id) { ings.add(r.id); if (!(r.id in iq)) iq[r.id] = l.t || ''; } else if (r.unk) unk++; }
  return { ings, iq, unk };
}
/* 26/12/2026 : option « Sans alcool » : version sans alcool appliquée à la lecture, jamais écrite dans la copie du Livre (sansalcool.js) */
function sansAlcool(L) {
  if (!window.CookSansAlcool || !CookSansAlcool.actif()) return L;
  return L.map(m => { const f = CookSansAlcool.fiche(m.slug, m.f); if (f === m.f) return m; const x = relier(f.ing); return Object.assign({}, m, { f, ings: [...x.ings], iq: x.iq, unk: x.unk }); });
}
/* à changer quand le référentiel change : les recettes du Livre sont alors relues */
const MINE_V = 63; /* 63 : fonds et fumets, « sans gluten » (30/12/2026) */ /* 62 : choucroute, baies de genièvre (28/12/2026) */ /* 61 : millet, tamari, « certifié sans gluten » (27/12/2026) */ /* 60 : alcool cité dans les étapes (26/12/2026) */ /* 59 : mouton reconnu avec l'agneau (26/12/2026) */ /* 58 : « tracer des raies » n'est pas du poisson (26/12/2026) */ /* 57 : gelée au madère = gélatine, pas alcool (26/12/2026) */ /* 56 : allergènes cités dans les étapes (24/12/2026) */ /* 55 : difficulté des 58 anciennes recettes (23/12/2026) */ /* 54 : yaourts (skyr, grec…) et abats/morceaux de volaille séparés (19/12/2026) */ /* 53 : échalote séparée de l'oignon (19/12/2026) */ /* 52 : temps, personnes et difficulté des fiches du formulaire d'ajout (13/12/2026) */ /* 51 : personnes des 58 anciennes recettes (12/12/2026) */ /* 50 : temps et personnes repris de la note « Temps total » (11/12/2026) */ /* 49 */ /* 49 : ligne de chaque ingrédient gardée (calories et budget de l'accueil, 11/12/2026) */ /* 48 : ingrédients écrits en gras dans le Doc comptés (09/12/2026) */ /* 47 : pâte sablée séparée de la brisée (07/12/2026) */ /* 46 : titres de partie ignorés, darnes de saumon (07/12/2026) */ /* 45 : vin rouge séparé de l'alcool (07/12/2026) */ /* 44 : châtaigne, coing, kaki, physalis, crosnes, salsifis (05/12/2026) */ /* 38 : préparation, cuisson, difficulté et lignes d’ingrédients gardées pour les pastilles */

/* lit le Livre (Sheet + fiches) ; garde la liste sur le téléphone ; prévient les pages (événement « cookapli-livre ») */
let enCours = null;
function charger(force) {
  const old = lire();
  if (!force && old && old.v === MINE_V && Date.now() - old.t < 6 * 3600e3) return Promise.resolve(old.list);
  if (enCours) return enCours;
  if (typeof MES_RECETTES === 'undefined' || !MES_RECETTES.csv) return Promise.reject(new Error('pas de Livre'));
  enCours = Promise.all([
    fetch(MES_RECETTES.csv + '&t=' + Date.now()).then(r => { if (!r.ok) throw 0; return r.text(); }),
    fetch(MES_RECETTES.fiches + '?all=1').then(r => { if (!r.ok) throw 0; return r.json(); })
  ]).then(([csvT, fj]) => {
    const fiches = (fj && fj.fiches) || {}; const out = []; if (typeof completerFiches === 'function') completerFiches(fiches); /* personnes des 58 anciennes recettes (calories.js, 12/12/2026) */ let cur = '';
    for (const row of csvRows(csvT).slice(5)) {
      const name = (row[2] || '').trim(); if (!name) continue;
      cur = (row[1] || '').trim() || cur;
      const slug = slugify(name), fi = fiches[slug];
      if (!fi || !fi.ing) continue;
      /* une ligne « titre » qui commence par une quantité est en fait un ingrédient (gras dans le Doc) — 09/12/2026 */
      const { ings, iq, unk } = relier(fi.ing);
      if (!ings.size) continue;
      const min = parseInt((fi.cuisson || '').replace(/h/, '*60+'), 10);
      /* fiche sans bloc de temps lu (fiches créées par Claude, 11/12/2026) : temps total et personnes repris de la note « Temps total : 25 minutes · 2 personnes » */
      let fm = fi.m || {};
      if (!fm.prep && !fm.pers) { const nt = (fi.notes || []).map(x => typeof x === 'string' ? x : x.t || '').join(' '), tt = nt.match(/temps total\s*:\s*(\d+)\s*min/i), pp = nt.match(/(\d+)\s*personne/i);
        if (tt) fm = { prep: tt[1] + ' min', cuisson: '0 min', pers: pp ? pp[1] : '', diff: '' };
        /* fiches du formulaire d'ajout (13/12/2026) : « Temps de préparation : 30 min. Temps de cuisson : 45 min. Pour 10 personnes. Difficulté : Moyen. » */
        else { const p = nt.match(/temps de pr[ée]paration\s*:\s*([^.]+)/i), c = nt.match(/temps de cuisson\s*:\s*([^.]+)/i), d = nt.match(/difficult[ée]\s*:\s*([^.]+)/i); if (p || pp) fm = { prep: p ? p[1].trim() : '', cuisson: c ? c[1].trim() : (fi.cuisson || '0 min'), pers: pp ? pp[1] : '', diff: d ? d[1].trim() : '' }; } }
      const tp = /^[\s\-–—]*$/.test(fm.prep || '') ? null : dureeMin(fm.prep), tc = dureeMin(fm.cuisson);
      out.push({ n: name, cat: cur, veg: /vegetarien|vegan/.test(slugify(cur + ' ' + (row[3] || '') + ' ' + name)), vegan: /(^|-)vegan(-|$)/.test(slugify((row[3] || '') + ' ' + name)), type: (row[3] || '').trim(), slug, img: imgCol(row), ia: iaCol(row), cuisson: fi.cuisson || '', min: isNaN(min) ? 0 : min, tot: tp == null || tc == null ? null : tp + tc, pers: (fm.pers || '').trim(), ings: [...ings], iq, unk, prep: fm.prep || '', cuis: fm.cuisson || '', diff: (fm.diff || '').trim(), f: { ing: fi.ing.map(x => ({ t: x.t, l: x.l })), m: { pers: fm.pers }, pers: fi.pers, r: fi.r, al: window.CookFiltres ? CookFiltres.allergenesEtapes(fi) : undefined } });
    }
    if (!out.length) throw new Error('Livre vide');
    const avant = old ? JSON.stringify(old.list) : '';
    garder({ list: out, t: Date.now(), v: MINE_V });
    if (avant !== JSON.stringify(out)) { try { dispatchEvent(new CustomEvent('cookapli-livre')); } catch (e) {} }
    return out;
  }).finally(() => { enCours = null; });
  return enCours;
}
/* fiches mises à jour par l'appli (copie gardée puis réseau) : le Livre est relu */
addEventListener('cookapli-fiches', () => { charger(true).catch(() => {}); });

/* 21/12/2026 : recettes perso (../cookapli/mesrecettes.js) ajoutées à la lecture, jamais écrites dans la copie du Livre */
function perso() {
  if (!window.CookPerso) return [];
  return CookPerso.liste().map(r => {
    const f = CookPerso.fiche(r), ings = new Set(), iq = {}; let unk = 0;
    for (const l of f.ing) { if (l.l) continue; const x = lineIng(l.t); if (x.id) { ings.add(x.id); if (!(x.id in iq)) iq[x.id] = l.t; } else if (x.unk) unk++; }
    const tp = f.m.prep ? dureeMin(f.m.prep) : null, tc = dureeMin(f.m.cuisson);
    return { n: r.n, cat: r.cat, veg: !!r.veg, vegan: r.veg === 'vegan', type: CookPerso.type(r), slug: r.slug, img: CookPerso.photo(r), ia: '', perso: 1, cuisson: f.cuisson, min: +r.cuis || 0,
      tot: tp == null ? null : tp + tc, pers: f.m.pers, ings: [...ings], iq, unk, prep: f.m.prep, cuis: f.m.cuisson, diff: f.m.diff, f: { ing: f.ing, m: { pers: f.m.pers } } };
  }).filter(m => m.ings.length);
}
/* adresse de la photo d'une recette du Livre (« images/… ») ou d'une recette perso (data:image/jpeg) */
function imgUrl(u) { return !u ? '' : /^data:/.test(u) ? u : '../recettes/' + encodeURI(u); }
function liste() { const o = lire(); return sansAlcool(o && Array.isArray(o.list) ? o.list : []).concat(perso()); }
/* une recette du Livre au format utilisé par l'accueil (ing = [[id, quantité]] ; la page recette est celle du Livre) */
const estPrep = m => /preparation/.test(norm(m.cat || ''));
function recette(m) {
  return { id: m.slug, n: m.n, e: '🍽️', cat: m.cat, min: m.tot, pers: parseInt(m.pers, 10) || 0, ok: 1, ia: m.ia ? 1 : 0, livre: 1,
    img: imgUrl(m.img), url: '../recettes/#' + m.slug, veg: m.veg, ing: (m.ings || []).map(i => [i, (m.iq || {})[i] || '']), unk: m.unk || 0, diff: m.diff || '', type: m.type || '', f: m.f }; /* 12/12/2026 : fiche jointe -> calories et budget calculés comme dans la fiche (CookCalc) */ /* iq : ligne de la fiche, pour les calories et le budget (11/12/2026) */ /* unk : ingrédients non reconnus, comptés comme manquants (11/12/2026) */
}
function recettes() { return liste().filter(m => !estPrep(m)).map(recette); }
/* une ancienne recette intégrée (id de data.js) ou une fiche (slug) -> adresse de la fiche du Livre */
function slugDe(id) { return (typeof RECETTES_ANCIENNES !== 'undefined' && RECETTES_ANCIENNES[id]) || id; }
function url(id) { return '../recettes/#' + slugDe(id); }

window.CookLivre = { charger: f => charger(f).then(l => sansAlcool(l).concat(perso())), imgUrl, perso, liste, recettes, recette, slugDe, url, guessIng, lineIng, dureeMin, csvRows, slugify, imgCol, iaCol, MINE_V };
})();
