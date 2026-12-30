/* Poelita — « Mes outils » : profil de base + options, outils de l'accueil, autres outils, régime et allergies.
   Utilisé par perso.html et par la dernière page de la glisse de l'accueil.
   CookMesOutils.monter(conteneur, { change: fn(type), voir: fn }) */
(function () {
  var OUTILS = {
    quecuisiner: ['🍳', 'Des recettes pour toi', 'ce que tu peux cuisiner avec tes réserves'],
    planif: ['🗓️', 'Planificateur semaine', 'tes repas, proposés ou choisis par toi, du lundi au dimanche sur deux semaines, et les courses directement dans ta liste'],
    chrono: ['⏱️', '30 min chrono', 'des recettes prêtes en 30 minutes'],
    antigaspi: ['♻️', 'Anti-gaspi', 'des fiches pratiques pour utiliser ce que tu as déjà'],
    celebrations: ['🎉', 'Repas de fête', 'des menus pour les grandes occasions'],
    calendrier: ['📅', 'Calendrier des saisons', 'les fruits et légumes de chaque saison et les recettes qui vont avec'],
    courses: ['🛒', 'Courses auto', 'en un clic, ce qui manque pour ta recette'],
    equilibre: ['⚖️', 'Ton repas équilibré', 'compose ton repas, de l\'entrée au dessert, avec ses calories'],
    batch: ['🍱', 'Batch cooking 3 h', 'tes repas de la semaine prêts le week-end et les courses directement dans ta liste']
  };
  /* options payantes, dans l'ordre de la vitrine */
  var PAYANT = { plus: ['equilibre', 'planif'], premium: ['calendrier', 'batch'] };
  /* 21/12/2026 : options à venir, montrées sans case à cocher (Poelita évolue) */
  var BIENTOT = { plus: [], premium: [['🧾', 'Enregistre le ticket de caisse', 'prends une photo du ticket de caisse et tes achats vont directement dans tes réserves']] };
  /* 21/12/2026 : options payantes sans case à cocher (toujours là dès que la formule les donne) : [icône, nom, détail, niveau dans onglets.js] */
  var DONNE = { plus: [['📸', 'Image de profil perso', 'ajoute la photo de ton choix', 'photoprofil'], ['📓', 'Mes recettes perso sans limite', 'ajoute tes propres recettes sans restriction', 'persoillimite'], ['📤', 'Partager une recette', 'une carte avec photo, temps et budget, via WhatsApp, e-mail ou autre', 'partagerecette']] };
  DONNE.premium = []; /* 30/12/2026 (Olivier) : Premium ne cite que ce qu'il a en plus, comme sur la vitrine */
  /* 30/12/2026 : même niveau que Ton repas équilibré ; « Propose-moi ma semaine » n'est plus cité à part (Olivier), il est dans le texte du Planificateur */
  DONNE.plus.splice(1, 0, ['🧮', 'Bilan du repas', 'les calories et le budget de chaque repas de ta semaine, d\'un coup d\'œil', 'equilibre']);
  /* tout ce que contient le profil de base (gratuit), dans l'ordre de la vitrine */
  /* 25/12/2026 : outils qui n'existent que sur téléphone ou dans l'appli : pas cités sur ordinateur (même règle dans presentation.html) */
  var TELEPHONE = ['Scanne chez toi ou en magasin', 'Commande à la voix', 'Étiquettes de pesée'];
  /* 30/12/2026 (Olivier) : chaque option rappelle ce qu'elle offre, avec les mêmes textes que la vitrine (presentation.html) */
  var INCLUS = [
    ['Ton avatar', 'choisis l\'image de ton profil'],
    ['Scanne chez toi ou en magasin', '+ d\'articles en réserve = + de recettes pour toi'],
    ['Étiquettes de pesée', 'tes fruits et légumes pesés en magasin se scannent aussi'],
    ['Commande à la voix', 'ajoute et retire des ingrédients vocalement'],
    ['Fiche de chaque produit', 'composition et site de la marque en un clic, sans doublon'],
    ['Tes produits préférés', 'coche ce qui manque, direct aux courses ou aux réserves'],
    ['Rappel de péremption', 'ce que tu dois consommer vite, sans l\'oublier'],
    ['Profil en fonction de tes besoins', 'des recettes adaptées à tes options'],
    ['Principales allergies', 'gluten, lait, œufs, fruits à coque, arachide, poisson, fruits de mer'],
    ['Végétarien et vegan', 'seulement les recettes adaptées à ton régime'],
    ['Sans alcool', 'le vin, la bière ou le rhum sont remplacés'],
    ['Sans sel ajouté', 'le sel est retiré des recettes'],
    ['Une recette avec ce que tu as', 'tes réserves suffisent'],
    ['De vraies recettes', 'des recettes vérifiées'],
    ['Les classiques', 'les grands plats traditionnels'],
    ['30 min chrono', 'des recettes prêtes en 30 minutes'],
    ['Inspirations de saison', 'les bons produits du moment'],
    ['Anti-gaspi', 'des idées pour tes restes et des fiches pratiques'],
    ['Budget par personne', '€, €€ ou €€€ pour chaque recette'],
    ['Calories par personne', 'pour chaque recette'],
    ['Niveau de difficulté', 'facile, moyen ou difficile pour chaque recette'],
    ['Mes préférés', 'un cœur pour retrouver tes recettes favorites'],
    ['Mes recettes perso', 'limité à 5 recettes, gardées sur ton appareil'],
    ['Un chef qui te guide', 'les étapes lues à voix haute'],
    ['Courses auto', 'en un clic, ce qui manque pour ta recette'],
    ['Envoie ta liste de courses', 'par WhatsApp, SMS ou e-mail']];
  var NOTE = { plus: '<b>Tout le gratuit</b>, plus :', premium: '<b>Tout Poelita, sans exception</b> : tout le gratuit, tout Poelita+, plus :' };
  /* 21/12/2026 : avatar de base (gratuit), gardé dans localStorage « cookapli.avatar » ; affiché dans le rond du profil de l'accueil */
  var AVATARS = ['🧑‍🍳', '👩‍🍳', '👨‍🍳', '🥕', '🍅', '🥑', '🍋', '🍓', '🧁', '🍕', '🐱', '🐻'];
  function avatar() { try { var a = localStorage.getItem('cookapli.avatar'); return AVATARS.indexOf(a) >= 0 ? a : ''; } catch (e) { return ''; } }
  /* 21/12/2026 : photo de profil (Poelita+) : cookapli.photo = image réduite, gardée sur l'appareil ; affichée quand cookapli.avatar = « photo » */
  function photo() { try { return localStorage.getItem('cookapli.photo') || ''; } catch (e) { return ''; } }
  function photoOk() { return !window.CookFormules || CookFormules.actif('photoprofil'); }
  function photoOn() { try { return photoOk() && !!photo() && localStorage.getItem('cookapli.avatar') === 'photo'; } catch (e) { return false; } }
  function imgProfil() { return photoOn() ? '<img src="' + photo() + '" alt="">' : avatar() || '🧑‍🍳'; }
  window.CookAvatar = { lire: avatar, liste: AVATARS, photo: photo, photoActive: photoOn };
  function bdg(id) { return window.CookFormules ? CookFormules.badge(id) : ''; }
  var ICF = { vege: '🥕', vegan: '🌱', alcool: '🍇', sel: '🧂', gluten: '🌾', lait: '🥛', oeuf: '🥚', coque: '🌰', arachide: '🥜', poisson: '🐟', fruitsmer: '🦐' };
  var CSS = '.mo h2{margin:0 0 8px;font-size:1.25rem;color:#0b4f59;font-weight:900}.mo section{margin:0 0 14px;background:#fff;border-radius:18px;box-shadow:0 2px 8px rgba(15,107,120,.1);padding:14px}' +
    '.mo-chips{display:flex;flex-wrap:wrap;gap:8px}.mo-chip{border:2px solid #e3f6f8;background:#e3f6f8;color:#0b4f59;border-radius:99px;padding:8px 16px;font:inherit;font-weight:800;font-size:.95rem;cursor:pointer;min-height:44px}' +
    '.mo-chip[aria-pressed="true"]{background:#0f6b78;border-color:#0f6b78;color:#fff}' +
    '.mo-base{display:flex;align-items:center;gap:12px;background:#e3f6f8;border:2px solid #0f6b78;border-radius:16px;padding:10px 12px}.mo-base .mo-t b{color:#0b4f59}.mo-actif{flex:none;background:#0f6b78;color:#fff;border-radius:99px;padding:4px 12px;font-size:.85rem;font-weight:900}.mo-note{margin:10px 2px 2px;color:#3d5559;font-weight:700;font-size:.92rem}.mo-cr{display:block;margin:2px 0 1px}.mo-bientot .mo-l{cursor:default;opacity:.85}.mo-soon{flex:none;background:#0f6b78;color:#fff;border-radius:99px;padding:3px 10px;font-size:.8rem;font-weight:800}' +
    '.mo-inc-t{margin:14px 2px 8px;color:#0b4f59;font-weight:900;font-size:1.08rem}.mo-inc{list-style:none;margin:0;padding:0 2px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 14px;font-size:1rem;line-height:1.3;color:#14363b;font-weight:700}.mo-inc li{display:flex;gap:6px;align-items:flex-start}.mo-inc li::before{content:"✓";flex:none;color:#1f9d55;font-weight:900;font-size:1.05rem}@media (max-width:340px){.mo-inc{grid-template-columns:1fr}}' +
    '.mo h2 .cr{font-size:.85rem;vertical-align:2px}.mo-gris .mo-l{cursor:not-allowed;opacity:.5}.mo-gris .mo-c{cursor:not-allowed}' +
    '.mo-list{list-style:none;margin:0;padding:0 2px;display:flex;flex-direction:column}.mo-list li{border-bottom:1px solid rgba(15,107,120,.14)}.mo-list li:last-child{border-bottom:0}' +
    '.mo-l{display:flex;align-items:center;gap:12px;padding:10px 2px;cursor:pointer}.mo-i{flex:none;width:28px;text-align:center;font-size:1.25rem;line-height:1}' +
    '.mo-t{flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.2}.mo-t b{font-size:1.05rem;font-weight:800;color:#0b4f59;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.mo-t small{font-size:.86rem;color:#3d5559;font-weight:600}.mo-c{flex:none;width:26px;height:26px;margin:0;accent-color:#1f9d55;cursor:pointer}' +
    '.mo-avert{background:#fff6e0;border:1px solid #e9c44a;border-radius:14px;padding:10px 12px;font-size:.92rem;color:#3a2a00;margin:8px 0 0}' +
    '.mo section.mo-choix{background:#e3f6f8;border:2px solid #0f6b78}.mo-choix h3{margin:14px 2px 4px;font-size:1.08rem;font-weight:900;color:#0b4f59}.mo-choix .mo-reg h3{margin-top:22px}.mo-choix .mo-c{accent-color:#1f9d55}.mo-bientot .mo-t b{white-space:normal}' +
    '.mo-form{margin:0 2px 6px;color:#3d5559;font-weight:700}.mo-form b{color:#1f2a24}.mo-inc small{display:block;font-size:.86rem;font-weight:600;color:#3d5559}@media(max-width:699px){.mo-inc{grid-template-columns:minmax(0,1fr)}}' +
    '.mo-btns{display:grid;gap:10px}.mo-btn{display:flex;align-items:center;justify-content:center;min-height:48px;border:2px solid #0f6b78;border-radius:99px;background:#0f6b78;color:#fff;font:inherit;font-size:1.05rem;font-weight:800;cursor:pointer;text-decoration:none}' +
    '.mo-av{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px}.mo-av button{aspect-ratio:1;border:3px solid #e3f6f8;background:#e3f6f8;border-radius:50%;font-size:1.6rem;line-height:1;cursor:pointer;padding:0}.mo-av button[aria-pressed="true"]{border-color:#0f6b78;background:#fff;box-shadow:0 0 0 2px #fff inset}' +
    '.mo-i img{width:32px;height:32px;margin:-3px 0 0 -2px;border-radius:50%;object-fit:cover;display:block}.mo-ph{display:grid;gap:10px;margin-top:14px;justify-items:center}.mo-ph .mo-btn{width:100%}.mo-ph-t{margin:0;justify-self:start;color:#0b4f59;font-size:1.05rem}.mo-ph-r{width:96px;height:96px;padding:0;border:4px solid #e3f6f8;border-radius:50%;overflow:hidden;cursor:pointer;background:#e3f6f8}.mo-ph-r img{width:100%;height:100%;object-fit:cover;display:block}.mo-ph-r[aria-pressed="true"]{border-color:#0f6b78}' +
    '.mo-btn.alt{background:#fff;color:#0f6b78}.mo [hidden]{display:none!important}' +
    '#moToast{position:fixed;left:50%;bottom:calc(20px + env(safe-area-inset-bottom,0px));transform:translate(-50%,14px);width:min(520px,calc(100% - 32px));display:flex;align-items:center;gap:12px;background:#fff;color:#1f2a24;border:1px solid #d3e6ea;border-left:6px solid #0f6b78;border-radius:16px;padding:12px 14px;box-shadow:0 8px 24px rgba(0,0,0,.18);font-weight:700;opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;z-index:60}' +
    '#moToast.on{opacity:1;transform:translate(-50%,0);pointer-events:auto}#moToast::before{content:"✓";flex:none;width:28px;height:28px;border-radius:50%;background:#0f6b78;color:#fff;display:grid;place-items:center;font-weight:700}' +
    '#moToast>span{flex:1}#moToast button{flex:none;border:1px solid #0f6b78;background:#e3f6f8;color:#0b4f59;border-radius:99px;padding:6px 14px;font:inherit;font-size:.95rem;font-weight:700;cursor:pointer}';
  function style() { if (document.getElementById('moCss')) return; var s = document.createElement('style'); s.id = 'moCss'; s.textContent = CSS; document.head.appendChild(s); }
  function toast(m, annuler) {
    var t = document.getElementById('moToast'); if (!t) { t = document.createElement('div'); t.id = 'moToast'; t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite'); document.body.appendChild(t); }
    t.innerHTML = ''; var sp = document.createElement('span'); sp.textContent = m; t.appendChild(sp);
    if (annuler) { var b = document.createElement('button'); b.type = 'button'; b.textContent = 'Annuler'; b.onclick = function () { annuler(); t.classList.remove('on'); }; t.appendChild(b); }
    t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('on'); }, 4000);
  }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  /* couronne argent (Poelita+) ou or (Premium) sous le nom des futures options payantes (feuille de route, 01/12/2026) */
  function couronne(l, id) { var bd = window.CookFormules && id ? CookFormules.badge(id) : ''; if (bd) l.querySelector('small').insertAdjacentHTML('beforebegin', '<span class="mo-cr">' + bd + '</span>'); }
  function ligne(ic, titre, sous, coche, onchange, id) {
    var li = el('li'), l = el('label', 'mo-l', '<span class="mo-i" aria-hidden="true"></span><span class="mo-t"><b></b><small></small></span><input type="checkbox" class="mo-c">');
    l.querySelector('.mo-i').innerHTML = ic; l.querySelector('b').textContent = titre; l.querySelector('small').textContent = sous; couronne(l, id);
    var c = l.querySelector('input'); c.checked = coche; c.onchange = function () { onchange(c.checked); }; li.appendChild(l); return li;
  }
  function monter(box, opt) {
    opt = opt || {}; style();
    var A = window.CookAccueil, F = window.CookFiltres; if (!A || !box) return;
    /* rien n'est enregistré tant que l'utilisateur n'a rien touché : la vitrine reste la vitrine */
    var lu = A.lire(), vierge = !lu || !lu.choisi;
    var s = vierge ? A.neuf({}) : lu; if (vierge) s.choisi = false;
    box.classList.add('mo'); box.innerHTML = '';
    /* 13/12/2026 : Mon profil = tous les outils gratuits (détaillés en texte fin) ; seules options à cocher : Je débute, Petit budget,
       Équilibre alimentaire, puis les options Poelita+ et Premium (grisées si la formule de l'utilisateur ne les donne pas).
       Plus de rubrique « Bientôt disponible ». */
    var sa = el('section', null, '<h2>Ton avatar</h2><p class="mo-note" style="margin:0 2px 10px">Choisis l\'image de ton profil, elle s\'affiche en haut de chaque page.</p><div class="mo-av" role="group" aria-label="Choisis ton avatar"></div><div class="mo-ph"></div>');
    var sp = el('section', null, '<div class="mo-base"><span class="mo-i" aria-hidden="true">' + imgProfil() + '</span><span class="mo-t"><b>Mon profil</b><small>Tous les outils essentiels, prêts à cuisiner</small></span><span class="mo-actif">Actif</span></div><p class="mo-inc-t">Inclus dans ton profil :</p><ul class="mo-inc">' + INCLUS.filter(function (t) { return window.COOK_TACTILE !== false || TELEPHONE.indexOf(t[0]) < 0; }).map(function (t) { return '<li><span>' + t[0] + '<small>' + t[1] + '</small></span></li>'; }).join('') + '</ul>'),
      sc = el('section', null, '<h2>Options ' + bdg('plus') + '</h2><p class="mo-form">' + NOTE.plus + '</p><ul class="mo-list"></ul>'),
      sq = el('section', null, '<h2>Options ' + bdg('premium') + '</h2><p class="mo-form">' + NOTE.premium + '</p><ul class="mo-list"></ul>'),
      /* 30/12/2026 (Olivier) : tout ce qui se coche gratuitement dans UNE carte verte (style « Mon profil »), sous le profil standard */
      sf = el('section', 'mo-choix', '<h2>Choisis tes options personnalisées</h2><p class="mo-form">Ajoute les options qui te ressemblent. Tu peux en cocher plusieurs.</p><h3>Mes choix personnels</h3><ul class="mo-list mo-perso"></ul><div class="mo-reg"><h3>Régimes et allergies</h3><ul class="mo-list"></ul><p class="mo-avert"><b>⚠️ Allergies :</b> Poelita repère les ingrédients des recettes, mais ne connaît pas la composition exacte des produits que tu achètes (traces, bouillons, sauces…). Vérifie toujours les étiquettes.</p><p class="mo-avert"><b>🍇 Sans alcool :</b> le vin, la bière ou le rhum des recettes sont remplacés, et les recettes sans version sans alcool ne te sont plus proposées. Cela veut dire « sans alcool ajouté », pas zéro trace.</p><p class="mo-avert"><b>🧂 Sans sel ajouté :</b> le sel est retiré des recettes. Celles qui contiennent déjà un ingrédient salé (fromage, charcuterie, sauce soja…) sont rangées en dernier, avec un avertissement. Poelita ne connaît pas la teneur en sel des produits : vérifie les étiquettes. Cette option ne remplace pas un régime prescrit par un médecin.</p></div>'),
      bt = el('div', 'mo-btns');
    var AV = sa.querySelector('.mo-av');
    AVATARS.forEach(function (a, i) {
      var b = el('button'); b.type = 'button'; b.textContent = a; b.setAttribute('aria-label', 'Avatar ' + (i + 1)); b.setAttribute('aria-pressed', String(avatar() === a));
      b.onclick = function () { try { localStorage.setItem('cookapli.avatar', a); } catch (e) {}
        AV.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        sp.querySelector('.mo-base .mo-i').textContent = a; dessinerPhoto(); toast('Avatar choisi'); signal('avatar'); };
      AV.appendChild(b);
    });
    /* photo de profil : rond avec la photo, ajouter / changer / retirer */
    function dessinerPhoto() {
      var z = sa.querySelector('.mo-ph'), ph = photo(), on = photoOn(); z.textContent = '';
      function bouton(t, f, alt) { var b = el('button', 'mo-btn' + (alt ? ' alt' : '')); b.type = 'button'; b.textContent = t; b.onclick = f; z.appendChild(b); return b; }
      function choix(v) { try { if (v) localStorage.setItem('cookapli.avatar', v); else localStorage.removeItem('cookapli.avatar'); } catch (e) {}
        AV.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x.textContent === v)); }); sp.querySelector('.mo-base .mo-i').innerHTML = imgProfil(); dessinerPhoto(); signal('avatar'); }
      z.appendChild(el('p', 'mo-ph-t', '<b>Ou ta propre photo</b> ' + bdg('photoprofil')));
      if (!photoOk()) { z.appendChild(el('p', 'mo-note', 'Avec Poelita+ ou Premium.')); return; }
      if (ph) { var r = el('button', 'mo-ph-r', '<img src="' + ph + '" alt="">'); r.type = 'button'; r.setAttribute('aria-pressed', String(on)); r.setAttribute('aria-label', on ? 'Ta photo est affichée' : 'Afficher ta photo'); r.onclick = function () { choix('photo'); toast('Ta photo est affichée'); }; z.appendChild(r); }
      bouton(ph ? 'Changer ma photo' : '📸 Choisir une photo', function () {
        CookPhoto.choisir({ carre: 256 }).then(function (u) { if (!u) return; try { localStorage.setItem('cookapli.photo', u); } catch (e) { toast('Plus assez de place sur cet appareil'); return; } choix('photo'); toast('Ta photo est affichée'); },
          function () { toast("Cette photo n'a pas pu être lue"); });
      }, !!ph);
      if (ph) bouton('Retirer ma photo', function () { try { localStorage.removeItem('cookapli.photo'); } catch (e) {} choix(on ? '' : avatar()); toast('Photo retirée'); }, true);
      z.appendChild(el('p', 'mo-note', 'Ta photo reste sur ton appareil, elle ne nous est pas envoyée.'));
    }
    if (window.CookPhoto) dessinerPhoto();
    [sa, sp, sf, sc, sq, bt].forEach(function (x) { box.appendChild(x); });
    function signal(k) { if (opt.change) opt.change(k); }
    var ICO = { debutant: '👶', budget: '💶', equilibre: '⚖️' };
    function dessiner() {
      var P = sf.querySelector('ul.mo-perso'); P.textContent = '';
      A.OPTIONS.forEach(function (o) {
        P.appendChild(ligne(ICO[o.id] || '•', o.n, o.sub, !!s.options[o.id], function (v) {
          var avant = JSON.stringify(s); s.options[o.id] = v; s.choisi = true; vierge = false;
          if (!s.perso) s.blocs = A.preset('base', s.options); A.ecrire(s); dessiner();
          toast(v ? 'Option « ' + o.n + ' » ajoutée' : 'Option « ' + o.n + ' » retirée', function () { s = JSON.parse(avant); A.ecrire(s); dessiner(); signal('profil'); }); signal('profil');
        }));
      });
      [[sc, PAYANT.plus], [sq, PAYANT.premium]].forEach(function (g) {
        var ul = g[0].querySelector('ul'); ul.textContent = '';
        var inclus = DONNE[g[0] === sc ? 'plus' : 'premium'];
        inclus.slice(0, 1).forEach(donne); /* l'image de profil perso en premier, comme sur la vitrine */
        g[1].forEach(function (id) { var o = OUTILS[id], x = s.blocs.filter(function (y) { return y.id === id; })[0]; if (!o || !x) return;
          var ok = !window.CookFormules || CookFormules.actif(id);
          var li = ligne(o[0], o[1], o[2], ok && x.on, function (v) { x.on = v; s.perso = true; s.choisi = true; vierge = false; A.ecrire(s); toast(v ? "C'est noté. « " + o[1] + ' » est sur ton accueil' : "C'est noté. « " + o[1] + ' » est retiré de ton accueil'); signal('outil'); });
          if (!ok) { li.classList.add('mo-gris'); li.querySelector('input').disabled = true; }
          ul.appendChild(li); });
        inclus.slice(1).forEach(donne);
        function donne(b) {
          var ok = !window.CookFormules || CookFormules.actif(b[3]), li = el('li', ok ? '' : 'mo-gris'), l = el('div', 'mo-l', '<span class="mo-i" aria-hidden="true"></span><span class="mo-t"><b></b><small></small></span>' + (ok ? '<span class="mo-soon">Inclus</span>' : ''));
          l.style.cursor = 'default'; l.querySelector('.mo-i').textContent = b[0]; l.querySelector('b').textContent = b[1]; l.querySelector('small').textContent = b[2]; li.appendChild(l); ul.appendChild(li); }
        (BIENTOT[g[0] === sc ? 'plus' : 'premium'] || []).forEach(function (b) {
          var li = el('li', 'mo-bientot'), l = el('div', 'mo-l', '<span class="mo-i" aria-hidden="true"></span><span class="mo-t"><b></b><small></small></span><span class="mo-soon">Bientôt</span>');
          l.querySelector('.mo-i').textContent = b[0]; l.querySelector('b').textContent = b[1]; l.querySelector('small').textContent = b[2]; li.appendChild(l); ul.appendChild(li); });
      });
    }
    function filtres() { var rg = sf.querySelector('.mo-reg'); if (!F) { rg.hidden = true; return; } var ul = rg.querySelector('ul'), f = F.lire(); ul.textContent = '';
      F.LISTE.forEach(function (x) { ul.appendChild(ligne(ICF[x.id] || '•', x.n, x.d, f.indexOf(x.id) >= 0, function (v) { f = F.lire().filter(function (i) { return i !== x.id; }); if (v) f.push(x.id); F.ecrire(f); toast("C'est noté. Les propositions te ressemblent"); signal('filtre'); })); });
    }
    var voir = el('a', 'mo-btn', 'Voir mon accueil'); voir.href = './';
    if (opt.voir) voir.onclick = function (e) { e.preventDefault(); opt.voir(); };
    var reset = el('button', 'mo-btn alt', 'Réinitialiser les outils de mon accueil'); reset.type = 'button';
    reset.onclick = function () { var avant = JSON.stringify(s); s = A.neuf(s.options); A.ecrire(s); vierge = false; dessiner();
      toast('Les outils de ton accueil sont rétablis', function () { s = JSON.parse(avant); A.ecrire(s); dessiner(); signal('outil'); }); signal('outil'); };
    bt.appendChild(voir); bt.appendChild(reset);
    bt.appendChild(A.lienVitrine());
    dessiner(); filtres();
  }
  window.CookMesOutils = { monter: monter, toast: toast };
})();
