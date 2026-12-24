/* Poelita — quantités réalistes quand une recette est adaptée au nombre de portions (24/12/2026).
   CookQte.facteur(nom, lignes, k, pers) : une tarte, une quiche ou une tourte se prépare toujours ENTIÈRE (jamais ½ pâte) ;
     renvoie { k, parts, entier }.
   CookQte.ligne(t, k, id) : une ligne d'ingrédient pour la cuisine. Œufs, pâtes, gousses, feuilles… = nombres entiers ;
     légumes, fruits = ½ au minimum ; boîtes, pots, sachets = fractions simples (¼, ⅓, ½…) ; g, cl, cuillères = arrondis.
   CookQte.somme(lignes) : quantités à ACHETER, additionnées puis arrondies à l'unité entière. lignes = [{ t, k, id }] */
(function () {
  var FR = { '½': .5, '¼': .25, '¾': .75, '⅓': 1 / 3, '⅔': 2 / 3 };
  var NB = '(?:\\d+\\s*[½¼¾⅓⅔]|\\d+\\/\\d+|\\d+(?:[.,]\\d+)?|[½¼¾⅓⅔])';
  var RE = new RegExp('(^|[^a-zà-ÿœ\\d%])(' + NB + ')(?:(\\s*(?:à|-|–|ou|et)\\s*)(' + NB + '))?(\\s*)([a-zà-ÿœ]*)', 'i');
  var PATE = /p[âa]tes? (?:bris[ée]e|feuillet[ée]e|sabl[ée]e|à (?:tarte|pizza))/i, TARTE = /^(?:mini[- ])?(?:tartes?|quiches?|tatin|tourtes?|la tourte|pizzas?)\b/i;
  var MESURE = /^(?:g|gr|grs|grammes?|mg|kg|ml|cl|dl|l|litres?|c|cas|cac|cs|cc|càs|càc|cuil|cuill[eè]res?|cuiller[ée]es?|verres?|tasses?|cm|mm|min)$/i;
  var ENTIER = /^(?:\W*(?:petite?s?|grosse?s?|grande?s?|belles?|beaux?)\s+)*(?:oeufs?|œufs?|blancs? d['’](?:oeuf|œuf)|jaunes?|p[âa]tes?|disques?|gousses?|dents?|feuilles?|brins?|branches?|tranches?|pinc[ée]es?|pointes?|tours?|zestes?|tiges?|gouttes?|noix de|noisettes? de|clous?|b[âa]tons?|galettes?|tortillas?|saucisses?|escalopes?|c[ôo]tes?|cornichons?|olives?|graines?|portions?|dur)(?![a-zà-ÿœ])/i;
  var STOP = /^(?:de|d|du|des|en|à|au|aux|et|ou|pour|sans|avec|environ|selon|le|la|les|dans|sur|façon|type|si|c)$/i;
  var FIXE = /^(?:frais|gros|épais|radis|ananas|pois|anchois|maïs|noix|dos|os|jus|brebis|ras|très|plus|maison|nature|peu|surimi|mais|panais|farine|sucre|coco|poudre|demi)$/i;

  function nombre(s) {
    s = String(s).trim(); var m;
    if (FR[s] != null) return FR[s];
    if ((m = s.match(/^(\d+)\s*([½¼¾⅓⅔])$/))) return +m[1] + FR[m[2]];
    if ((m = s.match(/^(\d+)\/(\d+)$/))) return +m[2] ? m[1] / m[2] : NaN;
    return parseFloat(s.replace(',', '.'));
  }
  function ecrire(v) {
    var e = Math.floor(v + .001), r = v - e, g = '';
    if (r > .02) Object.keys(FR).some(function (c) { if (Math.abs(FR[c] - r) < .02) { g = c; return true; } return false; });
    if (r > .02 && !g) return String(Math.round(v * 100) / 100).replace('.', ',');
    return g ? (e ? e + ' ' + g : g) : String(e);
  }
  function rayon(id) { try { return typeof ING !== 'undefined' && ING[id] ? ING[id].r : ''; } catch (e) { return ''; } }
  function genre(unite, suite, id, avant) {
    if (/^\s*(?:oeufs?|œufs?)(?![a-zà-ÿœ])/i.test(avant)) return 'entier'; /* « Oeufs entiers : 3 » */
    if (MESURE.test(unite) || /^\W*(?:petite|grosse|bonne|belle)s?\s+cuill/i.test(suite)) return 'mesure';
    if (ENTIER.test(suite)) return 'entier';
    return rayon(id) === 'fl' ? 'fl' : 'autre';
  }
  function proche(v, L) { return L.reduce(function (a, b) { return Math.abs(b - v) < Math.abs(a - v) ? b : a; }); }
  function arrondir(v, g, unite) {
    if (g === 'mesure') {
      if (/^(?:kg|l|litres?|dl)$/i.test(unite)) return Math.max(.05, Math.round(v * 20) / 20);
      if (/^(?:g|gr|grs|grammes?|ml|cl|mg)$/i.test(unite)) return v >= 50 ? Math.round(v / 5) * 5 : v >= 10 ? Math.round(v) : Math.max(.5, Math.round(v * 2) / 2);
      return v >= 3 ? Math.round(v * 2) / 2 : Math.max(.25, Math.round(v * 4) / 4);
    }
    if (g === 'entier') return Math.max(1, Math.round(v));
    if (v >= 3) return Math.round(v);
    if (g === 'fl') return v < .75 ? .5 : Math.round(v);
    return v < 1 ? proche(v, [.25, 1 / 3, .5, 2 / 3, 1]) : Math.round(v * 2) / 2;
  }
  /* accord du ou des mots qui suivent le nombre (« 1 boîte », « 2 boîtes ») jusqu'au premier « de », « à », « ( »… */
  function accorder(suite, plur) {
    var fini = false;
    return suite.replace(/[a-zà-ÿœ-]+|[^a-zà-ÿœ-]+/gi, function (w) {
      if (fini) return w;
      if (!/[a-zà-ÿœ]/i.test(w)) { if (/[^\s]/.test(w)) fini = true; return w; }
      if (STOP.test(w)) { fini = true; return w; }
      if (FIXE.test(w) || /ement$/i.test(w)) return w;
      if (plur) {
        if (/^chou-fleur$/i.test(w)) return w.replace(/ou-fleur/i, 'oux-fleurs');
        return /[sxz]$/i.test(w) ? w : /(?:eau|chou)$/i.test(w) ? w + 'x' : w + 's';
      }
      if (/^choux-fleurs$/i.test(w)) return w.replace(/oux-fleurs/i, 'ou-fleur');
      return /(?:eaux|choux)$/i.test(w) ? w.slice(0, -1) : /[^s]s$/i.test(w) ? w.slice(0, -1) : w;
    });
  }
  function analyser(t, id) {
    t = String(t || ''); var m = RE.exec(t); if (!m) return null;
    var v = nombre(m[2]), w = m[4] ? nombre(m[4]) : null; if (isNaN(v)) return null;
    var fin = m.index + m[0].length - m[6].length;
    var a = { avant: t.slice(0, m.index) + m[1], v: v, w: w != null && w > v ? w : null, lien: m[3] || '', esp: m[5], unite: m[6], suite: t.slice(fin) };
    if (m[4] && a.w == null) return null; /* « 1 - 2 » incompréhensible : on ne touche à rien */
    a.g = genre(a.unite, a.suite, id, a.avant); return a;
  }
  function rendre(a, v, w) {
    var ref = a.w || a.v, nv = w || v, s = a.suite;
    if (!(a.g === 'mesure' && !/^(?:litres?|cuill|verre|tasse)/i.test(a.unite))) {
      if (nv < 2) s = accorder(s, false); else if (ref < 2 || !/^\S*s\b/i.test(s)) s = accorder(s, true);
      if (a.g !== 'mesure') s = s.replace(/^d(?:e\s+(?!\d)|['’]\s*)/i, ''); /* « ¼ d’oignon » → « ½ oignon » */
    }
    /* « 2 boîtes (environ 480 g égouttés) » : le poids total suit le nombre */
    if (a.g !== 'mesure') s = s.replace(/(\(\s*(?:environ\s*)?)(\d+(?:[.,]\d+)?)(\s*(?:g|ml|cl)\b)/i, function (m0, x, n, u) { var p = nombre(n) * v / a.v; return x + ecrire(arrondir(p, 'mesure', 'g')) + u; });
    /* « 0,15 L » → « 15 cl » */
    if (/^(?:l|litres?)$/i.test(a.unite) && v < 1 && !w && !/^[½¼¾⅓⅔]$/.test(ecrire(v))) return a.avant + Math.round(v * 100) + ' ' + a.suite.replace(/^\S+/, 'cl');
    return a.avant + ecrire(v) + (w && w > v ? a.lien + ecrire(w) : '') + a.esp + s;
  }
  function ligne(t, k, id) {
    if (!t || Math.abs(k - 1) < .001) return t;
    var a = analyser(t, id); if (!a) return t;
    return rendre(a, arrondir(a.v * k, a.g, a.unite), a.w ? arrondir(a.w * k, a.g, a.unite) : null);
  }
  function somme(L) {
    var G = {}, ordre = [];
    L.forEach(function (x) {
      var a = analyser(x.t, x.id), c;
      if (!a) { c = 't:' + x.t; if (!G[c]) { G[c] = { t: x.t }; ordre.push(c); } return; }
      var v = Math.abs(x.k - 1) < .001 ? (a.w || a.v) : arrondir((a.w || a.v) * x.k, a.g, a.unite);
      c = (a.avant + '#' + accorder(a.suite, false)).toLowerCase().replace(/[’']/g, "'").replace(/œ/g, 'oe').replace(/\s+/g, ' ').trim();
      if (!G[c]) { G[c] = { a: a, v: 0 }; ordre.push(c); }
      G[c].v += v;
    });
    return ordre.map(function (c) {
      var o = G[c]; if (!o.a) return o.t;
      var v = o.a.g === 'mesure' ? o.v : Math.max(1, Math.ceil(o.v - .05)), a = o.a;
      return rendre({ avant: a.avant.replace(/^\s*entre\s+/i, ''), v: a.w || a.v, w: null, lien: '', esp: a.esp, unite: a.unite, suite: a.suite, g: a.g }, v, null)
        /* « 1 ¼ kg » → « 1,25 kg » : la liste de courses additionne les poids (qte.js) */
        .replace(/(\d+) ([½¼¾⅓⅔])(?=\s*(?:kg|g|l|cl|dl|litres?)(?![a-zà-ÿœ]))/i, function (m, e, f) { return String(Math.round((+e + FR[f]) * 100) / 100).replace('.', ','); });
    });
  }
  function facteur(nom, lignes, k, pers) {
    var entier = TARTE.test(String(nom || '').trim()) || (lignes || []).some(function (t) { return PATE.test(t); });
    if (!entier) return { k: k, entier: false, parts: 0 };
    var n = Math.max(1, Math.ceil(k - .05));
    return { k: n, entier: true, n: n, parts: n * pers };
  }
  window.CookQte = { ligne: ligne, somme: somme, facteur: facteur };
})();
