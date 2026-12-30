/* Poelita — la « coque » commune à toutes les pages (06/12/2026) : barre d'onglets en bas,
   police Nunito, fonds unis (sans papier peint). Onglets : Accueil · Recettes · Réserves · Scanner (téléphone seulement) · Semaine · Courses.
   21/12/2026 : Réserves et Scanner = deux onglets séparés (le gros bouton rond cachait « Réserves » et ouvrait parfois le scanner). */
/* Formules (feuille de route, 01/12/2026) : options payantes marquées d'une couronne argent (Poelita+) ou or (Premium),
   toujours avec le nom de la formule. Pour l'instant tout reste accessible : la couronne annonce seulement la future formule.
   CookFormules.badge('planif') → HTML de la pastille ; CookFormules.niveau(id) → 'plus' | 'premium' | ''. */
(function () {
  /* 13/12/2026 : Anti-gaspi gratuit ; Calendrier des saisons passe en Premium.
     Cascade : chaque nouvelle option sort d'abord en Premium, et fait alors descendre une option Premium en Poelita+
     (ex. nouvelle option Premium → Calendrier des saisons passe en Poelita+). Pour faire descendre une option : changer son niveau ici.
     Pas de rubrique « À venir » : un nouvel outil est annoncé par la newsletter, puis par un message dans l'appli à son activation. */
  var NIV = { planif: 'plus', equilibre: 'plus', batch: 'premium', calendrier: 'premium', celebrations: 'premium', voixrecettes: 'premium', partage: 'premium',
    photoprofil: 'plus', persoillimite: 'plus', partagerecette: 'plus' }; /* 21/12/2026 : photo de profil, recettes perso sans limite (5 en Gratuit), carte d'une recette à partager */
  var NOM = { plus: 'Poelita+', premium: 'Premium' };
  var COU = '<svg class="crs" width="14" height="12" viewBox="0 0 24 20" aria-hidden="true"><path d="M2 6l5 5 5-8 5 8 5-5-2 12H4z" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  function niveau(id) { return NOM[id] ? id : (NIV[id] || ''); }
  function badge(id) { var n = niveau(id); return n ? '<span class="cr cr-' + n + '" title="Option ' + NOM[n] + ' (pour l’instant accessible à tous)">' + COU + NOM[n] + '</span>' : ''; }
  if (!document.getElementById('crCss')) {
    var st = document.createElement('style'); st.id = 'crCss';
    st.textContent = '.cr{display:inline-flex;align-items:center;gap:4px;vertical-align:middle;white-space:nowrap;border-radius:99px;padding:2px 8px 2px 6px;font-size:.72rem;font-weight:900;line-height:1.3;letter-spacing:0;text-transform:none;font-family:Nunito,"Segoe UI",Arial,sans-serif}' +
      '.cr-plus{background:#eef1f4;color:#39444d;border:1px solid #c9d1d8}.cr-plus .crs{fill:#b7c0c8;stroke:#6f7b85}' +
      '.cr-premium{background:#fff4cc;color:#5c4300;border:1px solid #ecc94b}.cr-premium .crs{fill:#f2c230;stroke:#a87600}';
    (document.head || document.documentElement).appendChild(st);
  }
  /* option utilisable ? Pour l'instant tout est accessible (true). Au lancement des formules payantes,
     c'est ici seulement qu'on vérifiera l'abonnement (ex. planificateur → Poelita+). */
  /* formule de l'utilisateur : 'gratuit' | 'plus' | 'premium'. Premium donne tout, Poelita+ donne les options Poelita+.
     Pour l'instant (avant les abonnements) tout le monde est traité comme Premium : rien n'est grisé.
     Pour essayer l'affichage d'une autre formule : localStorage « cookapli.formule » = "gratuit" ou "plus". */
  var RANG = { gratuit: 0, plus: 1, premium: 2 };
  function formule() { var f = ''; try { f = JSON.parse(localStorage.getItem('cookapli.formule') || '""'); } catch (e) {} return RANG[f] != null ? f : 'premium'; }
  function actif(id) { var n = niveau(id); return !n || RANG[formule()] >= RANG[n]; }
  window.CookFormules = { niveau: niveau, badge: badge, actif: actif, formule: formule, NOM: NOM };
})();
(function () {
  var src = document.currentScript ? document.currentScript.src : location.href;
  function u(p) { return new URL(p, src).href; }
  /* 13/12/2026 : minuteur commun (pastille sur toutes les pages, continue hors de la recette) ; pas dans les pages en cadre du Livre (sinon il sonnerait deux fois) */
  var top1 = true; try { top1 = window.top === window; } catch (e) { top1 = false; }
  if (top1 && !window.CookMinuteur && !document.getElementById('ckMinutJs')) { var sm = document.createElement('script'); sm.id = 'ckMinutJs'; sm.src = u('minuteur.js?v=4'); (document.head || document.documentElement).appendChild(sm); }
  /* 23/12/2026 : rappels de péremption (notification la veille dans l'appli, fenêtre du jour partout) */
  if (top1 && !window.CookRappels && !document.getElementById('ckRappelJs')) { var sr = document.createElement('script'); sr.id = 'ckRappelJs'; sr.src = u('rappels.js?v=3'); (document.head || document.documentElement).appendChild(sr); }
  var path = location.pathname, hash = location.hash;
  var page = /\/recettes\/|\/ma-recette\.html/.test(path) ? 'recettes'
    : /\/friscan\//.test(path) ? 'reserves'
    : /\/(planning|batch)\.html/.test(path) ? 'semaine'
    : /\/courses\.html/.test(path) ? 'courses'
    : /\/cookapli\/(index\.html|presentation\.html)?$/.test(path) ? 'accueil'
    : 'autre';
  var nb = 0;
  try { var L = JSON.parse(localStorage.getItem('cookapli.courses') || '[]'); if (Array.isArray(L)) nb = L.filter(function (x) { return !x.done; }).length; } catch (e) {}
  var I = {
    accueil: '<path d="M4 11l8-7 8 7v9H4z"/>',
    recettes: '<path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3z"/><path d="M9 8h6M9 12h6"/>',
    reserves: '<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M6 10h12M9 6v2M9 13v3"/>',
    scan: '<path d="M4 7V5a1 1 0 011-1h2M17 4h2a1 1 0 011 1v2M20 17v2a1 1 0 01-1 1h-2M7 20H5a1 1 0 01-1-1v-2M8 9v6M11 9v6M14 9v6M17 9v6"/>',
    semaine: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4M16 3v4M4 10h16"/>',
    courses: '<path d="M3 4h2l2.4 11h10.2L20 7H6.2"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>'
  };
  function ic(k) { return '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + I[k] + '</svg>'; }
  /* 09/12/2026 : pas de scanner sur ordinateur (comme le micro) — seulement sur téléphone/tablette ou dans l'appli */
  var TACT = window.COOK_TACTILE = !!(window.Capacitor || (window.matchMedia && matchMedia('(pointer:coarse)').matches));
  /* onglet Scanner (téléphone/appli seulement) : depuis la liste de courses, le scan revient à la liste */
  var scanHref = page === 'courses' ? u('../friscan/?depuis=courses#scan') : u('../friscan/#scan');
  var police = 'Nunito,"Segoe UI",Arial,sans-serif';
  /* 23/12/2026 : bande bleu-vert derrière l'heure, le wifi et la batterie du téléphone (icônes claires : MainActivity.java, capacitor.config.json).
     Une seule définition pour toutes les pages : toujours au-dessus, même après défilement, sur une photo ou une fenêtre ouverte.
     Hauteur 0 sur ordinateur et dans un navigateur. Chaque page garde viewport-fit=cover, sinon Android ajoute une bande grise. */
  var bande = 'html:not(.lc-embed)::before{content:"";position:fixed;inset:0 0 auto;height:env(safe-area-inset-top,0px);background:#0f6b78;z-index:2147483000;pointer-events:none}';
  var css = bande + 'html.ckth{font-size:15px!important}body.cko,body.cko button,body.cko input,body.cko select,body.cko textarea,body.cko h1,body.cko h2,body.cko h3,body.cko h4{font-family:' + police + '!important}' +
    'body.cko{--deco:none!important}' +
    'body.cko{padding-bottom:calc(76px + env(safe-area-inset-bottom,0px))!important;--bar:66px!important}' +
    'body.cko nav[aria-label="Navigation"],body.cko .scanbar,body.cko #sharebar{display:none!important}' +
    'body.cko #toast,body.cko #moToast{bottom:calc(86px + env(safe-area-inset-bottom,0px))!important}' +
    /* plus de bouton « Commentaire » flottant : le lien « Laisser un commentaire » en bas de chaque page suffit */
    /* en-têtes au design de l'accueil : coins arrondis, plus de lien « ← Poelita » (l'onglet Accueil le remplace) */
    'body.cko header,body.cko .hdr{border-radius:0 0 24px 24px}body.cko .hdr{padding-top:16px!important;padding-bottom:16px!important}' +
    'body.cko a.home[href$="cookapli/"],body.cko a.back[href="./"],body.cko a.retour[href="./"]{display:none!important}' +
    'body.cko .ckc-fab,body.cko .chef-f,body.cko #toqueH,body.cko .ckc-toque,body.cko .ckc-tete{display:none!important}' +
    /* fiche recette : la barre « aux courses / mode cuisine » s'ajoute au-dessus des onglets */
    'body.cko.view-recipe,body.cko:has(#v-recette:not([hidden])),body.cko:has(#v-fav:not([hidden])){padding-bottom:calc(150px + env(safe-area-inset-bottom,0px))!important;background:#fff!important}' +
    'body.cko.view-recipe .ckc-fab,body.cko.view-recipe .chef-f,body.cko:has(#v-recette:not([hidden])) .ckc-fab,body.cko:has(#v-recette:not([hidden])) .chef-f,body.cko.view-recipe #toast,body.cko:has(#v-recette:not([hidden])) #toast{bottom:calc(156px + env(safe-area-inset-bottom,0px))!important}' +
    '#ckoBar{display:block!important;position:fixed;left:0;right:0;bottom:0;z-index:40;background:#fff;border-top:1px solid #d3e6ea;box-shadow:0 -2px 12px rgba(15,107,120,.08);padding:0 4px env(safe-area-inset-bottom,0px);font-family:Nunito,"Segoe UI",Arial,sans-serif}' +
    '#ckoBar .in{max-width:700px;margin:0 auto;height:66px;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));align-items:center}#ckoBar .in.n6{grid-template-columns:repeat(6,minmax(0,1fr))}' +
    '#ckoBar a{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:56px;text-decoration:none;color:#5d6f6b;font-size:.8rem;font-weight:700;-webkit-tap-highlight-color:transparent;white-space:nowrap}#ckoBar .n6 a{font-size:.74rem}' +
    '#ckoBar a[aria-current="page"]{color:#0f6b78;font-weight:900}' +
    '#ckoBar a[aria-current="page"] svg{stroke-width:2.4}' +
    /* Scanner : petit rond plein, à la hauteur des autres onglets (ne déborde plus sur « Réserves ») */
    '#ckoBar a.scan{gap:4px}' +
    '#ckoBar a.scan .rond{width:32px;height:28px;border-radius:14px;background:#0f6b78;color:#fff;display:grid;place-items:center}' +
    '#ckoBar a.scan .rond svg{width:20px;height:20px}#ckoBar a.scan[aria-current="page"] .rond{box-shadow:0 0 0 3px #bfe8ee}' +
    '#ckoBar .pas{position:absolute;top:4px;left:calc(50% + 6px);min-width:18px;height:18px;padding:0 4px;box-sizing:border-box;border-radius:9px;background:#c2410c;color:#fff;font-size:.68rem;font-weight:900;display:grid;place-items:center}' +
    /* 06/12/2026 : guidage vocal des chefs, juste sous « Préparation » dans toutes les fiches */
    '.fchef{display:flex;align-items:center;gap:12px;width:100%;margin:4px 0 10px;background:#e3f6f8;border:0;border-radius:16px;padding:12px 14px;text-align:left;cursor:pointer;font-family:Nunito,"Segoe UI",Arial,sans-serif;color:#1f2a24}' +
    '.fchef .fc-i{flex:none;width:44px;height:44px;border-radius:50%;background:#0f6b78;display:grid;place-items:center}.fchef .fc-t{flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.25}' +
    '.fchef b{font-size:1.05rem;font-weight:900;color:#0b4f59}.fchef small{font-size:.88rem;font-weight:700;color:#3d5559}' +
    /* 06/12/2026 : un seul lien retour, identique sur toutes les pages qui ramènent au Livre de recettes */
    '.ckback{display:inline-flex;align-items:center;gap:4px;min-height:44px;padding:0 16px 0 10px;border-radius:22px;background:#fff;border:2px solid #0f6b78;color:#0f6b78!important;font:900 1rem/1 Nunito,"Segoe UI",Arial,sans-serif!important;text-decoration:none!important;cursor:pointer;box-sizing:border-box}' +
    '.ckback svg{flex:none}.ckhead{margin:0 0 14px;display:flex;flex-direction:column;align-items:flex-start;gap:10px}' +
    '.cktitre{margin:0!important;font:900 1.45rem/1.15 Nunito,"Segoe UI",Arial,sans-serif!important;color:#0b4f59!important;border:0!important;padding:0!important;background:none!important}.cktitre::before,.cktitre::after{display:none!important}.cksous{margin:-6px 0 0!important;color:#3d5559;font-weight:700;font-size:.95rem}';
  /* lien retour commun : CookRetour("Livre de recettes", "../recettes/") */
  window.CookRetour = function (txt, href) { return '<a class="ckback" href="' + href + '"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>' + txt + '</a>'; };
  /* 14/12/2026 : en-tête commun des PAGES SEULES (Batch, Planificateur, Ton repas équilibré, Anti-gaspi, Calendrier des saisons) :
     même bandeau vert, même hauteur (88 px), titre + 1 ligne (couronne éventuelle). Les commandes (étapes, recherche) vont sous le bandeau. */
  css += 'body header.ps-tete{display:block!important;position:relative!important;top:auto!important;height:88px!important;box-sizing:border-box!important;margin:0!important;padding:12px 16px 14px!important;background:#0f6b78!important;color:#fff!important;border-radius:0 0 24px 24px!important;box-shadow:0 2px 10px rgba(0,0,0,.15)!important;overflow:hidden!important}'
    + 'body header.ps-tete>*{max-width:700px!important;margin:0 auto!important;padding:0!important}'
    + 'body header.ps-tete h1{margin:0!important;padding:0!important;color:#fff!important;font:900 26px/34px Nunito,"Segoe UI",Arial,sans-serif!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:left!important;display:flex!important;align-items:center;gap:10px}'
    + 'body header.ps-tete h1 .ps-t{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis}body header.ps-tete h1 .cr{flex:none;font-size:13px!important;line-height:1!important;font-weight:800!important;letter-spacing:0!important}'
    + 'body header.ps-tete .ps-sub{display:flex!important;align-items:center;gap:6px;height:24px!important;margin:4px 0 0!important;padding:0!important;color:rgba(255,255,255,.92)!important;font:700 14px/24px Nunito,"Segoe UI",Arial,sans-serif!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + 'body header.ps-tete a.back,body header.ps-tete a.home,body header.ps-tete .top{display:none!important}';
  /* couronne À DROITE du titre, sur la même ligne (choix 14/12) ; la ligne « accessible à tous » est temporaire */
  function ajusterTitre() {
    var h = document.querySelector('header.ps-tete h1'); if (!h || !h.firstChild) return;
    if (!h.querySelector('.ps-t')) { var s = document.createElement('span'); s.className = 'ps-t'; while (h.firstChild) s.appendChild(h.firstChild); h.appendChild(s); }
    var t = h.querySelector('.ps-t'); h.style.removeProperty('font-size');
    var r = document.createRange(); r.selectNodeContents(t); /* largeur réelle du texte, au centième de pixel (scrollWidth arrondit) */
    for (var f = 26; f > 20 && r.getBoundingClientRect().width > t.getBoundingClientRect().width + .01; f--) h.style.setProperty('font-size', (f - 1) + 'px', 'important');
  }
  window.CookTete = function (id) {
    var b = CookFormules.badge(id), h = document.querySelector('header.ps-tete h1');
    /* 22/12/2026 : sur téléphone, l'image de profil prend la place à droite : la couronne passe au début de la 2e ligne, le titre reste entier */
    if (b && window.matchMedia && matchMedia('(max-width:479px)').matches) { ajusterTitre(); return b + '<span>gratuit pour l’instant</span>'; }
    if (h && b && !h.querySelector('.cr')) { if (!h.querySelector('.ps-t')) h.innerHTML = '<span class="ps-t">' + h.innerHTML + '</span>'; h.insertAdjacentHTML('beforeend', b); }
    /* titre trop long pour tenir avec la couronne : on réduit un peu la taille (26 → 20 px au plus) plutôt que de le couper */
    ajusterTitre();
    return b ? '<span>accessible à tous pour l’instant</span>' : '';
  };
  /* 22/12/2026 : image de profil (avatar ou photo) en haut à droite du bandeau de TOUTES les pages ; la toucher ouvre Mon profil.
     Une seule définition ici : posée en absolu, elle ne change pas la hauteur du bandeau ; les titres lui laissent la place (56 px).
     Absente de la vitrine et tant que la carte « Bienvenue » (#bienv) est affichée (choix du 22/12/2026).
     Absente de la séance guidée du Batch (#e4) et du chef plein écran, pour ne pas quitter la recette par erreur.
     CookProfil.maj() : redessine l'image (Mon profil l'appelle quand on change d'avatar). */
  var SILH = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.5-6 8-6s7 2 8 6"/></svg>';
  css += '.ckmoi-in{position:relative!important}'
    + '.ckmoi{position:absolute;top:var(--moi-y,0px);right:0;z-index:2;width:46px;height:46px;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;border-radius:50%;border:2px solid rgba(255,255,255,.5);background:rgba(255,255,255,.12);color:#fff;font:400 22px/1 Nunito,"Segoe UI",Arial,sans-serif;text-decoration:none;-webkit-tap-highlight-color:transparent}'
    + '.ckmoi.av{background:#fff;border-color:#fff}.ckmoi img{width:100%!important;height:100%!important;margin:0!important;border-radius:50%;object-fit:cover;display:block}'
    + '.ckmoi:focus-visible{outline:3px solid #f2b84b;outline-offset:2px}'
    /* même hauteur à l'écran partout : marges hautes des bandeaux = 14 px (accueil, Livre, Réserves), 12 (pages seules), 16 (.hdr) */
    + 'header.ps-tete{--moi-y:2px}header.hdr{--moi-y:-2px}'
    + 'body header.ckav h1,body header.ckav .sub,body header.ckav .ps-sub{padding-right:56px!important}'
    + 'body:has(#e4:not([hidden])) .ckmoi,body:has(#bienv:not([hidden])) .ckmoi{display:none}';
  var moi = null;
  function lsv(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function dessinerMoi() {
    if (!moi) return; var a = lsv('cookapli.avatar'), p = a === 'photo' && CookFormules.actif('photoprofil') ? lsv('cookapli.photo') : '';
    moi.textContent = '';
    if (p) { var i = document.createElement('img'); i.src = p; i.alt = ''; moi.appendChild(i); }
    else if (a && a !== 'photo' && a.length <= 8) moi.textContent = a;
    else { moi.innerHTML = SILH; a = ''; }
    moi.classList.toggle('av', !!(p || a));
  }
  function poserMoi() {
    if (/\/presentation\.html$/.test(path)) return; /* pas sur la vitrine (choix d'Olivier, 22/12) */
    var h = document.querySelector('header'), w = h && (h.querySelector('.wrap') || h.firstElementChild); if (!w || moi) return;
    var ici = /\/perso\.html$/.test(path); /* sur Mon profil : l'image seule, sans lien vers la page où l'on est déjà */
    moi = document.createElement(ici ? 'span' : 'a'); moi.className = 'ckmoi';
    if (ici) moi.setAttribute('aria-hidden', 'true'); else { moi.href = u('perso.html'); moi.setAttribute('aria-label', 'Mon profil'); }
    h.classList.add('ckav'); w.classList.add('ckmoi-in'); w.appendChild(moi); dessinerMoi();
    ajusterTitre(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(ajusterTitre); /* la police arrive parfois après */
  }
  /* tout lien vers Mon profil retient la page de départ : Mon profil affiche « Retour » vers elle */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="perso.html"]'); if (!a) return;
    var d = location.href; try { if (window.top !== window) d = window.top.location.href; } catch (x) {}
    try { sessionStorage.setItem('cookapli.avantProfil', d); } catch (x) {}
  }, true);
  /* page gardée en mémoire par le navigateur et retrouvée après Mon profil : image à jour, et page relue si les réglages ont changé */
  function reglages() { return ['cookapli.accueil', 'cookapli.filtres', 'cookapli.formule', 'cookapli.guide'].map(lsv).join('|'); }
  var regl0 = reglages();
  addEventListener('pageshow', function (e) { if (!e.persisted) return; if (reglages() !== regl0 || donnees() !== donn0) location.reload(); else dessinerMoi(); });
  /* 29/12/2026 : retenir la page quittée (flèche des recettes, recettes/index.html) et l'état des données : une page retrouvée en mémoire
     ne garde pas d'anciennes réserves, courses ou semaine (Livre et Courses se mettent à jour eux-mêmes) */
  function donnees() { return page === 'recettes' || page === 'courses' ? '' : ['friscan.fridge', 'friscan.placard', 'cookapli.planning', 'cookapli.courses', 'cookapli.recettesFavorites'].map(lsv).join('|'); }
  var donn0 = donnees();
  addEventListener('pagehide', function () { donn0 = donnees(); if (top1) try { sessionStorage.setItem('cookapli.depuis', location.href);
    var d = JSON.parse(sessionStorage.getItem('cookapli.defil') || '{}'); d[location.href] = Math.round(scrollY); sessionStorage.setItem('cookapli.defil', JSON.stringify(d)); } catch (e) {} });
  /* retour sur une page dont la liste se dessine après coup : on retrouve l'endroit quitté dès que la page est assez longue (3 s au plus, ou jusqu'au premier geste) */
  (function () {
    var n = performance.getEntriesByType && performance.getEntriesByType('navigation')[0], y = 0;
    if (!top1 || page === 'recettes' || !n || n.type !== 'back_forward') return;
    try { y = JSON.parse(sessionStorage.getItem('cookapli.defil') || '{}')[location.href] || 0; } catch (e) {}
    if (!y) return; var fin = Date.now() + 3000, stop = false;
    ['touchstart', 'wheel', 'keydown', 'mousedown', 'hashchange'].forEach(function (e) { addEventListener(e, function () { stop = true; }, { once: true, passive: true }); });
    (function essai() { if (stop || Date.now() > fin) return;
      if (Math.abs(scrollY - y) > 2 && document.documentElement.scrollHeight - innerHeight >= y - 2) scrollTo(0, y); setTimeout(essai, 80); })();
  })();
  /* bouton « Retour » de Mon profil : revient dans l'historique (page et défilement retrouvés) si on en vient directement */
  function retourProfil(box) {
    var d = ''; try { d = sessionStorage.getItem('cookapli.avantProfil') || ''; } catch (e) {}
    try { if (!d || new URL(d).host !== location.host || /\/perso\.html/.test(d)) return; } catch (e) { return; }
    var n = history.length, direct = document.referrer && document.referrer.split('#')[0] === d.split('#')[0];
    box.insertAdjacentHTML('afterbegin', CookRetour('Retour', '')); var a = box.firstElementChild; a.href = d;
    a.addEventListener('click', function (e) { if (direct && history.length === n && n > 1) { e.preventDefault(); history.back(); } });
  }
  window.CookProfil = { titre: ajusterTitre, maj: dessinerMoi, retour: retourProfil };
  /* 22/12/2026 : guide de bienvenue = étape obligée (choix d'Olivier). Tant qu'il n'est pas fini (cookapli.guide) :
     Mes réserves n'a que les onglets Réserves et Scanner, sans image de profil ; toute autre page ouverte depuis l'appli ramène à la fiche.
     Un lien reçu (recette partagée) s'ouvre normalement. */
  var guide = /^etape[12]$/.test(lsv('cookapli.guide')) && top1;
  var interne = false; try { interne = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch (e) {}
  if (guide && interne && page !== 'accueil' && page !== 'reserves') location.replace(u('./'));
  function monter() {
    if (document.getElementById('ckoBar')) return;
    if (!document.querySelector('link[href*="family=Nunito"]')) { var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap'; document.head.appendChild(l); }
    if (/Economica/.test(getComputedStyle(document.body).fontFamily)) document.documentElement.classList.add('ckth');
    var s = document.createElement('style'); s.id = 'ckoCss'; s.textContent = css + '@supports (-webkit-touch-callout:none){input,select,textarea{font-size:max(16px,1em)!important}}';  /* iPhone : un champ en moins de 16 px fait zoomer la page */ document.head.appendChild(s);
    document.body.classList.add('cko');
    if (!(guide && page === 'reserves')) poserMoi();
    var T = [
      { k: 'accueil', href: u('./'), t: 'Accueil' },
      { k: 'recettes', href: u('../recettes/'), t: 'Recettes' },
      { k: 'reserves', href: u('../friscan/#frigo'), t: 'Réserves' }
    ].concat(TACT ? [{ k: 'scan', href: scanHref, t: 'Scanner' }] : []).concat([
      { k: 'semaine', href: u('planning.html'), t: 'Semaine' },
      { k: 'courses', href: u('courses.html'), t: 'Courses' }
    ]);
    if (guide && page === 'reserves') { T = T.filter(function (x) { return x.k === 'reserves' || x.k === 'scan'; }); if (T.length < 2) T = []; }
    function courant(k) { var sc = page === 'reserves' && /#scan/.test(location.hash); return k === 'scan' ? sc : k === 'reserves' ? page === 'reserves' && !sc : page === k; }
    /* une div (pas une balise nav) : certaines pages cachent leurs « nav » selon la vue */
    var n = document.createElement('div'); n.id = 'ckoBar'; n.setAttribute('role', 'navigation'); n.setAttribute('aria-label', 'Navigation Poelita');
    n.innerHTML = '<div class="in' + (T.length > 5 ? ' n6' : '') + '">' + T.map(function (x) {
      if (x.k === 'scan') return '<a class="scan" data-k="scan" href="' + x.href + '"' + (courant('scan') ? ' aria-current="page"' : '') + '><span class="rond">' + ic('scan') + '</span>' + x.t + '</a>';
      return '<a data-k="' + x.k + '" href="' + x.href + '"' + (courant(x.k) ? ' aria-current="page"' : '') + '>' + ic(x.k) + x.t + (x.k === 'courses' && nb ? '<span class="pas" aria-label="' + nb + ' articles">' + (nb > 99 ? '99+' : nb) + '</span>' : '') + '</a>';
    }).join('') + '</div>';
    if (T.length < 5) { n.firstChild.style.gridTemplateColumns = 'repeat(' + (T.length || 1) + ',minmax(0,1fr))'; if (!T.length) n.style.setProperty('display', 'none', 'important'); }
    document.body.appendChild(n);
    /* Mes réserves est une seule page à plusieurs vues : l'onglet en surbrillance suit la vue (Réserves ou Scanner) */
    if (page === 'reserves') addEventListener('hashchange', function () {
      ['reserves', 'scan'].forEach(function (k) { var a = n.querySelector('a[data-k="' + k + '"]'); if (a) { if (courant(k)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); } });
    });
    /* 14/12/2026 : plus de barre Planificateur · Batch · Ton repas équilibré : chaque page est seule (ouverte depuis l'accueil / les profils) */
  }
  if (document.body) monter(); else document.addEventListener('DOMContentLoaded', monter);
  window.CookOnglets = { actif: true };
})();
