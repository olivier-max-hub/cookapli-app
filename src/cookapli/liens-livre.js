/* Poelita — barre de liens du Livre de recettes (Tout, Possibles, Presque prêtes, 30 min chrono, saison, équilibre,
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
    + '.lchips .chip.cfav{background:#ffd6dc;border-color:#f5a3b0;color:#0b4f59;font-weight:700}'
    + '.lchips .chip.cper{background:#d6f0e6;border-color:#8fd6bd;color:#0b4f59;font-weight:700}'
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
  /* 12/12/2026 : sur téléphone, pas de barre à faire défiler : les pages glissent (‹ points ›, glisser du doigt).
     13/12/2026 : même navigation sur ordinateur (choix A de l'utilisateur), flèches et points centrés sur 520 px */
  css += 'header.livre-tete .chips,header.livre-tete .lchips{display:none!important}'
    + 'header.livre-tete .lc-sw{display:block;height:46px;box-sizing:border-box;padding-top:10px;color:#fff}'
    + 'header.livre-tete .lchips[hidden]+.lc-sw{display:none}'
    + '.lc-sw{display:none}'
    + '@media (min-width:700px){body.view-recipe header.livre-tete .lc-sw,body.picking header.livre-tete .lc-sw{display:none}.lc-row{max-width:520px;margin:0 auto}.lc-arr:hover{background:rgba(255,255,255,.3)}}'
    + '.lc-arr:focus-visible{outline:3px solid #fff;outline-offset:2px}'
    + '.lc-row{display:flex;align-items:center;justify-content:space-between;gap:8px;height:36px}'
    + '.lc-arr{flex:none;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.18);color:#fff!important;text-decoration:none;font:900 1.3rem/1 Nunito,Arial,sans-serif}'
    + '.lc-dots{flex:1;display:flex;gap:5px;justify-content:center;align-items:center;height:7px}'
    + '.lc-dots i{width:7px;height:7px;border-radius:9px;background:rgba(255,255,255,.4);transition:width .2s}.lc-dots i.on{background:#fff;width:18px}';
  /* 12/12/2026 : passage d'une page à l'autre en fondu, l'en-tête reste immobile (View Transitions : Chrome / WebView Android récents, sinon rien ne change) */
  css += '@view-transition{navigation:auto}header.livre-tete{view-transition-name:livre-tete}'
    + '::view-transition-old(root),::view-transition-new(root){animation-duration:.16s}::view-transition-group(livre-tete){animation-duration:0s}';
  /* 12/12/2026 : page affichée dans le Livre (?embed=1) : sans son en-tête, sa barre du bas ni son pied de page ; les liens s'ouvrent dans le Livre */
  var EMB = /[?&]embed=1\b/.test(location.search) && window.parent !== window;
  if (EMB) document.documentElement.classList.add('lc-embed');
  css += 'html.lc-embed header,html.lc-embed #ckoBar,html.lc-embed #ckoSeg,html.lc-embed body>nav,html.lc-embed footer:not(#legal),html.lc-embed .chef,html.lc-embed .ckc-fab,html.lc-embed .ckc-toque{display:none!important}'
    + 'html.lc-embed body{padding-bottom:16px!important;background:transparent!important}html.lc-embed .wrap{max-width:1100px!important}';
  /* 22/12/2026 : titre de chaque catégorie dans les listes de recettes (Toutes les recettes, 30 min chrono, Possibles, Presque prêtes) */
  css += '.lgrp{display:flex!important;align-items:baseline;gap:8px;grid-column:1/-1;margin:26px 0 12px!important;padding:0 0 6px!important;border:0!important;border-bottom:2px solid #bfe3e8!important;border-radius:0!important;background:none!important;color:#0b4f59!important;font:900 1.25rem/1.2 Nunito,"Segoe UI",Arial,sans-serif!important}'
    + '.lgrp::before,.lgrp::after{display:none!important}.lgrp small{font-weight:700;font-size:.85rem;color:#3d5559}.picksort+.lgrp,.ckhead+.lgrp{margin-top:8px!important}';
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
  function catIcon(c) { var k = slug(c); return /apero|aperitif/.test(k) ? '🥂' : /entree/.test(k) ? '🥗' : /^plat/.test(k) ? '🍲' : /accompagn/.test(k) ? '🍟' : /salee/.test(k) ? '🧂' : /dessert/.test(k) ? '🍰' : /sucree/.test(k) ? '🍯' : /biscuit/.test(k) ? '🍪' : '🍽️'; }
  /* toutes les pages du Livre, dans l'ordre des liens : k = clé de la page en cours */
  function pages() {
    return [{ k: 'tout', h: L + '#tout', t: 'Tout', e: '📖' }, { k: 'pos', h: L + '#possibles', t: 'Recettes possibles', e: '✅', c: 'cpos' },
      { k: 'pres', h: L + '#presque', t: 'Presque prêtes', e: '🤏', c: 'cpres' }, { k: 'chr', h: L + '#chrono', t: '30 min chrono', e: '⏱️', c: 'cchr' },
      { k: 'fav', h: L + '#preferes', t: 'Mes préférés', e: '❤️', c: 'cfav' }, { k: 'per', h: L + '#mes-recettes', t: 'Mes recettes perso', e: '📓', c: 'cper' },
      { k: 'cla', h: L + '#classiques', t: 'Les classiques', e: '🥘' }] /* 21/12/2026 : recettes perso (mesrecettes.js) */ /* 20/12/2026 : Mes préférés (cœur des cartes, ../cookapli/favoris.js) */ /* 12/12/2026 : sans Équilibre alimentaire ni Anti gaspi (pages seules) ; 13/12/2026 : sans Recettes de saison (Calendrier des saisons, page seule) */
      .concat(categories().map(function (c) { return { k: 'cat:' + c, h: L + '#categorie-' + slug(c), t: c, e: catIcon(c) }; }));
  }
  var P = [], ICI = -1;
  /* barre « ‹ page › » + points (téléphone) */
  function glisser(sw, cur) {
    if (!sw) return;
    P = pages(); ICI = -1; for (var i = 0; i < P.length; i++) if (P[i].k === cur) ICI = i;
    var n = P.length, me = ICI >= 0 ? P[ICI] : { t: 'Livre de recettes', e: '📖' }, pv = P[ICI >= 0 ? (ICI - 1 + n) % n : n - 1], nx = P[ICI >= 0 ? (ICI + 1) % n : 0];
    sw.classList.add('lc-sw');
    /* 12/12/2026 : plus de nom de page entre les flèches (le titre est déjà sur la page) : ‹ points › */
    sw.innerHTML = '<div class="lc-row"><a class="lc-arr" href="' + esc(pv.h) + '" aria-label="Page précédente : ' + esc(pv.t) + '">‹</a><div class="lc-dots" role="img" aria-label="' + esc(me.t + ' (' + (ICI + 1) + ' sur ' + n + ')') + '">'
      + P.map(function (x, k) { return '<i' + (k === ICI ? ' class="on"' : '') + '></i>'; }).join('') + '</div><a class="lc-arr" href="' + esc(nx.h) + '" aria-label="Page suivante : ' + esc(nx.t) + '">›</a></div>';
  }
  function va(d) {
    if (!P.length) return; var n = P.length, k = ICI >= 0 ? (ICI + d + n) % n : (d > 0 ? 0 : n - 1);
    aller(P[k].h);
  }
  /* même document (pages du Livre en #…) : transition dans la page ; autre document : la transition entre pages s'en charge */
  function aller(h) {
    var u = new URL(h, location.href), meme = u.pathname === location.pathname && u.search === location.search;
    if (!meme || !document.startViewTransition) { location.href = h; return; }
    if (u.hash === location.hash) return;
    document.startViewTransition(function () { return new Promise(function (ok) { var f = function () { removeEventListener('hashchange', f); ok(); }; addEventListener('hashchange', f); location.hash = u.hash; setTimeout(f, 400); }); });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a || e.ctrlKey || e.metaKey || e.defaultPrevented) return;
    if (EMB) { /* dans le Livre : tout lien qui quitte la page part dans le Livre (fiche recette, Mes réserves…) */
      if (a.getAttribute('href').charAt(0) === '#' && /^#(possibles|presque|recettes|commentaire)?$/.test(a.getAttribute('href'))) return;
      if (a.target === '_blank') return;
      e.preventDefault(); try { window.parent.CookLiens.aller(a.href.replace(/([?&])embed=1&?/, '$1').replace(/[?&]#/, '#').replace(/\?$/, '')); } catch (x) { top.location.href = a.href; } return; }
    if (!a.matches('.lc-sw a.lc-arr, .lchips a.chip')) return; e.preventDefault(); aller(a.href); });
  /* glisser du doigt vers la gauche = page suivante, vers la droite = page précédente (téléphone, en-tête du Livre visible) */
  var x0 = null, y0 = 0, t0 = 0;
  function actif() { if (EMB) { try { return !!window.parent.CookLiens && matchMedia('(max-width:699px)').matches; } catch (e) { return false; } } var h = document.querySelector('header.livre-tete'), sw = document.querySelector('.lc-sw'); return !!(h && sw && sw.offsetParent && matchMedia('(max-width:699px)').matches); }
  function defile(el) { for (; el && el !== document.body; el = el.parentElement) { if (el.scrollWidth > el.clientWidth + 4 && /auto|scroll/.test(getComputedStyle(el).overflowX)) return true; if (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return true; } return false; }
  addEventListener('touchstart', function (e) { x0 = null; if (e.touches.length !== 1 || !actif() || defile(e.target) || document.querySelector('.voile.ouvert,[role=dialog]:not([hidden])')) return; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; t0 = Date.now(); }, { passive: true });
  addEventListener('touchend', function (e) { if (x0 == null) return; var t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0; x0 = null;
    if (Math.abs(dx) > 70 && Math.abs(dy) < Math.abs(dx) * 0.5 && Date.now() - t0 < 800) { if (EMB) { try { window.parent.CookLiens.va(dx < 0 ? 1 : -1); } catch (x) {} } else va(dx < 0 ? 1 : -1); } }, { passive: true });
  function remplir(box, cur) {
    if (!box) return;
    var a = function (href, txt, cls, k) { return '<a class="chip' + (cls ? ' ' + cls : '') + '" href="' + esc(href) + '"' + (k && k === cur ? ' aria-current="page"' : '') + '>' + esc(txt) + '</a>'; };
    box.classList.add('lchips');
    box.innerHTML = pages().map(function (x) { return a(x.h, (x.k === 'tout' || x.k.indexOf('cat:') === 0 ? '' : x.e + ' ') + x.t, x.c || '', x.k); }).join('');
    var on = box.querySelector('[aria-current]'); if (on && on.scrollIntoView) try { on.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) {}
    var sw = box.nextElementSibling; if (!sw || !sw.classList.contains('lc-sw')) { sw = document.createElement('div'); sw.className = 'lc-sw'; box.parentNode.insertBefore(sw, box.nextSibling); }
    glisser(sw, cur);
  }
  /* 22/12/2026 : ordre d'un repas (apéritif, entrée, plat, accompagnement, dessert, biscuits, puis les préparations de base), défini ici seulement */
  function rang(c) { c = slug(c || ''); return /aper[oi]/.test(c) ? 0 : /entree/.test(c) ? 1 : /plat/.test(c) ? 2 : /accompagn/.test(c) ? 3 : /dessert/.test(c) ? 4 : /biscuit/.test(c) ? 5 : /salee/.test(c) ? 6 : /sucree/.test(c) ? 7 : 8; }
  /* liste rangée par catégorie : [{ t: catégorie, l: recettes }] ; l'ordre reçu (saison, « Je débute », budget…) est gardé dans chaque catégorie */
  function groupes(liste, cat) {
    var g = {}, out = [];
    liste.forEach(function (x) { var c = String(cat(x) || '').trim(); c = /^plat(-|$)/.test(slug(c)) ? 'Plat' : c || 'Autres recettes';
      if (!g[c]) out.push(g[c] = { t: c, l: [] }); g[c].l.push(x); });
    return out.sort(function (a, b) { return rang(a.t) - rang(b.t); });
  }
  function titre(g) { return '<h2 class="lgrp">' + catIcon(g.t) + ' ' + esc(g.t) + ' <small>' + g.l.length + (g.l.length > 1 ? ' recettes' : ' recette') + '</small></h2>'; }
  window.CookLiens = { groupes: groupes, titre: titre, remplir: remplir, glisser: glisser, va: va, aller: aller };
})();
