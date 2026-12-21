/* Cookapli — « Mes recettes perso » (21/12/2026) : recettes privées de l'utilisateur, gardées sur son appareil, jamais envoyées.
   Définition unique, à charger AVANT ../friscan/livre.js (qui les ajoute aux recettes du Livre) ; saisie : ma-recette.html.
   localStorage : cookapli.recettesPerso = [{slug, n, cat, prep, cuis, pers, diff, veg, ing:[ligne], steps:[ligne], note, photo, t}]
                  cookapli.persoPhoto.<slug> = photo réduite (data:image/jpeg)
   Profil Gratuit : 5 recettes (choix du 21/12/2026) ; illimité en Cookapli+ et Premium (niveau « persoillimite » dans onglets.js).
   Évènement « cookapli-perso » sur window à chaque changement. */
(function () {
  if (window.CookPerso) return;
  var K = 'cookapli.recettesPerso', KP = 'cookapli.persoPhoto.', MAX_GRATUIT = 5;
  var CATS = ['Apéritif', 'Entrée', 'Plat', 'Accompagnement', 'Dessert', 'Biscuits'];
  function slugify(s) { return String(s || '').replace(/œ/gi, 'oe').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function liste() { try { var a = JSON.parse(localStorage.getItem(K) || '[]'); return Array.isArray(a) ? a.filter(function (r) { return r && r.slug && r.n; }) : []; } catch (e) { return []; } }
  function ecrire(l) { try { localStorage.setItem(K, JSON.stringify(l)); return true; } catch (e) { return false; } }
  function get(slug) { return liste().filter(function (r) { return r.slug === slug; })[0] || null; }
  function est(slug) { return /^perso-/.test(String(slug || '')); }
  function photo(r) { if (!r || !r.photo) return ''; try { return localStorage.getItem(KP + r.slug) || ''; } catch (e) { return ''; } }
  function illimite() { return !window.CookFormules || CookFormules.actif('persoillimite'); }
  function max() { return illimite() ? Infinity : MAX_GRATUIT; }
  function plein() { return liste().length >= max(); }
  function signal() { try { window.dispatchEvent(new CustomEvent('cookapli-perso')); } catch (e) {} }
  /* enregistre (nouvelle recette si r.slug est vide) ; img : data URL, '' = retirer la photo, undefined = inchangée.
     Réponse : {ok, slug, sansPhoto} ou {ok:false, plein|place} */
  function enregistrer(r, img) {
    var l = liste(), neuf = !r.slug, i = -1;
    if (neuf) { if (plein()) return { ok: false, plein: true }; r.slug = 'perso-' + (slugify(r.n).slice(0, 50) || 'recette') + '-' + Date.now().toString(36); }
    else l.forEach(function (x, k) { if (x.slug === r.slug) i = k; });
    var ancien = i >= 0 ? l[i] : null, sansPhoto = false;
    r.photo = !!(ancien && ancien.photo); r.t = ancien ? ancien.t : Date.now();
    if (img === '') { try { localStorage.removeItem(KP + r.slug); } catch (e) {} r.photo = false; }
    else if (img) { try { localStorage.setItem(KP + r.slug, img); r.photo = true; } catch (e) { sansPhoto = true; } }
    if (i >= 0) l[i] = r; else l.unshift(r);
    if (!ecrire(l)) { if (neuf) try { localStorage.removeItem(KP + r.slug); } catch (e) {} return { ok: false, place: true }; }
    signal(); return { ok: true, slug: r.slug, sansPhoto: sansPhoto };
  }
  function supprimer(slug) {
    if (!ecrire(liste().filter(function (r) { return r.slug !== slug; }))) return false;
    try { localStorage.removeItem(KP + slug); } catch (e) {}
    /* plus de cœur vers une recette qui n'existe plus */
    if (window.CookFavoris && CookFavoris.retirer) CookFavoris.retirer(slug);
    signal(); return true;
  }
  /* même format que les fiches du Livre : quantités, réserves, courses, calories, budget et chef marchent sans changement */
  function lignes(a) { return (a || []).map(function (t) { return /:\s*$/.test(t) ? { t: t, l: 1 } : { t: t }; }); }
  function mn(v) { return v ? v + ' min' : ''; }
  function fiche(r) {
    return { ing: lignes(r.ing), steps: lignes(r.steps), notes: r.note ? [{ t: r.note }] : [], cuisson: mn(r.cuis) || '0 min',
      m: { prep: mn(r.prep), cuisson: mn(r.cuis) || '0 min', pers: String(r.pers || ''), diff: r.diff || '' } };
  }
  function type(r) { return r.veg === 'vegan' ? 'Vegan' : r.veg ? 'Végétarien' : ''; }
  /* catégorie écrite comme dans le Livre (« Biscuit(s) », « Entrée(s) »…) */
  function cat(r, noms) { var k = slugify(r.cat).slice(0, 6); return (noms || []).filter(function (n) { return slugify(n).slice(0, 6) === k; })[0] || r.cat; }
  /* fiches du Livre + fiches perso, sans modifier l'objet reçu (il est aussi gardé dans le cache du Livre) */
  function avecFiches(f) { var o = {}, k; for (k in f) if (!est(k)) o[k] = f[k]; liste().forEach(function (r) { o[r.slug] = fiche(r); }); return o; }
  /* recettes au format du Livre (recettes/index.html) */
  function duLivre(noms) { return liste().map(function (r) { return { cat: cat(r, noms), name: r.n, type: type(r), region: '', link: '', img: photo(r), ia: '', veg: !!r.veg, vegan: r.veg === 'vegan', slug: r.slug, perso: 1 }; }); }
  /* vrai si ce nom est celui d'une recette perso : il ne doit partir ni dans les statistiques ni dans un commentaire */
  function estNom(n) { return !!n && liste().some(function (r) { return r.n === n; }); }
  window.CookPerso = { CATS: CATS, MAX_GRATUIT: MAX_GRATUIT, liste: liste, get: get, est: est, photo: photo, max: max, plein: plein, enregistrer: enregistrer,
    supprimer: supprimer, fiche: fiche, type: type, cat: cat, avecFiches: avecFiches, duLivre: duLivre, estNom: estNom };
})();
