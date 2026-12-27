/* Poelita — « Ajouter au planificateur » depuis une fiche recette (09/12/2026).
   Utilisé par le Livre de recettes et Mes réserves. Écrit dans la même semaine que planning.html
   (localStorage « cookapli.planning » : P.j[jour 0-6][midi|soir][e|p|a|d] = {k, id, n}).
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
  function lire() { var P = null; try { P = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {} if (!P || !P.j) P = { v: 2, j: {} }; return P; }
  function ecrire(P) { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} }
  function actif() { return !window.CookFormules || !CookFormules.actif || CookFormules.actif('planif'); }

  var css = '.cpl-fond{position:fixed;inset:0;z-index:200;background:rgba(10,40,45,.45);display:flex;align-items:flex-end;justify-content:center;font-family:Nunito,"Segoe UI",Arial,sans-serif}' +
    '.cpl{background:#fff;width:100%;max-width:560px;max-height:88vh;overflow:auto;border-radius:22px 22px 0 0;padding:18px 16px calc(18px + env(safe-area-inset-bottom,0px));box-sizing:border-box}' +
    '.cpl h2{margin:0 0 2px;font-size:1.25rem;font-weight:900;color:#0b4f59}.cpl .sous{margin:0 0 12px;color:#3d5559;font-weight:700}' +
    '.cpl .jr{display:grid;grid-template-columns:5.6em minmax(0,1fr) minmax(0,1fr);gap:8px;align-items:stretch;margin:0 0 8px}.cpl .jr b{align-self:center;color:#1f2a24}' +
    '.cpl button.cr2{min-height:48px;border-radius:14px;border:2px solid #c9e2e6;background:#f4fafb;color:#0b4f59;font:800 .95rem/1.15 Nunito,"Segoe UI",Arial,sans-serif;cursor:pointer;padding:6px 8px;text-align:center}' +
    '.cpl button.cr2 small{display:block;font-weight:700;font-size:.75rem;color:#7a5b00;margin-top:2px;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow-wrap:anywhere}' +
    '.cpl .auj{color:#c2410c}.cpl .bas{display:flex;gap:10px;margin-top:12px}.cpl .bas a,.cpl .bas button{flex:1;min-height:48px;border-radius:24px;font:900 1rem Nunito,"Segoe UI",Arial,sans-serif;display:grid;place-items:center;text-decoration:none;cursor:pointer}' +
    '.cpl .bas .p{background:#0f6b78;color:#fff;border:0}.cpl .bas .s{background:#fff;color:#0f6b78;border:2px solid #0f6b78}.cpl .ok{font-size:1.1rem;font-weight:900;color:#1f6b3d;margin:8px 0}';

  function ouvrir(rec) {
    if (!document.getElementById('cplCss')) { var st = document.createElement('style'); st.id = 'cplCss'; st.textContent = css; document.head.appendChild(st); }
    var c = plat(rec.cat), P = lire(), auj = (new Date().getDay() + 6) % 7;
    var fond = document.createElement('div'); fond.className = 'cpl-fond';
    var h = '<div class="cpl" role="dialog" aria-modal="true" aria-label="Ajouter au planificateur"><h2>📅 Ajouter au planificateur</h2>' +
      '<p class="sous">' + esc(rec.n) + ' · comme ' + PLATS[c] + '. Choisis le jour et le repas :</p>';
    JOURS.forEach(function (j, d) {
      h += '<div class="jr"><b' + (d === auj ? ' class="auj"' : '') + '>' + j + '</b>';
      ['midi', 'soir'].forEach(function (m) {
        var v = P.j[d] && P.j[d][m] && P.j[d][m][c];
        h += '<button type="button" class="cr2" data-d="' + d + '" data-m="' + m + '">' + (m === 'midi' ? '☀️ Midi' : '🌙 Soir') +
          (v ? '<small>remplace ' + esc(v.n) + '</small>' : '') + '</button>';
      });
      h += '</div>';
    });
    h += '<div class="bas"><button type="button" class="s" data-x>Fermer</button></div></div>';
    fond.innerHTML = h; document.body.appendChild(fond);
    function fermer() { fond.remove(); }
    fond.addEventListener('click', function (e) {
      if (e.target === fond || e.target.closest('[data-x]')) { fermer(); return; }
      var b = e.target.closest('button.cr2'); if (!b) return;
      var d = +b.dataset.d, m = b.dataset.m, P2 = lire();
      if (!P2.j[d]) P2.j[d] = {}; if (!P2.j[d][m]) P2.j[d][m] = {};
      P2.j[d][m][c] = { k: rec.k, id: rec.id, n: rec.n }; ecrire(P2);
      fond.querySelector('.cpl').innerHTML = '<h2>📅 Planificateur</h2><p class="ok">✓ ' + esc(rec.n) + ' : ' + JOURS[d].toLowerCase() + ' ' + m + '</p>' +
        '<div class="bas"><button type="button" class="s" data-x>Fermer</button><a class="p" href="' + u('planning.html') + '">Voir ma semaine</a></div>';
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
  window.CookPlanif = { actif: actif, ouvrir: ouvrir, bouton: bouton, plat: plat };
})();
