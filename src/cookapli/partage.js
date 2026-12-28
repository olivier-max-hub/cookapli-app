/* Poelita — « Partager une recette » (21/12/2026), option Poelita+ (niveau « partagerecette » dans onglets.js).
   Dessine une carte (photo, temps, budget, difficulté), la montre, puis l'envoie avec le lien de la recette :
   appli Android : fenêtre de partage du téléphone (MainActivity.Partage) ; iPhone et navigateurs mobiles : navigator.share ;
   sinon (ordinateur) : WhatsApp / e-mail / copier / enregistrer l'image. Rien ne passe par un serveur Poelita.
   Recette perso : pas de lien (elle n'existe que sur l'appareil), le texte contient la recette entière.
   CookPartage.bouton(rec) → bouton de la fiche, ou null si l'option n'est pas active.
   rec = {slug, n, img, temps, pers, bu:{niv,txt}|null, diff, perso, fiche} */
(function () {
  var LIEN = 'https://olivier-max-hub.github.io/cookapli-app/src/recettes/#';
  var src = document.currentScript ? document.currentScript.src : location.href;
  function u(p) { return new URL(p, src).href; }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function actif() { return !window.CookFormules || CookFormules.actif('partagerecette'); }

  function image(url) {
    return new Promise(function (ok) {
      if (!url) return ok(null); var i = new Image(), fini = false, f = function (v) { if (!fini) { fini = true; ok(v); } };
      if (!/^data:/.test(url) && new URL(url, location.href).origin !== location.origin) i.crossOrigin = 'anonymous';
      i.onload = function () { f(i); }; i.onerror = function () { f(null); }; setTimeout(function () { f(null); }, 8000); i.src = url;
    });
  }
  /* couleurs des pastilles : celles de vignettes.css, jamais redéfinies ici */
  function couleurs(cls) { var s = el('span', cls); s.style.display = 'none'; document.body.appendChild(s); var g = getComputedStyle(s), o = { f: g.backgroundColor, t: g.color }; s.remove(); return o; }
  function rond(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  function couvrir(x, im, a, b, w, h) { var k = Math.max(w / im.naturalWidth, h / im.naturalHeight), sw = w / k, sh = h / k; x.drawImage(im, (im.naturalWidth - sw) / 2, (im.naturalHeight - sh) / 2, sw, sh, a, b, w, h); }
  function pastilles(r) {
    var L = [];
    if (r.temps) L.push([r.rapide ? 'vg-tm vg-ra' : 'vg-tm', '⏱ ' + r.temps]);
    if (r.bu) L.push(['vg-bu' + r.bu.n, r.bu.txt]);
    if (r.diff) L.push(['vg-df' + (/difficile/i.test(r.diff) ? ' difficile' : /moyen/i.test(r.diff) ? ' moyen' : ''), r.diff]);
    if (r.pers) L.push(['vg-pe', r.pers + ' pers.']);
    return L;
  }
  function dessiner(r) {
    var police = 'Nunito,"Segoe UI",Arial,sans-serif', W = 1080, H = 1350, PH = 780;
    var pol = document.fonts && document.fonts.load ? Promise.race([Promise.all([document.fonts.load('900 70px Nunito'), document.fonts.load('800 38px Nunito')]).catch(function () {}), new Promise(function (ok) { setTimeout(ok, 2500); })]) : null;
    return Promise.all([image(r.img), image(u('icon-192.png')), pol]).then(function (z) {
      var c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d');
      x.fillStyle = '#e3f6f8'; x.fillRect(0, 0, W, H);
      if (z[0]) couvrir(x, z[0], 0, 0, W, PH); else { x.fillStyle = '#bfe8ee'; x.fillRect(0, 0, W, PH); x.font = '260px ' + police; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#0b4f59'; x.fillText('🍽️', W / 2, PH / 2); }
      x.fillStyle = '#fff'; rond(x, 40, PH - 70, W - 80, 440, 44); x.fill();
      /* nom : 3 lignes au plus, la taille baisse si besoin */
      x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillStyle = '#0b4f59'; var t, li, lg = W - 180;
      for (t = 72; t >= 40; t -= 4) { x.font = '900 ' + t + 'px ' + police; li = []; var cur = ''; r.n.split(/\s+/).forEach(function (m) { var e = cur ? cur + ' ' + m : m; if (x.measureText(e).width > lg && cur) { li.push(cur); cur = m; } else cur = e; }); li.push(cur); if (li.length <= (t > 56 ? 2 : 3)) break; }
      if (li.length > 3) { li = li.slice(0, 3); li[2] += '…'; }
      var P = pastilles(r), hauteur = li.length * t * 1.12, y = PH - 70 + (P.length ? 150 : 220) - hauteur / 2 + t * 0.85;
      li.forEach(function (s, i) { x.fillText(s, W / 2, y + i * t * 1.12, lg); });
      /* pastilles, sur deux lignes si elles ne tiennent pas */
      x.font = '800 34px ' + police; var rangs = [[]], larg = 0;
      P.forEach(function (p) { var w = x.measureText(p[1]).width + 44; if (larg + w > W - 120 && rangs[rangs.length - 1].length) { rangs.push([]); larg = 0; } rangs[rangs.length - 1].push([p, w]); larg += w + 16; });
      x.textBaseline = 'middle';
      rangs.forEach(function (R, i) { var tot = R.reduce(function (a, b) { return a + b[1]; }, 0) + 16 * (R.length - 1), px = (W - tot) / 2, py = PH + (rangs.length > 1 ? 200 : 240) + i * 82;
        R.forEach(function (q) { var k = couleurs(q[0][0]); x.fillStyle = k.f; rond(x, px, py, q[1], 66, 22); x.fill(); x.fillStyle = k.t; x.textAlign = 'center'; x.fillText(q[0][1], px + q[1] / 2, py + 35); px += q[1] + 16; }); });
      /* bas : marque */
      x.fillStyle = '#0f6b78'; x.fillRect(0, H - 140, W, 140);
      if (z[1]) { x.save(); rond(x, 60, H - 118, 96, 96, 24); x.clip(); x.drawImage(z[1], 60, H - 118, 96, 96); x.restore(); }
      x.textAlign = 'left'; x.fillStyle = '#fff'; x.font = '900 50px ' + police; x.fillText('Poelita', 180, H - 88); x.font = '700 32px ' + police; x.fillText('Quoi cuisiner aujourd’hui ?', 180, H - 44);
      return c.toDataURL('image/jpeg', 0.88);
    });
  }
  function texte(r) {
    var t = '🍽️ ' + r.n, inf = pastilles(r).map(function (p) { return p[1]; }).join(' · '); if (inf) t += '\n' + inf;
    if (!r.perso) return t + '\n\nLa recette : ' + LIEN + r.slug + '\n\nEnvoyé avec Poelita';
    var f = r.fiche || {}, k = 0;
    t += '\n\nIngrédients\n' + (f.ing || []).map(function (i) { return i.l ? '\n' + i.t : '- ' + i.t; }).join('\n');
    if ((f.steps || []).length) t += '\n\nPréparation\n' + f.steps.map(function (s) { return s.l ? '\n' + s.t : (++k) + '. ' + s.t; }).join('\n');
    (f.notes || []).forEach(function (n) { t += '\n\n' + n.t; });
    return t + '\n\nEnvoyé avec Poelita';
  }
  function fichier(d) { var b = atob(d.split(',')[1]), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return new File([a], 'recette-poelita.jpg', { type: 'image/jpeg' }); }

  var CSS = '.ckpt{border:0;border-radius:22px;padding:16px;width:min(380px,calc(100% - 32px));max-height:calc(100% - 32px);box-sizing:border-box;box-shadow:0 10px 28px rgba(15,107,120,.3);font-family:Nunito,"Segoe UI",Arial,sans-serif;color:#1f2a24}.ckpt[open]{display:grid;gap:10px}.ckpt::backdrop{background:rgba(11,79,89,.45)}' +
    '.ckpt h2{margin:0;font-size:1.25rem;font-weight:900;color:#0b4f59}.ckpt .ap{position:relative;display:grid;place-items:center;background:#e3f6f8;border-radius:16px;height:min(46vh,400px);overflow:hidden;color:#3d5559;font-weight:700}.ckpt .ap img{position:absolute;inset:0;height:100%;width:100%;object-fit:contain;display:block}' +
    '.ckpt .b{display:flex;align-items:center;justify-content:center;min-height:46px;box-sizing:border-box;border:2px solid #0f6b78;border-radius:99px;background:#0f6b78;color:#fff;font:900 1rem Nunito,"Segoe UI",Arial,sans-serif;text-decoration:none;cursor:pointer;padding:0 14px}.ckpt .b.alt{background:#fff;color:#0f6b78}.ckpt .b:disabled{opacity:.5}.ckpt [hidden]{display:none!important}.ckpt .msg{margin:0;text-align:center;font-weight:800;color:#1f6b3d}.ckpt .duo{display:grid;grid-template-columns:1fr 1fr;gap:10px}';

  function ouvrir(r) {
    if (!document.getElementById('ckptCss')) { var st = el('style'); st.id = 'ckptCss'; st.textContent = CSS; document.head.appendChild(st); }
    var d = el('dialog', 'ckpt'), ap = el('div', 'ap', 'Préparation de la carte…'), msg = el('p', 'msg'), img = '', txt = texte(r);
    d.setAttribute('aria-label', 'Partager la recette'); d.appendChild(el('h2', null, 'Partager la recette')); d.appendChild(ap);
    msg.setAttribute('role', 'status'); msg.hidden = true;
    function dire(m) { msg.textContent = m; msg.hidden = false; }
    function bt(t, alt, f) { var b = el('button', 'b' + (alt ? ' alt' : ''), t); b.type = 'button'; b.onclick = f; return b; }
    var natif = window.CookPartageNatif, mobile = window.COOK_TACTILE !== false && !!navigator.share, env;
    if (natif || mobile) {
      env = bt('📤 Envoyer', false, function () {
        if (natif) { try { if (img && typeof natif.partagerImage === 'function') natif.partagerImage(r.n, txt, img.split(',')[1]); else natif.partager(r.n, txt); d.close(); return; } catch (e) {} }
        if (!navigator.share) { dire('Le partage n’est pas possible sur cet appareil.'); return; }
        var o = { title: r.n, text: txt }, f = img ? fichier(img) : null; if (f && navigator.canShare && navigator.canShare({ files: [f] })) o.files = [f];
        navigator.share(o).then(function () { d.close(); }, function (e) { if (!e || e.name !== 'AbortError') dire('Le partage n’a pas pu se faire.'); });
      });
      env.disabled = true; d.appendChild(env);
    } else {
      var duo = el('div', 'duo'), wa = el('a', 'b', 'WhatsApp'), ma = el('a', 'b', 'E-mail'), sv = el('a', 'b alt', 'Enregistrer la carte');
      wa.href = 'https://wa.me/?text=' + encodeURIComponent(txt); wa.target = '_blank'; wa.rel = 'noopener';
      ma.href = 'mailto:?subject=' + encodeURIComponent(r.n) + '&body=' + encodeURIComponent(txt.replace(/\n/g, '\r\n'));
      duo.appendChild(wa); duo.appendChild(ma); d.appendChild(duo); sv.download = 'recette-poelita.jpg'; sv.hidden = true; d.appendChild(sv); d._sv = sv;
    }
    d.appendChild(bt(r.perso ? 'Copier la recette' : 'Copier le lien', true, function () {
      var c = navigator.clipboard && navigator.clipboard.writeText(r.perso ? txt : LIEN + r.slug);
      if (c) c.then(function () { dire(r.perso ? 'Recette copiée, colle-la où tu veux' : 'Lien copié, colle-le où tu veux'); }, function () { dire('Copie impossible sur cet appareil'); }); else dire('Copie impossible sur cet appareil');
    }));
    d.appendChild(msg); d.appendChild(bt('Fermer', true, function () { d.close(); }));
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') e.stopPropagation(); }); /* Échap ferme la fenêtre, pas la recette derrière */
    var fermer = function () { d.close(); }; addEventListener('hashchange', fermer); /* touche retour : la fenêtre ne reste pas sur la page suivante */
    d.addEventListener('close', function () { removeEventListener('hashchange', fermer); d.remove(); });
    document.body.appendChild(d); d.showModal();
    dessiner(r).then(function (j) { img = j; ap.textContent = ''; var i = el('img'); i.src = j; i.alt = 'Carte de la recette ' + r.n; ap.appendChild(i); if (d._sv) { d._sv.href = j; d._sv.hidden = false; } },
      function () { ap.textContent = 'La carte n’a pas pu être créée : le texte sera envoyé seul.'; }).then(function () { if (env) env.disabled = false; });
  }
  function bouton(r) {
    if (!actif()) return null;
    var b = el('button', 'fplan fpart'); b.type = 'button';
    b.innerHTML = '<span aria-hidden="true">📤</span><span>Partager la recette</span>' + (window.CookFormules ? CookFormules.badge('partagerecette') : '');
    b.onclick = function () { ouvrir(r); if (typeof window.track === 'function') try { track('partage-recette', r.n); } catch (e) {} };
    return b;
  }
  window.CookPartage = { bouton: bouton, ouvrir: ouvrir, texte: texte, dessiner: dessiner };
})();
