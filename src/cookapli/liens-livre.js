/* Cookapli — barre de liens du Livre de recettes (Tout, Possibles, Presque prêtes, 30 min chrono, saison, équilibre,
   anti-gaspi, catégories), partagée par les pages qui ne sont pas dans le Livre lui-même : Friscan (Possibles,
   Presque prêtes, 30 min chrono) et Anti-gaspi. Même ordre et mêmes couleurs que les puces du Livre (12/12/2026).
   CookLiens.remplir(element, cle) : cle = 'pos' | 'pres' | 'chr' | 'gas' | '' (page en cours, mise en évidence). */
(function () {
  var base = (document.currentScript && document.currentScript.src || '').replace(/cookapli\/liens-livre\.js.*$/, '');
  var L = base + 'recettes/', F = base + 'friscan/', AG = base + 'cookapli/anti-gaspi.html';
  var css = '.lchips{display:flex;gap:8px;flex-wrap:nowrap;overflow-x:auto;padding:10px 0 2px}.lchips[hidden]{display:none}'
    + '.lchips .chip{flex:0 0 auto;border:1px solid rgba(255,255,255,.4);background:rgba(255,255,255,.12);color:#fff;padding:6px 14px;border-radius:99px;font-size:.9rem;text-decoration:none;white-space:nowrap;line-height:1.3}'
    + '.lchips .chip.cpos{background:#d9d0f5;border-color:#d9d0f5;color:#0b4f59;font-weight:700}'
    + '.lchips .chip.cpres{background:#ffe0b3;border-color:#ffe0b3;color:#0b4f59;font-weight:700}'
    + '.lchips .chip.cchr{background:#c9e1fb;border-color:#9cc6f2;color:#0b4f59;font-weight:700}'
    + '.lchips .chip.csai{background:#ffe3c2;border-color:#ffc98a;color:#000;font-weight:700}'
    + '.lchips .chip.cgas{background:#cdeccb;border-color:#9fd89a;color:#0b4f59;font-weight:700}'
    + '.lchips .chip[aria-current]{box-shadow:0 0 0 3px #fff inset;outline:2px solid #fff}'
    + '.lchips .chip:focus-visible{outline:3px solid #fff;outline-offset:2px}';
  /* en-tête commun des pages du Livre (classe livre-tete) : mêmes hauteurs partout -> pas de saut d'une page à l'autre
     (titre, sous-titre, recherche, puces, comme les pages Apéritif…Biscuits du Livre) */
  css += 'header.livre-tete{padding-left:16px!important;padding-right:16px!important;padding-bottom:10px!important}'
    + 'header.livre-tete h1{margin:0!important;color:#fff!important;font:700 1.9rem/34px Economica,"Arial Narrow",Arial,sans-serif!important}'
    + 'header.livre-tete .sub{display:block!important;margin:2px 0 10px!important;font-size:.85rem!important;line-height:18px!important;height:18px;font-weight:700;color:rgba(255,255,255,.88)!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + 'header.livre-tete input[type=search]{display:block;width:100%;height:46px;box-sizing:border-box;margin:0;padding:0 14px!important;font-size:1rem!important;border:1px solid #d3e6ea!important;border-radius:10px!important;background:#fff;color:#000}'
    + 'header.livre-tete .chips,header.livre-tete .lchips{display:flex;height:56px;box-sizing:border-box;padding:10px 0 0!important;margin:0!important;gap:8px;flex-wrap:nowrap!important;align-items:flex-start;overflow-x:auto;overflow-y:hidden}'
    + 'header.livre-tete .chips[hidden],header.livre-tete .lchips[hidden]{display:none}'
    + 'header.livre-tete .chip{flex:0 0 auto;font-size:.9rem!important;line-height:20px!important;padding:6px 14px!important;white-space:nowrap;box-sizing:border-box}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  function slug(s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  /* catégories du Livre gardées sur l'appareil (liste lue par livre.js), « Plat unique… » regroupés dans « Plat » comme dans le Livre */
  function categories() {
    var cats = [], o = null;
    try { o = JSON.parse(localStorage.getItem('friscan.mine') || 'null'); } catch (e) {}
    ((o && o.list) || []).forEach(function (m) { var c = String(m.cat || '').trim(); if (/^plat(-|$)/.test(slug(c))) c = 'Plat'; if (c && cats.indexOf(c) < 0) cats.push(c); });
    return cats;
  }
  function remplir(box, cur) {
    if (!box) return;
    var a = function (href, txt, cls, k) { return '<a class="chip' + (cls ? ' ' + cls : '') + '" href="' + esc(href) + '"' + (k && k === cur ? ' aria-current="page"' : '') + '>' + esc(txt) + '</a>'; };
    box.classList.add('lchips');
    box.innerHTML = a(L, 'Tout') + a(F + '#possibles', '✅ Recettes possibles', 'cpos', 'pos') + a(F + '#presque', '🤏 Presque prêtes', 'cpres', 'pres')
      + a(L + '#chrono', '⏱️ 30 min chrono', 'cchr', 'chr') + a(L + '#saison', '🍂 Recettes de saison', 'csai') + a(L + '#equilibre', '⚖️ Équilibre alimentaire', '', 'eq')
      + a(AG, '♻️ Anti gaspi', 'cgas', 'gas') + categories().map(function (c) { return a(L + '#categorie-' + slug(c), c, ''); }).join('');
    var on = box.querySelector('[aria-current]'); if (on && on.scrollIntoView) try { on.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) {}
  }
  window.CookLiens = { remplir: remplir };
})();
