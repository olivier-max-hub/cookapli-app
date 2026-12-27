/* Poelita — « Ajouter au planificateur » depuis une fiche recette (09/12/2026).
   Utilisé par le Livre de recettes et Mes réserves. Écrit dans la même semaine que planning.html
   (localStorage « cookapli.planning » : P.j[jour 0-6][midi|soir][e|p|a|d] = {k, id, n} ; P.n : semaine prochaine).
   Le planificateur est une option Poelita+ : le bouton n'apparaît que si CookFormules.actif('planif'). */
(function () {
  var KEY = 'cookapli.planning';
  var JOURS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
  var PLATS = { e: 'entrée', p: 'plat', a: 'accompagnement', d: 'dessert' };
  var src = document.currentScript ? document.currentScript.src : location.href;
  function u(p) { return new URL(p, src).href; }
  function norm(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* même rangement que planning.html ; 24/12/2026 : apéritifs, biscuits et préparations n'ont pas de place dans la semaine (pas de bouton) */
  function plat(cat) { var c = norm(cat); if (/aperitif|biscuit|gouter|preparation/.test(c)) return ''; if (/entree/.test(c)) return 'e'; if (/dessert|sucre/.test(c)) return 'd'; if (/accompagn/.test(c)) return 'a'; return 'p'; }
  /* 27/12/2026 : deux semaines datées. P.j = semaine en cours, P.n = semaine prochaine, P.s = lundi de la semaine en cours (AAAA-MM-JJ),
     P.av = semaine passée (gardée pour pouvoir la reprendre). À lire et à écrire UNIQUEMENT par CookPlanif.lire() / ecrire() : le lundi, « semaine prochaine » devient la semaine en cours. */
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function lundi(w) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7 + 7 * (w || 0)); return d; }
  function pleine(j) { return Object.keys(j || {}).some(function (d) { return Object.keys(j[d] || {}).some(function (m) { return Object.keys(j[d][m] || {}).length; }); }); }
  function lire() {
    var P = null; try { P = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    if (!P || !P.j) P = { v: 2, j: {} };
    /* version 1 : un seul plat par repas → il devient le « plat » du repas */
    if (P.v !== 2) { Object.keys(P.j).forEach(function (d) { ['midi', 'soir'].forEach(function (m) { var o = P.j[d][m]; if (o && o.k) P.j[d][m] = { p: o }; }); }); P.v = 2; }
    if (!P.n) P.n = {};
    var s = iso(lundi(0));
    if (P.s === s) return P;
    if (!P.s) { if (pleine(P.j)) P.u = 1; } /* semaine enregistrée avant le 27/12/2026, sans date */
    else if (P.s < s) {
      var sem = Math.round((lundi(0) - new Date(P.s + 'T12:00:00')) / 6048e5);
      /* semaine sans date : peut-être prévue le week-end pour la suivante, elle est donc gardée une fois */
      if (P.u && sem === 1 && !pleine(P.n)) {} 
      else { var fin = sem === 1 ? P.j : P.n; if (pleine(fin)) P.av = fin; P.j = sem === 1 ? P.n : {}; P.n = {}; }
      delete P.u;
    }
    P.s = s; ecrire(P); return P;
  }
  function ecrire(P) { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} }
  function actif() { return !window.CookFormules || !CookFormules.actif || CookFormules.actif('planif'); }

  var css = '.cpl-fond{position:fixed;inset:0;z-index:200;background:rgba(10,40,45,.45);display:flex;align-items:flex-end;justify-content:center;font-family:Nunito,"Segoe UI",Arial,sans-serif}' +
    '.cpl{background:#fff;width:100%;max-width:560px;max-height:88vh;overflow:auto;border-radius:22px 22px 0 0;padding:18px 16px calc(18px + env(safe-area-inset-bottom,0px));box-sizing:border-box}' +
    '.cpl h2{margin:0 0 2px;font-size:1.25rem;font-weight:900;color:#0b4f59}.cpl .sous{margin:0 0 12px;color:#3d5559;font-weight:700}' +
    '.cpl .jr{display:grid;grid-template-columns:5.6em minmax(0,1fr) minmax(0,1fr);gap:8px;align-items:stretch;margin:0 0 8px}.cpl .jr b{align-self:center;color:#1f2a24}' +
    '.cpl button.cr2{min-height:48px;border-radius:14px;border:2px solid #c9e2e6;background:#f4fafb;color:#0b4f59;font:800 .95rem/1.15 Nunito,"Segoe UI",Arial,sans-serif;cursor:pointer;padding:6px 8px;text-align:center}' +
    '.cpl button.cr2 small{display:block;font-weight:700;font-size:.75rem;color:#7a5b00;margin-top:2px;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow-wrap:anywhere}' +
    '.cpl .sems{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;margin:0 0 12px}.cpl .sems button{min-height:48px;border:2px solid #0f6b78;border-radius:16px;background:#fff;color:#0f6b78;font:800 1rem/1.15 Nunito,"Segoe UI",Arial,sans-serif;cursor:pointer;padding:5px 6px}.cpl .sems small{display:block;font-size:.85rem;font-weight:700}.cpl .sems [aria-pressed="true"]{background:#0f6b78;color:#fff}' +
    '.cpl .auj{color:#c2410c}.cpl .bas{display:flex;gap:10px;margin-top:12px}.cpl .bas a,.cpl .bas button{flex:1;min-height:48px;border-radius:24px;font:900 1rem Nunito,"Segoe UI",Arial,sans-serif;display:grid;place-items:center;text-decoration:none;cursor:pointer}' +
    '.cpl .bas .p{background:#0f6b78;color:#fff;border:0}.cpl .bas .s{background:#fff;color:#0f6b78;border:2px solid #0f6b78}.cpl .ok{font-size:1.1rem;font-weight:900;color:#1f6b3d;margin:8px 0}';

  /* « 28 déc. au 3 janv. » */
  function dates(w) { var a = lundi(w), b = lundi(w), M = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']; b.setDate(b.getDate() + 6);
    return a.getDate() + (a.getMonth() === b.getMonth() ? '' : ' ' + M[a.getMonth()]) + ' au ' + b.getDate() + ' ' + M[b.getMonth()]; }
  function choixSemaine(w) { return '<div class="sems" role="group" aria-label="Quelle semaine ?">' + ['Cette semaine', 'Semaine prochaine'].map(function (n, i) { return '<button type="button" data-w="' + i + '" aria-pressed="' + (i === w) + '">' + n + '<small>' + dates(i) + '</small></button>'; }).join('') + '</div>'; }
  function ouvrir(rec) {
    if (!document.getElementById('cplCss')) { var st = document.createElement('style'); st.id = 'cplCss'; st.textContent = css; document.head.appendChild(st); }
    var c = plat(rec.cat), auj = (new Date().getDay() + 6) % 7, w = 0;
    var fond = document.createElement('div'); fond.className = 'cpl-fond';
    function contenu() {
    var P = lire(), J = w ? P.n : P.j;
    var h = '<div class="cpl" role="dialog" aria-modal="true" aria-label="Ajouter au planificateur"><h2>📅 Ajouter au planificateur</h2>' +
      '<p class="sous">' + esc(rec.n) + ' · comme ' + PLATS[c] + '. Choisis le jour et le repas :</p>' + choixSemaine(w);
    JOURS.forEach(function (j, d) {
      h += '<div class="jr"><b' + (!w && d === auj ? ' class="auj"' : '') + '>' + j + '</b>';
      ['midi', 'soir'].forEach(function (m) {
        var v = J[d] && J[d][m] && J[d][m][c];
        h += '<button type="button" class="cr2" data-d="' + d + '" data-m="' + m + '">' + (m === 'midi' ? '☀️ Midi' : '🌙 Soir') +
          (v ? '<small>remplace ' + esc(v.n) + '</small>' : '') + '</button>';
      });
      h += '</div>';
    });
    h += '<div class="bas"><button type="button" class="s" data-x>Fermer</button></div></div>';
    fond.innerHTML = h; }
    contenu(); document.body.appendChild(fond);
    function fermer() { fond.remove(); }
    fond.addEventListener('click', function (e) {
      if (e.target === fond || e.target.closest('[data-x]')) { fermer(); return; }
      var s = e.target.closest('[data-w]'); if (s) { w = +s.dataset.w; contenu(); fond.querySelector('[data-w="' + w + '"]').focus(); return; }
      var b = e.target.closest('button.cr2'); if (!b) return;
      var d = +b.dataset.d, m = b.dataset.m, P2 = lire(), J2 = w ? P2.n : P2.j;
      if (!J2[d]) J2[d] = {}; if (!J2[d][m]) J2[d][m] = {};
      J2[d][m][c] = { k: rec.k, id: rec.id, n: rec.n }; ecrire(P2);
      fond.querySelector('.cpl').innerHTML = '<h2>📅 Planificateur</h2><p class="ok">✓ ' + esc(rec.n) + ' : ' + JOURS[d].toLowerCase() + ' ' + m + (w ? ', semaine prochaine' : '') + '</p>' +
        '<div class="bas"><button type="button" class="s" data-x>Fermer</button><a class="p" href="' + u('planning.html') + (w ? '#prochaine' : '') + '">Voir ma semaine</a></div>';
      if (typeof window.track === 'function') try { track('planif-depuis-fiche', rec.n); } catch (x) {}
    });
  }
  /* bouton à placer dans la fiche : CookPlanif.bouton({k:'l'|'r', id, n, cat}) ; rien si l'option n'est pas active */
  function bouton(rec) {
    if (!actif() || !plat(rec.cat)) return null;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'fplan';
    b.innerHTML = '<span aria-hidden="true">📅</span><span>Ajouter au planificateur</span>' + (window.CookFormules ? CookFormules.badge('planif') : '');
    b.onclick = function () { ouvrir(rec); };
    return b;
  }
  window.CookPlanif = { lire: lire, ecrire: ecrire, lundi: lundi, dates: dates, choixSemaine: choixSemaine, pleine: pleine, actif: actif, ouvrir: ouvrir, bouton: bouton, plat: plat };
})();
