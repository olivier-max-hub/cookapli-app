/* Poelita — rappels de péremption (23/12/2026), chargé par onglets.js sur toutes les pages (pas dans les cadres).
   1) Appli Android / iPhone : une notification la veille à 9 h pour chaque jour où un produit daté arrive à échéance
      (@capacitor/local-notifications, même appli fermée). Activée une fois par l'utilisateur (« cookapli.rappels » = "1"),
      puis reprogrammée toute seule dès que les réserves changent (produit retiré = rappel annulé).
   2) Partout : fenêtre à la première ouverture du jour (accueil ou Mes réserves) avec les produits à consommer
      aujourd'hui ou demain (« cookapli.rappels.vu » = jour de la dernière fenêtre).
   API : CookRappels.natif, .actif(), .activer(), .couper(), .maj(), .essai() ; évènement window « cookapli-rappels » quand l'état change. */
(function () {
  if (window.CookRappels) return;
  var ON = 'cookapli.rappels', VU = 'cookapli.rappels.vu', PLAN = 'cookapli.rappels.plan', TOUCHE = 'cookapli.rappels.touche';
  var ID0 = 2000000001, ESSAI = 2100000000, MAX = 40, HEURE = 9;   /* numéros au-dessus de ceux du minuteur ; iPhone : 64 notifications au plus */
  var SRC = (document.currentScript && document.currentScript.src) || location.href;
  function u(p) { return new URL(p, SRC).href; }
  function lire(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function ecrire(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function jour(n) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + (n || 0)); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function dates() {
    try { var f = JSON.parse(localStorage.getItem('friscan.fridge') || '[]'); return Array.isArray(f) ? f.filter(function (x) { return x && x.name && /^\d{4}-\d\d-\d\d$/.test(x.dlc || ''); }) : []; } catch (e) { return []; }
  }

  /* ---------- notifications de l'appli ---------- */
  var CAP = window.Capacitor;
  var NATIF = false;
  try { NATIF = !!(CAP && CAP.nativePromise && (!CAP.isNativePlatform || CAP.isNativePlatform()) && (!CAP.isPluginAvailable || CAP.isPluginAvailable('LocalNotifications'))); } catch (e) {}
  var IOS = false; try { IOS = !!(CAP && CAP.getPlatform && CAP.getPlatform() === 'ios'); } catch (e) {}
  function natif(m, o) { return CAP.nativePromise('LocalNotifications', m, o || {}); }
  function actif() { return NATIF && lire(ON) === '1'; }
  function prevenir() { try { window.dispatchEvent(new Event('cookapli-rappels')); } catch (e) {} }
  /* numéro fixe pour chaque date (jours depuis 1970) : reprogrammer une date ne touche jamais à celle d'un autre jour */
  function numero(d) { var p = d.split('-').map(Number); return ID0 + Math.round(Date.UTC(p[0], p[1] - 1, p[2]) / 864e5); }
  /* une notification par date, la veille à 9 h ; veille déjà passée = pas de notification (la fenêtre du jour prend le relais) */
  function plan() {
    var par = {};
    dates().forEach(function (f) { (par[f.dlc] = par[f.dlc] || []).push(f.name); });
    return Object.keys(par).sort().map(function (d) {
      var p = d.split('-').map(Number), n = par[d];
      return { id: numero(d), at: new Date(p[0], p[1] - 1, p[2] - 1, HEURE, 0, 0), t: n.slice(0, 4).join(', ') + (n.length > 4 ? ' et ' + (n.length - 4) + ' autre' + (n.length > 5 ? 's' : '') : '') };
    }).filter(function (x) { return x.at.getTime() > Date.now(); }).slice(0, MAX);
  }
  /* annule les rappels programmés, sauf ceux de « garder » (numéros) */
  function annuler(garder) {
    return natif('getPending').then(function (r) {
      var L = ((r && r.notifications) || []).filter(function (n) { return n.id >= ID0 && n.id < ESSAI && garder.indexOf(n.id) < 0; }).map(function (n) { return { id: n.id }; });
      return L.length ? natif('cancel', { notifications: L }) : null;
    });
  }
  function annulerTout() { return annuler([]); }
  /* « Alarmes et rappels » autorisé (demandé par le minuteur) = pile à l'heure ; sinon Android peut livrer jusqu'à environ une heure plus tard */
  function exact() { return IOS ? Promise.resolve(false) : natif('checkExactNotificationSetting').then(function (r) { return !!r && r.exact_alarm === 'granted'; }).catch(function () { return false; }); }
  function notif(id, texte, quand, ex) {
    return { id: id, title: '⏰ À consommer demain', body: texte, channelId: IOS ? undefined : 'rappels',
      schedule: { at: quand.toISOString(), allowWhileIdle: true }, isExactNotification: ex, autoCancel: true, extra: { rappel: 1 } };
  }
  /* 25/12/2026 : à chaque ouverture de l'appli (sessionStorage vide), tout est reprogrammé, même si rien n'a changé :
     le téléphone peut avoir perdu les alarmes (mise à jour, arrêt forcé). Avant, « plan » les croyait encore là. */
  function dejaFait() { try { return sessionStorage.getItem(PLAN) === '1'; } catch (e) { return false; } }
  function noter(v) { try { if (v) sessionStorage.setItem(PLAN, '1'); else sessionStorage.removeItem(PLAN); } catch (e) {} }
  var file = Promise.resolve();   /* une mise à jour à la fois */
  function maj() {
    if (!actif()) return file;
    file = file.catch(function () {}).then(function () {
      if (!actif()) return;
      return exact().then(function (ex) {
        var P = plan();
        /* le rappel de ce matin peut encore être en route après 9 h : on ne l'annule pas tant qu'un produit est daté de demain */
        var garder = P.map(function (x) { return x.id; }), dem = jour(1);
        if (dates().some(function (f) { return f.dlc === dem; })) garder.push(numero(dem));
        var cle = JSON.stringify([ex, P, garder]);
        if (cle === lire(PLAN) && dejaFait()) return;
        return annuler(garder).then(function () {
          if (P.length) return natif('schedule', { notifications: P.map(function (x) { return notif(x.id, x.t, x.at, ex); }) });
        }).then(function () { ecrire(PLAN, cle); noter(1); });
      });
    }).catch(function () {
      ecrire(PLAN, ''); noter(0);
      /* notifications refusées sur le téléphone : le bouton ne doit pas dire « activés » */
      return natif('areEnabled').then(function (r) { if (r && r.value === false) { ecrire(ON, ''); prevenir(); } }).catch(function () {});
    });
    return file;
  }
  function autoriser() {
    return natif('requestPermissions').then(function (p) {
      if (p && p.display && p.display !== 'granted') return false;
      return (IOS ? Promise.resolve() : natif('createChannel', { id: 'rappels', name: 'Produits à consommer', description: 'La veille de la date, à 9 h', importance: 4, visibility: 1, vibration: true })).then(function () { return true; });
    });
  }
  /* essai : le même rappel, dans une minute (même canal, même alarme, même arrivée au toucher) → true si programmé */
  function essai() {
    if (!NATIF) return Promise.resolve(false);
    return autoriser().then(function (ok) {
      if (!ok) return false;
      return exact().then(function (ex) {
        var P = plan(), n = notif(ESSAI, P.length ? P[0].t : 'Tes produits datés', new Date(Date.now() + 60000), ex);
        n.title = '⏰ Essai de rappel';
        return natif('schedule', { notifications: [n] });
      }).then(function () { return true; });
    }).catch(function () { return false; });
  }
  /* → true si activés, false si le téléphone refuse les notifications */
  function activer() {
    if (!NATIF) return Promise.resolve(false);
    return autoriser().then(function (ok) {
      if (!ok) return false;
      ecrire(ON, '1'); ecrire(PLAN, '');
      return maj().then(function () { prevenir(); return actif(); });
    }).catch(function () { return false; });
  }
  function couper() {
    ecrire(ON, ''); ecrire(PLAN, ''); prevenir();
    file = file.catch(function () {}).then(annulerTout).catch(function () {});
    return file;
  }
  /* toucher le rappel = les produits datés. C'est minuteur.js qui reçoit le toucher et le transmet ici : à l'ouverture de l'appli,
     Android ne le donne qu'au premier qui écoute (avant le 25/12/2026, le minuteur le gardait et l'accueil restait affiché). */
  function toucher() {
    var n = window.ckRappelTouche; if (!n) return; window.ckRappelTouche = null;
    var cle = n.id + '|' + ((n.schedule && n.schedule.at) || '');
    if (cle === lire(TOUCHE)) return;   /* déjà traité : Android peut redonner le même toucher en rouvrant l'appli */
    ecrire(TOUCHE, cle); ecrire(VU, jour()); fermer(); location.href = u('../friscan/?dlc#frigo');
  }
  window.addEventListener('cookapli-rappel-touche', toucher);

  /* ---------- fenêtre du jour ---------- */
  var css = '#ckRappel{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(11,60,68,.45);font-family:Nunito,"Segoe UI",Arial,sans-serif}' +
    '#ckRappel .b{box-sizing:border-box;width:100%;max-width:400px;max-height:86vh;overflow:auto;background:#fff;border-radius:24px;padding:20px;box-shadow:0 16px 40px rgba(0,0,0,.25);color:#1f2a24;outline:0}' +
    '#ckRappel .t{display:flex;align-items:center;gap:10px;margin:0 0 12px;color:#0b4f59;font-size:1.4rem;font-weight:900;line-height:1.15}#ckRappel .t i{font-style:normal;font-size:2rem;line-height:1}' +
    '#ckRappel ul{list-style:none;margin:0 0 16px;padding:0;display:grid;gap:8px}#ckRappel li{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;border-radius:14px;background:#fff3dc;font-weight:700}' +
    '#ckRappel li em{flex:none;font-style:normal;font-weight:800;font-size:.9rem;color:#8a4f00}#ckRappel li.p{background:none;padding:0 14px;font-weight:600}' +
    '#ckRappel a,#ckRappel button{box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:46px;border-radius:23px;border:2px solid #0f6b78;font:inherit;font-weight:900;text-decoration:none;cursor:pointer}' +
    '#ckRappel a{background:#0f6b78;color:#fff;margin-bottom:8px}#ckRappel button{background:#fff;color:#0f6b78}';
  var avant = null;
  function clavier(e) {
    var b = document.getElementById('ckRappel'); if (!b) return;
    if (e.key === 'Escape') { fermer(); return; }
    if (e.key !== 'Tab') return;
    var a = b.querySelector('a'), o = b.querySelector('button');
    e.preventDefault(); (document.activeElement === a ? o : a).focus();
  }
  function fermer() {
    var b = document.getElementById('ckRappel'); if (!b) return;
    b.remove(); document.removeEventListener('keydown', clavier, true); try { if (avant) avant.focus(); } catch (e) {}
  }
  function iciOk() {
    if (/^etape/.test(lire('cookapli.guide'))) return false;                       /* guide de bienvenue en cours */
    if (/\/friscan\/(index\.html)?$/.test(location.pathname)) return !location.hash || location.hash === '#frigo';
    return /\/cookapli\/(index\.html)?$/.test(location.pathname);
  }
  function fenetre() {
    if (!document.body || document.getElementById('ckRappel') || !iciOk() || lire(VU) === jour()) return;
    var auj = jour(), dem = jour(1);
    var L = dates().filter(function (f) { return f.dlc === auj || f.dlc === dem; }).sort(function (a, b) { return a.dlc < b.dlc ? -1 : a.dlc > b.dlc ? 1 : 0; });
    if (!L.length) return;
    ecrire(VU, auj);
    if (!document.getElementById('ckRappelCss')) { var st = document.createElement('style'); st.id = 'ckRappelCss'; st.textContent = css; document.head.appendChild(st); }
    var b = document.createElement('div'); b.id = 'ckRappel'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-modal', 'true'); b.setAttribute('aria-labelledby', 'ckRappelT');
    b.innerHTML = '<div class="b" tabindex="-1"><p class="t" id="ckRappelT"><i aria-hidden="true">⏰</i>À consommer vite</p><ul>' +
      L.slice(0, 5).map(function (f) { return '<li><span>' + esc(f.name) + '</span><em>' + (f.dlc === auj ? 'aujourd’hui' : 'demain') + '</em></li>'; }).join('') +
      (L.length > 5 ? '<li class="p">+ ' + (L.length - 5) + ' autre' + (L.length > 6 ? 's' : '') + '</li>' : '') +
      '</ul><a href="' + u('../friscan/?gaspi#recettes') + '">♻️ Voir les recettes anti-gaspi</a><button type="button">J’ai compris</button></div>';
    b.addEventListener('click', function (e) { if (e.target === b || e.target.closest('button')) fermer(); });
    avant = document.activeElement; document.body.appendChild(b); document.addEventListener('keydown', clavier, true); b.firstChild.focus({ preventScroll: true });
  }

  window.CookRappels = { natif: NATIF, actif: actif, activer: activer, couper: couper, maj: maj, essai: essai };
  toucher();
  function demarrer() { maj(); prevenir(); setTimeout(fenetre, 600); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer); else demarrer();
  /* appli laissée ouverte : on regarde aussi quand on y revient (nouveau jour) */
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') { maj(); fenetre(); } });
})();
