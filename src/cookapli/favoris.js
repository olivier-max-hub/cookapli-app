/* Cookapli — « Mes préférés » (20/12/2026) : cœur sur les cartes et les fiches des recettes du Livre,
   liste gardée sur l'appareil (localStorage cookapli.recettesFavorites = slugs du Livre, la dernière ajoutée en premier).
   21/12/2026 : clé séparée ; cookapli.favoris reste aux PRODUITS préférés (réserves + courses), les deux listes se mélangeaient.
   Définition unique, chargée par toutes les pages qui montrent des recettes :
   CookFavoris.html(slug, nom) -> cœur en texte HTML (cartes dessinées en innerHTML)
   CookFavoris.el(slug, nom)   -> cœur en élément (cartes dessinées avec createElement)
   CookFavoris.liste() / a(slug) / basculer(slug, nom) ; évènement « cookapli-favoris » sur window à chaque changement.
   Le cœur se pose en haut à droite de la carte (classe ckfav) ; un appui ne l'ouvre pas, il ajoute ou retire la recette. */
(function () {
  if (window.CookFavoris) return;
  var K = 'cookapli.recettesFavorites', P = 'cookapli.favoris';
  /* 21/12/2026 : les recettes mises en préférés le 20/12 étaient rangées avec les produits préférés (P) : on les déplace ici, les produits restent dans P */
  try {
    var m = JSON.parse(localStorage.getItem(P) || '[]');
    if (Array.isArray(m) && m.some(function (x) { return typeof x === 'string'; })) {
      var r = []; try { r = JSON.parse(localStorage.getItem(K) || '[]'); } catch (e) {} if (!Array.isArray(r)) r = [];
      m.forEach(function (x) { if (typeof x === 'string' && x && r.indexOf(x) < 0) r.push(x); });
      localStorage.setItem(K, JSON.stringify(r));
      localStorage.setItem(P, JSON.stringify(m.filter(function (x) { return x && typeof x === 'object' && x.k; })));
    }
  } catch (e) {}
  function lire() { try { var a = JSON.parse(localStorage.getItem(K) || '[]'); return Array.isArray(a) ? a.filter(function (s) { return typeof s === 'string' && s; }) : []; } catch (e) { return []; } }
  function ecrire(l) { try { localStorage.setItem(K, JSON.stringify(l)); } catch (e) {} }
  function a(s) { return !!s && lire().indexOf(s) >= 0; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var SVG = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M12 20.6s-7.6-4.6-9.3-9.4C1.6 8 3.6 4.6 7 4.6c2 0 3.6 1.1 5 2.9 1.4-1.8 3-2.9 5-2.9 3.4 0 5.4 3.4 4.3 6.6-1.7 4.8-9.3 9.4-9.3 9.4z"/></svg>';
  function libelle(on, nom) { return (on ? 'Retirer de Mes préférés' : 'Ajouter à Mes préférés') + (nom ? ' : ' + nom : ''); }
  function html(s, nom) {
    if (!s) return ''; var on = a(s);
    return '<span class="ckfav" role="button" tabindex="0" data-fav="' + esc(s) + '"' + (nom ? ' data-fav-nom="' + esc(nom) + '"' : '') + ' aria-pressed="' + on + '" aria-label="' + esc(libelle(on, nom)) + '" title="' + (on ? 'Dans Mes préférés' : 'Ajouter à Mes préférés') + '">' + SVG + '</span>';
  }
  function el(s, nom) { var d = document.createElement('div'); d.innerHTML = html(s, nom); return d.firstChild || document.createTextNode(''); }
  /* met à jour tous les cœurs de la page pour cette recette */
  function maj(s) {
    var on = a(s);
    Array.prototype.forEach.call(document.querySelectorAll('.ckfav'), function (b) {
      if (s && b.getAttribute('data-fav') !== s) return;
      var o = a(b.getAttribute('data-fav')); b.setAttribute('aria-pressed', String(o));
      b.setAttribute('aria-label', libelle(o, b.getAttribute('data-fav-nom') || '')); b.title = o ? 'Dans Mes préférés' : 'Ajouter à Mes préférés';
    });
    return on;
  }
  var tt = null;
  function toast(m) {
    var t = document.getElementById('ckfavToast');
    if (!t) { t = document.createElement('div'); t.id = 'ckfavToast'; t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite'); document.body.appendChild(t); }
    t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { t.classList.remove('on'); }, 2200);
  }
  function basculer(s, nom) {
    if (!s) return false; var l = lire(), i = l.indexOf(s);
    if (i >= 0) l.splice(i, 1); else l.unshift(s);
    ecrire(l); var on = maj(s);
    toast(on ? '❤️ Ajoutée à Mes préférés' : 'Retirée de Mes préférés');
    try { window.dispatchEvent(new CustomEvent('cookapli-favoris', { detail: { slug: s, on: on } })); } catch (e) {}
    return on;
  }
  /* recette perso supprimée : retirée sans message (mesrecettes.js, 21/12/2026) */
  function retirer(s) { var l = lire(), i = l.indexOf(s); if (i >= 0) { l.splice(i, 1); ecrire(l); } }
  /* appui sur un cœur : capturé avant la carte (lien ou bouton), qui ne s'ouvre donc pas */
  function appui(e) {
    var b = e.target && e.target.closest && e.target.closest('.ckfav'); if (!b) return;
    if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    if (e.type === 'click' || e.type === 'keydown') basculer(b.getAttribute('data-fav'), b.getAttribute('data-fav-nom') || '');
  }
  document.addEventListener('click', appui, true);
  document.addEventListener('keydown', appui, true);
  /* autre page ouverte (cadre du Livre, autre onglet) : les cœurs suivent */
  addEventListener('storage', function (e) { if (e.key === K) { maj(''); try { window.dispatchEvent(new CustomEvent('cookapli-favoris', { detail: {} })); } catch (x) {} } });
  var css = ':where(.card,.ccard,.rc,.soir,.sais,.plat .ph,.fhero):has(>.ckfav){position:relative}'
    + '.ckfav{position:absolute;top:6px;right:6px;z-index:4;width:38px;height:38px;box-sizing:border-box;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.94);color:#8a9ba0;box-shadow:0 1px 6px rgba(0,0,0,.22);cursor:pointer;-webkit-tap-highlight-color:transparent}'
    + '.ckfav svg{fill:none;stroke:currentColor;stroke-width:2.2;stroke-linejoin:round;display:block}'
    + '.ckfav[aria-pressed=true]{color:#e0475f}.ckfav[aria-pressed=true] svg{fill:currentColor}'
    + '.ckfav:focus-visible{outline:3px solid #0f6b78;outline-offset:2px}'
    + '@media (hover:hover){.ckfav:hover{color:#e0475f}}'
    + '@media (prefers-reduced-motion:no-preference){.ckfav[aria-pressed=true] svg{animation:ckfavPop .25s ease-out}@keyframes ckfavPop{0%{transform:scale(.6)}70%{transform:scale(1.2)}100%{transform:scale(1)}}}'
    + '.ckfav.grand{width:46px;height:46px;top:calc(12px + env(safe-area-inset-top,0px));right:12px}.ckfav.grand svg{width:24px;height:24px}'
    + '.ckfav.petit{width:30px;height:30px;top:4px;right:4px}.ckfav.petit svg{width:16px;height:16px}'
    + '.ckfav.ligne{position:static;flex:none;width:34px;height:34px;margin-left:auto;align-self:center;box-shadow:0 1px 4px rgba(0,0,0,.18)}'
    + '#ckfavToast{position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom,0px));transform:translate(-50%,20px);opacity:0;pointer-events:none;z-index:9999;background:#0b4f59;color:#fff;font:700 .95rem/1.3 Nunito,Arial,sans-serif;padding:10px 16px;border-radius:99px;box-shadow:0 4px 14px rgba(0,0,0,.25);transition:opacity .2s,transform .2s;max-width:90vw;text-align:center}'
    + '#ckfavToast.on{opacity:1;transform:translate(-50%,0)}';
  var st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);
  window.CookFavoris = { liste: lire, a: a, basculer: basculer, retirer: retirer, html: html, el: el, maj: maj };
})();
