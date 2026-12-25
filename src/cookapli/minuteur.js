/* Poelita — minuteur commun à toute l'appli (13/12/2026).
   Un minuteur lancé dans une recette (lecteur des chefs) ou dans la séance de Batch cooking continue quand on ferme
   la recette ou qu'on change de page : son heure de fin est gardée (localStorage « cookapli.minuteurs »).
   Pastille en bas de toutes les pages : temps restant, ✕ pour arrêter, toucher la pastille = retour à la recette (à la bonne étape).
   À la fin : bips + vibration + phrase du chef choisi (« Ton minuteur est terminé ! », fichier audio des chefs, jamais la voix du téléphone).
   Dans l'appli Android : notification programmée (@capacitor/local-notifications) qui sonne avec la voix du chef
   même appli fermée ou écran éteint (sons android/app/src/main/res/raw/minuteur_louise.mp3 et minuteur_gabriel.mp3).
   Chargé par onglets.js sur toutes les pages. API : CookMinuteur.lancer({nom, min, retour, chef:{slug,step}}) → minuteur,
   .arreter(id), .liste(), .reprise(slug) ; évènement window « cookapli-minuteur » à chaque seconde et à chaque changement. */
(function () {
  if (window.CookMinuteur) return;
  var KEY = 'cookapli.minuteurs', VIEUX = 'cookapli.batch.minuteurs', REPRISE = 'cookapli.minuteur.reprise';
  var PHRASE = 'Ton minuteur est terminé !';
  var SRC = (document.currentScript && document.currentScript.src) || location.href;
  function abs(p) { try { return new URL(p, location.href).href; } catch (e) { return p; } }
  function lire() { try { var L = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(L) ? L : []; } catch (e) { return []; } }
  function ecrire(L) { try { localStorage.setItem(KEY, JSON.stringify(L)); } catch (e) {} }
  /* anciens minuteurs du Batch cooking (avant le 13/12/2026) : repris ici */
  try {
    var V = JSON.parse(localStorage.getItem(VIEUX) || 'null');
    if (Array.isArray(V)) { var L0 = lire(); V.forEach(function (m) { if (m && m.fin) L0.push({ id: m.id, nom: m.nom, v: m.v, fin: m.fin, sonne: m.sonne, retour: new URL('batch.html', SRC).href }); }); ecrire(L0); }
    localStorage.removeItem(VIEUX);
  } catch (e) {}

  function chef() { var c = ''; try { c = localStorage.getItem('mr-chef') || ''; } catch (e) {} c = c.replace(/"/g, ''); return c === 'm' ? 'm' : 'f'; }
  function duree(min) { var h = Math.floor(min / 60), m = min % 60; return h ? h + ' h' + (m ? ' ' + String(m).padStart(2, '0') : '') : min + ' min'; }
  function horloge(r) { var h = Math.floor(r / 3600), mm = Math.floor(r % 3600 / 60), ss = r % 60; return (h ? h + ':' + String(mm).padStart(2, '0') : mm) + ':' + String(ss).padStart(2, '0'); }
  function reste(m) { return Math.max(0, Math.round((m.fin - Date.now()) / 1000)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- son : bips (AudioContext préparé au moment du toucher) + voix du chef ---------- */
  var AC = null;
  function amorcer() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) {} }
  /* iPhone (15/12/2026) : Safari refuse un son qui ne suit pas un toucher. On prépare, au premier toucher de chaque page,
     le son des bips et un lecteur audio réutilisé pour la phrase du chef ; et on joue même si le bouton silencieux est mis. */
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
  var lecteur = null;
  function preparerSon() {
    amorcer();
    if (!lecteur) { try { lecteur = new Audio(); lecteur.src = new URL('sons/minuteur-' + chef() + '.mp3', SRC).href; lecteur.muted = true; var p = lecteur.play(); if (p && p.then) p.then(function () { lecteur.pause(); lecteur.currentTime = 0; lecteur.muted = false; }, function () { lecteur.muted = false; }); } catch (e) {} }
  }
  ['touchend', 'click', 'keydown'].forEach(function (t) { document.addEventListener(t, preparerSon, { capture: true, passive: true }); });
  function bips() {
    try {
      amorcer(); if (!AC) return;
      [0, .5, 1].forEach(function (t) { var o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = 880; o.connect(g); g.connect(AC.destination); g.gain.setValueAtTime(.0001, AC.currentTime + t); g.gain.exponentialRampToValueAtTime(.3, AC.currentTime + t + .02); g.gain.exponentialRampToValueAtTime(.0001, AC.currentTime + t + .35); o.start(AC.currentTime + t); o.stop(AC.currentTime + t + .4); });
    } catch (e) {}
  }
  var chefP = null;
  function chefVideo() {
    if (window.ChefVideo) return Promise.resolve(window.ChefVideo);
    if (!chefP) chefP = new Promise(function (ok) { var s = document.createElement('script'); s.src = new URL('../recettes/chef-video.js', SRC).href; s.onload = function () { ok(window.ChefVideo || null); }; s.onerror = function () { ok(null); }; document.head.appendChild(s); });
    return chefP;
  }
  /* phrase du chef gardée dans l'appli (sons/minuteur-f.mp3, -m.mp3) : marche aussi hors réseau ; sinon fichier en ligne */
  function voixChef() {
    var a = lecteur || new Audio(); a.muted = false; a.src = new URL('sons/minuteur-' + chef() + '.mp3', SRC).href;
    a.play().catch(function () {
      chefVideo().then(function (CV) { return CV && CV._audio ? CV._audio(chef(), PHRASE) : null; })
        .then(function (u) { if (u) { a.src = u; return a.play(); } }).catch(function () {});
    });
  }
  function sonner() {
    try { if (navigator.vibrate) navigator.vibrate([400, 200, 400, 200, 400]); } catch (e) {}
    bips(); setTimeout(voixChef, 1600);
  }

  /* ---------- appli Android : notification programmée (sonne même appli fermée ou écran éteint) ---------- */
  var CAP = window.Capacitor;
  function natifOk() { try { return !!(CAP && CAP.nativePromise && (!CAP.isPluginAvailable || CAP.isPluginAvailable('LocalNotifications'))); } catch (e) { return false; } }
  function natif(m, o) { return CAP.nativePromise('LocalNotifications', m, o || {}); }
  var IOS = false; try { IOS = !!(CAP && CAP.getPlatform && CAP.getPlatform() === 'ios'); } catch (e) {}
  function numero(id) { var h = 7; String(id).split('').forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) | 0; }); return Math.abs(h) % 2000000000 + 1; }
  var canaux = null;
  function preparer() {
    if (canaux) return canaux;
    canaux = natif('requestPermissions').then(function (p) {
      if (p && p.display && p.display !== 'granted') throw new Error('notifications refusées');
      if (IOS) return true;   /* iPhone : pas de canaux, le son est donné à chaque notification */
      return Promise.all([
        natif('createChannel', { id: 'minuteur-f', name: 'Minuteur (voix de Louise)', description: 'Fin du minuteur de cuisine', importance: 5, visibility: 1, sound: 'minuteur_louise.mp3', vibration: true }),
        natif('createChannel', { id: 'minuteur-m', name: 'Minuteur (voix de Gabriel)', description: 'Fin du minuteur de cuisine', importance: 5, visibility: 1, sound: 'minuteur_gabriel.mp3', vibration: true })
      ]);
    }).catch(function (e) { canaux = null; throw e; });
    return canaux;
  }
  /* « Alarmes et rappels » (Android 12+) : demandé une seule fois, pour que la notification sonne pile à l'heure */
  function exacte() {
    return natif('checkExactNotificationSetting').then(function (r) { return r && r.exact_alarm === 'granted'; }).catch(function () { return true; })
      .then(function (ok) {
        if (ok) return true;
        var deja = false; try { deja = localStorage.getItem('cookapli.minuteur.exact') === '1'; localStorage.setItem('cookapli.minuteur.exact', '1'); } catch (e) {}
        if (deja) return false;
        avis('Pour que le minuteur sonne pile à l’heure, même écran éteint : active « Alarmes et rappels » pour Poelita, puis reviens.');
        return new Promise(function (ok2) { setTimeout(function () { ok2(true); }, 2500); });   /* true : le plugin ouvre le réglage */
      });
  }
  function programmer(m) {
    if (!natifOk()) return;
    preparer().then(exacte).then(function (ex) {
      return natif('schedule', { notifications: [{ id: numero(m.id), title: '⏰ C’est l’heure !', body: m.nom + ' · ' + duree(m.v), channelId: 'minuteur-' + chef(), sound: IOS ? (chef() === 'm' ? 'minuteur_gabriel.wav' : 'minuteur_louise.wav') : undefined,
        schedule: { at: new Date(m.fin).toISOString(), allowWhileIdle: true }, isExactNotification: ex, autoCancel: true, extra: { id: m.id, retour: m.retour } }] });
    }).then(function () { var L = lire(); L.forEach(function (x) { if (x.id === m.id) x.notif = 1; }); ecrire(L); }).catch(function () {});
  }
  function annulerNotif(m) { if (m && m.notif && natifOk()) natif('cancel', { notifications: [{ id: numero(m.id) }] }).catch(function () {}); }
  if (natifOk() && CAP.nativeCallback) {
    try {
      CAP.nativeCallback('LocalNotifications', 'addListener', { eventName: 'localNotificationActionPerformed' }, function (e) {
        var x = e && e.notification && e.notification.extra;
        if (x && x.rappel) { window.ckRappelTouche = e.notification; window.dispatchEvent(new Event('cookapli-rappel-touche')); return; }   /* rappel de péremption : voir rappels.js */
        if (!x || !x.id) return;
        var m = lire().filter(function (t) { return t.id === x.id; })[0]; if (m) ouvrir(m, true);
      });
    } catch (e) {}
  }

  /* ---------- API ---------- */
  function lancer(o) {
    amorcer();
    var min = +o.min; if (!min || min <= 0) return null;
    var m = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), nom: o.nom || 'Minuteur', v: min, fin: Date.now() + min * 60000, retour: o.retour ? abs(o.retour) : '', chef: o.chef || null };
    var L = lire(); L.push(m); ecrire(L); programmer(m); maj(); return m;
  }
  function arreter(id) { var L = lire(); L.filter(function (m) { return m.id === id; }).forEach(annulerNotif); ecrire(L.filter(function (m) { return m.id !== id; })); maj(); }
  /* recettes : à l'ouverture d'une recette, l'étape à rouvrir avec le chef si on vient de la pastille (une seule fois) */
  function reprise(slug) {
    try { var r = JSON.parse(sessionStorage.getItem(REPRISE) || 'null'); if (!r || r.slug !== slug) return null; sessionStorage.removeItem(REPRISE); return +r.step || 0; } catch (e) { return null; }
  }
  function ouvrir(m, depuisNotif) {
    if (m.chef && m.chef.slug) try { sessionStorage.setItem(REPRISE, JSON.stringify(m.chef)); } catch (e) {}
    if (!m.retour) return;
    var ici = location.href.split('#')[0], la = m.retour.split('#')[0];
    if (ici === la && m.chef && typeof window.chefReprendre === 'function') { window.chefReprendre(m.chef); return; }
    if (location.href === m.retour && !depuisNotif) return;
    location.href = m.retour;
  }

  /* ---------- pastille sur toutes les pages ---------- */
  var css = '#ckMinut{position:fixed;left:12px;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:45;display:flex;flex-direction:column;gap:6px;max-width:calc(100% - 24px);font-family:Nunito,"Segoe UI",Arial,sans-serif}#ckMinut:empty{display:none}' +
    'body.view-recipe #ckMinut,body:has(#v-recette:not([hidden])) #ckMinut{bottom:calc(156px + env(safe-area-inset-bottom,0px))}' +
    'body:not(.cko) #ckMinut{bottom:calc(16px + env(safe-area-inset-bottom,0px))}' +
    'body:has(.cv-modal:not([hidden])) #ckMinut,html.lc-embed #ckMinut{display:none}' +
    '.ckm{display:flex;align-items:center;gap:8px;background:#fff4e8;border:1px solid #f6cfa5;color:#8a4a0c;border-radius:99px;padding:5px 6px 5px 6px;box-shadow:0 6px 18px rgba(138,74,12,.2);max-width:100%}' +
    '.ckm-go{display:flex;align-items:center;gap:8px;min-width:0;border:0;background:none;color:inherit;font:inherit;cursor:pointer;padding:2px 4px 2px 6px;text-align:left}' +
    '.ckm-go b{font-weight:900;font-variant-numeric:tabular-nums;font-size:1.05rem;white-space:nowrap}.ckm-go span{font-weight:700;font-size:.82rem;line-height:1.15;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:46vw}' +
    '.ckm-x{flex:none;border:0;background:#f08a24;color:#fff;border-radius:99px;min-width:32px;height:32px;cursor:pointer;font:inherit;font-weight:900;font-size:.85rem;padding:0 8px}' +
    '.ckm.fini{background:#f08a24;color:#fff;border-color:#f08a24;animation:ckmB .8s ease-in-out infinite alternate}.ckm.fini .ckm-x{background:#fff;color:#c4620a}' +
    '@keyframes ckmB{from{transform:scale(1)}to{transform:scale(1.04)}}' +
    '#ckMinutAvis{position:fixed;left:12px;right:12px;bottom:calc(140px + env(safe-area-inset-bottom,0px));z-index:46;background:#fff;border:1px solid #d3e6ea;border-left:6px solid #f08a24;border-radius:16px;padding:10px 12px;box-shadow:0 10px 28px rgba(15,107,120,.25);font:700 .95rem/1.3 Nunito,"Segoe UI",Arial,sans-serif;color:#1f2a24}';
  var boite = null;
  function monter() {
    if (boite || !document.body) return;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    boite = document.createElement('div'); boite.id = 'ckMinut'; boite.setAttribute('aria-live', 'polite'); document.body.appendChild(boite);
    boite.addEventListener('click', function (e) {
      var x = e.target.closest('[data-x]'); if (x) { arreter(x.dataset.x); return; }
      var g = e.target.closest('[data-go]'); if (!g) return;
      var m = lire().filter(function (t) { return t.id === g.dataset.go; })[0]; if (!m) return;
      if (reste(m) <= 0) arreter(m.id);
      ouvrir(m);
    });
  }
  function avis(t) {
    var a = document.getElementById('ckMinutAvis'); if (!a) { a = document.createElement('div'); a.id = 'ckMinutAvis'; a.setAttribute('role', 'status'); document.body.appendChild(a); }
    a.textContent = t; clearTimeout(avis.t); avis.t = setTimeout(function () { a.remove(); }, 6000);
  }
  var TIC = null;
  function maj() {
    var L = lire(), ch = false, vu = document.visibilityState !== 'hidden';
    L.forEach(function (m) {
      var r = reste(m);
      /* appli au premier plan : c'est la page qui sonne (la notification est retirée pour ne pas sonner deux fois) */
      if (m.notif && vu && r <= 2 && !m.sonne) { annulerNotif(m); m.notif = 0; ch = true; }
      if (r <= 0 && !m.sonne) {
        m.sonne = 1; ch = true;
        /* appli en arrière-plan avec notification : elle sonne déjà ; sinon on sonne si la fin est récente */
        if ((vu || !m.notif) && Date.now() - m.fin < 90000) sonner();
      }
    });
    if (ch) ecrire(L);
    monter();
    if (boite) boite.innerHTML = L.map(function (m) {
      var r = reste(m);
      return '<div class="ckm' + (r ? '' : ' fini') + '"><button type="button" class="ckm-go" data-go="' + esc(m.id) + '" title="' + (m.retour ? 'Revenir à la recette' : '') + '"><b>' + (r ? '⏱ ' + horloge(r) : '⏰ C’est l’heure !') + '</b><span>' + esc(m.nom) + '</span></button>' +
        '<button type="button" class="ckm-x" data-x="' + esc(m.id) + '" aria-label="' + (r ? 'Arrêter le minuteur' : 'OK') + '">' + (r ? '✕' : 'OK') + '</button></div>';
    }).join('');
    try { window.dispatchEvent(new CustomEvent('cookapli-minuteur', { detail: L })); } catch (e) {}
    clearInterval(TIC); TIC = L.length ? setInterval(maj, 1000) : null;
  }
  window.addEventListener('storage', function (e) { if (e.key === KEY) maj(); });
  document.addEventListener('visibilitychange', maj);

  window.CookMinuteur = { lancer: lancer, arreter: arreter, liste: lire, reste: reste, horloge: horloge, duree: duree, reprise: reprise, maj: maj };
  if (document.body) maj(); else document.addEventListener('DOMContentLoaded', maj);
})();
