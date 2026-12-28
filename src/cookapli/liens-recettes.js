/* Poelita — liens entre les recettes du Livre (26/12/2026). Partagé : une seule définition pour toute l'appli.
   1) PREPS : une ligne d'ingrédient qui cite une préparation (« 1 pâte brisée ») mène à sa recette.
   2) « Nom exact d'une recette » écrit entre guillemets « » dans une étape ou une note devient un lien.
   3) AVEC : « À servir avec », liste choisie à la main (goût d'Olivier), jamais devinée.
   Les textes des fiches ne changent pas : les phrases lues par les chefs non plus.
   Une recette absente du Livre n'est jamais proposée (voir la fonction « livre » passée par la page). */
(function () {
  var norm = function (s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/œ/g, 'oe').replace(/[’`]/g, "'").toLowerCase(); };
  /* si = ce que dit la ligne ; vers = recette ; vegan = recette pour une fiche vegan (absent : même recette, null : pas de lien) */
  var PREPS = [
    { si: /\bpates? brisees?\b/, vers: 'pate-brisee', vegan: 'pate-brisee-vegan' },
    { si: /\bpates? sablees?\b/, vers: 'pate-sablee', vegan: 'pate-sablee-vegan' },
    { si: /\bpates? a pizza\b/, vers: 'pate-a-pizza' },
    { si: /\bpates? a choux?\b/, vers: 'pate-a-choux', vegan: null },
    { si: /\bpates? de pistaches?\b/, vers: 'pate-de-pistache-maison' },
    { si: /\bcreme patissiere\b/, vers: 'creme-patissiere', vegan: null },
    { si: /\blemon curd\b/, vers: 'lemon-curd', vegan: null },
    { si: /\bpesto\b/, vers: 'pesto', vegan: null },
    { si: /\bbechamel\b/, vers: 'sauce-bechamel-mornay', vegan: null },
    { si: /\bmayonnaise\b/, vers: 'sauce-allegee-aux-ufs-type-mayonnaise', vegan: null },
    { si: /\btahini?\b/, vers: 'tahini-maison-puree-de-sesame' },
    { si: /\btomates sechees\b/, vers: 'tomates-sechees' },
    { si: /\bde ratatouille\b/, vers: 'ratatouille-provencale' }
  ];
  /* préparation citée seulement dans une étape : fiche -> mot de l'étape -> recette (à la main) */
  var ETAPES = { 'gateau-foret-noire': [{ si: /\bgenoise\b/, vers: 'genoise-au-chocolat' }] };
  /* liens faux malgré la règle : la mayonnaise allégée ne remplace pas 250 g de mayonnaise dans une mousse qui doit prendre */
  var SAUF = { 'mousse-de-thon': ['sauce-allegee-aux-ufs-type-mayonnaise'] };

  var HV = 'haricots-verts-a-l-ail', BRO = 'brocoli-saute-a-l-ail-sauce-soja', CF = 'chou-fleur-roti-aux-epices', RAT = 'ratatouille-provencale',
    PPD = 'puree-de-patate-douce', PPS = 'poelee-de-patates-douces-sautees', FRI = 'frites-de-patates-douces-croustillantes', ROE = 'galettes-de-pommes-de-terre-roesti',
    GPT = 'gateau-de-pommes-de-terre', END = 'poelee-d-hiver-aux-endives-pommes-de-terre-et-carottes', PF = 'pates-fraiches', GNO = 'gnocchis-poeles-au-parmesan',
    BC = 'beurre-citronne-maison', SA = 'sauce-anglaise', CB = 'creme-au-beurre', GC = 'glacage-chocolat', GP = 'glacage-gourmand-a-la-pistache', CP = 'creme-patissiere', LC = 'lemon-curd',
    /* 27/12/2026 : accompagnements vegan sans gluten */
    LEG = 'legumes-mediterraneens-rotis', GRE = 'pommes-de-terre-grenaille-au-romarin', SQ = 'salade-de-quinoa-aux-legumes-frais', PCF = 'puree-de-chou-fleur',
    HVA = 'haricots-verts-a-l-ail-et-aux-amandes', CAR = 'carottes-roties-au-cumin-et-au-sirop-d-erable', MIL = 'millet-aux-herbes-fraiches', PCG = 'pois-chiches-grilles-au-paprika', POT = 'potimarron-roti-au-thym-et-aux-graines-de-courge',
    GD = 'gratin-dauphinois'; /* 28/12/2026 */
  var AVEC = {
    /* viandes et volailles */
    'coq-au-vin-simone': [PF, GPT],
    'blanquette-de-veau': [PF, PCF],
    'b-uf-bourguignon': [PF, GRE, GD],
    'filet-mignon-en-croute-sauce-st-agur': [HV, END],
    'saute-de-porc-aux-petits-pois-et-carottes': [GPT],
    'emince-de-dinde-a-la-creme-et-aux-champignons': [PF, HV],
    'escalopes-de-dinde-panees-aux-herbes': [RAT, FRI],
    'roules-de-dinde-farcis-aux-epinards-et-au-fromage': [RAT, GNO],
    'filet-de-porc-aux-abricots-et-au-romarin': [PPD, HV],
    'magret-de-canard-aux-cerises': [PPD, HV, GRE, GD],
    'magret-de-canard-a-la-sauce-aux-framboises': [PPD, HV],
    'magret-de-canard-aux-poires-et-au-vinaigre-balsamique': [PPD, HV, POT],
    'filet-mignon-de-porc-aux-poires-et-au-miel': [GPT, HV],
    'filet-mignon-de-porc-aux-pommes-et-a-la-moutarde': [HV, ROE, GD],
    'poulet-cremeux-au-citron-et-a-l-ail': [HV, PPS],
    'filets-de-poulet-aux-abricots-et-au-miel': [HV],
    'filets-de-poulet-aux-cerises-et-au-thym': [HV],
    'filets-de-poulet-aux-clementines-et-au-miel': [BRO],
    'emince-de-poulet-a-l-orange-et-aux-epices': [CF, BRO],
    'poulet-roti-aux-pommes-oignons-et-romarin': [END, HV, GRE, GD],
    'poulet-a-la-creme-aux-epinards-et-aux-champignons': [PF],
    'poulet-a-la-creme-aux-asperges-et-aux-champignons': [PF],
    'filet-de-poulet-aux-crosnes-et-a-la-creme': [PF],
    'poulet-a-la-feta-et-aux-olives-facon-mediterraneenne': [RAT, LEG],
    'poulet-gratine-a-la-mozzarella-et-aux-tomates': [HV, GNO],
    'roti-de-porc-au-celeri-rave-et-aux-carottes': [GPT, GD],
    'cotes-de-porc-a-la-moutarde': [HV, GPT, PCF, GD],
    'steak-poele-et-haricots-verts': [FRI, GD],
    'hamburger-maison': [FRI, 'salade-coleslaw', 'sauce-bbq'],
    /* poissons et fruits de mer */
    'cassolette-de-noix-de-saint-jacques-et-fruits-de-mer': [PPD, HV],
    'fricassee-de-crevettes-au-curry-poivrons-ail-et-gingembre': ['riz-cantonnais'],
    'crevettes-a-l-ail-et-au-persil': [PF, BRO],
    'moules-marinieres': [FRI],
    'saumon-au-four-et-haricots-verts-a-l-ail': [BC, PPD],
    'saumon-en-papillote-aux-legumes-et-au-citron': [BC, PPD],
    'saumon-poele-au-citron': [BC, HV, HVA],
    'paves-de-saumon-au-miel-et-a-la-moutarde': [HV, CF],
    'pave-de-saumon-aux-fraises-et-citron-vert': [HV],
    'saumon-roti-aux-clementines-et-au-gingembre': [BRO, CAR],
    'saumon-roti-au-pamplemousse-et-a-l-aneth': [HV],
    'cabillaud-au-citron-aux-herbes-et-aux-legumes-rotis': [BC, PPD],
    'poisson-blanc-au-citron': [BC, HV, PPD],
    /* végétarien et vegan */
    'petites-galettes-croustillantes-de-lentilles': [RAT, CF],
    'galettes-de-quinoa-a-la-mache-et-aux-pois-chiches': [RAT, LEG, CAR],
    'galettes-de-chataignes-et-lentilles': [RAT, PCF, POT],
    'boulettes-vegetariennes-au-pain-rassis': [RAT, HV],
    'omelette-au-fromage': [RAT, ROE],
    'omelette-epinards-chevre': [ROE],
    'omelette-roulee-aux-epinards-et-feta': [RAT],
    'ufs-brouilles-aux-champignons': [ROE],
    'hamburger-de-crudites-pois-chiches-et-fromage-frais': [FRI],
    'haricots-blancs-mijotes-a-la-provencale': [GRE, MIL],
    'wok-de-legumes-tofu-et-sauce-cacahuete': [MIL],
    'aubergines-roties-aux-pois-chiches-et-tahini': [MIL, SQ],
    'champignons-farcis-aux-lentilles-et-aux-noix': [GRE, PCF],
    'bourguignon-de-champignons-et-tofu-fume-au-vin-rouge': [GRE, PCF],
    'tajine-de-legumes-abricots-et-pois-chiches': [MIL],
    'curry-vegetalien-de-haricots-verts-et-pois-chiches': [MIL],
    'veloute-de-carottes-au-gingembre': [PCG],
    'veloute-de-chou-fleur-au-lait-de-coco-et-curry': [PCG],
    /* préparations et desserts */
    'pates-fraiches': ['pesto', 'pesto-vert-de-queues-de-fraises'],
    'pate-a-crepes': [LC],
    'pate-a-choux': [CP, 'glacage-choux'],
    'pate-sablee': [LC, CP],
    'genoise': [CB, GP, GC],
    'genoise-au-chocolat': [CB, GC],
    'cake-aux-pistaches': [GP],
    'gateau-au-chocolat-minute-micro-ondes': [SA],
    'fondant-au-chocolat-noir-express-et-c-ur-coulant': [SA],
    'c-urs-coulants-au-chocolat-corse': [SA]
  };
  var texte = function (x) { return typeof x === 'string' ? x : (x && x.t) || ''; };
  var estVegan = function (r, t) { return !!(r && r.vegan) || /\b(?:vegan|vegetale?s?)\b/.test(norm(t)); };

  /* ligne d'ingrédient -> slug de la préparation, ou '' */
  function ingredient(r, t, livre) {
    var n = norm(t), p = PREPS.filter(function (x) { return x.si.test(n); })[0]; if (!p) return '';
    var v = estVegan(r, t) && 'vegan' in p ? p.vegan : p.vers;
    return v && v !== r.slug && (SAUF[r.slug] || []).indexOf(v) < 0 && livre(v) ? v : '';
  }
  /* étape -> slug d'une préparation citée (table ETAPES), ou '' */
  function etape(r, t, livre) {
    var n = norm(t), e = (ETAPES[r.slug] || []).filter(function (x) { return x.si.test(n); })[0];
    return e && livre(e.vers) ? e.vers : '';
  }
  /* « À servir avec » : slugs présents dans le Livre */
  function avec(r, livre) { return (AVEC[r.slug] || []).filter(function (s) { return s !== r.slug && livre(s); }); }
  /* met en lien les « Noms exacts » d'un élément déjà rempli ; parNom(nom) -> slug ou '' ; lien(slug, texte) -> <a> */
  function guillemets(p, r, parNom, lien) {
    var t = p.textContent, re = /«\s*([^»]+?)\s*»/g, m, i = 0, L = [];
    while ((m = re.exec(t))) { var s = parNom(m[1]); if (!s || s === r.slug) continue; var d = m.index + m[0].indexOf(m[1]);
      L.push(document.createTextNode(t.slice(i, d)), lien(s, m[1])); i = d + m[1].length; }
    if (!L.length) return p;
    L.push(document.createTextNode(t.slice(i))); p.textContent = ''; L.forEach(function (x) { p.appendChild(x); }); return p;
  }
  window.CookLiensRecettes = { ingredient: ingredient, etape: etape, avec: avec, guillemets: guillemets, PREPS: PREPS, AVEC: AVEC, ETAPES: ETAPES };
})();
