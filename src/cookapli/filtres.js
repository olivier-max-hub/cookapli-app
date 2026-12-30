/* Poelita — préférences alimentaires (partagé par l'accueil, Friscan et le Livre de recettes).
   Réglage gardé sur le téléphone (localStorage « cookapli.filtres »), choisi dans perso.html.
   Le repérage se fait à partir des ingrédients des recettes. Il est volontairement prudent
   (une recette douteuse est écartée), mais il ne remplace pas la lecture des étiquettes. */
(function () {
  var CLE = 'cookapli.filtres';
  var LISTE = [
    { id: 'vege', n: 'Végétarien', court: 'végétarien', g: 'regime', d: 'Sans viande ni poisson' },
    { id: 'vegan', n: 'Végan', court: 'végan', g: 'regime', d: 'Aucun produit animal (ni lait, ni œufs, ni miel)' },
    { id: 'alcool', n: 'Sans alcool', court: 'sans alcool', g: 'regime', d: 'Vin, bière, rhum… remplacés dans les recettes' },
    { id: 'sel', n: 'Sans sel ajouté', court: 'sans sel ajouté', g: 'regime', d: 'Sel retiré, herbes, épices ou citron à la place' },
    { id: 'gluten', n: 'Sans gluten', court: 'sans gluten', g: 'allergie', d: 'Blé, seigle, orge, pâtes, pain…' },
    { id: 'lait', n: 'Sans lait', court: 'sans lait', g: 'allergie', d: 'Lait, beurre, crème, fromage, yaourt…' },
    { id: 'oeuf', n: 'Sans œufs', court: 'sans œufs', g: 'allergie', d: 'Œufs, mayonnaise, meringue, brioche…' },
    { id: 'coque', n: 'Sans fruits à coque', court: 'sans fruits à coque', g: 'allergie', d: 'Noix, amandes, noisettes, pistaches…' },
    { id: 'arachide', n: 'Sans arachides', court: 'sans arachides', g: 'allergie', d: 'Cacahuètes, huile d\'arachide…' },
    { id: 'poisson', n: 'Sans poisson', court: 'sans poisson', g: 'allergie', d: 'Saumon, thon, cabillaud, anchois…' },
    { id: 'fruitsmer', n: 'Sans fruits de mer', court: 'sans fruits de mer', g: 'allergie', d: 'Crevettes, moules, crabe, huîtres, calamars…' }
  ];
  function norm(s) {
    return ' ' + String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
      .replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/[’'`\-_]/g, ' ').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ') + ' ';
  }
  function re(mots) { return new RegExp(' (?:' + mots.join('|') + ')'); }
  /* produits de la mer */
  var POISSON = ['poisson', 'saumon', 'thon', 'cabillaud', 'colin', 'merlu', 'lieu', 'dorade', 'daurade', 'bar ', 'loup de mer', 'sole', 'truite', 'sardine', 'maquereau', 'hareng', 'anchois', 'morue', 'haddock', 'eglefin', 'lotte', 'raie', 'turbot', 'fletan', 'espadon', 'tilapia', 'perche', 'sandre', 'brochet', 'carpe', 'rouget', 'saint pierre', 'merlan', 'surimi', 'oeufs? de lump', 'tarama', 'nuoc mam', 'sauce poisson', 'sauce de poisson', 'fumet de poisson', 'bonite', 'dashi', 'anguille', 'limande', 'rascasse', 'plie ', 'congre', 'caviar(?! d aubergine| de legume| vegeta)'];
  var FDM = ['crevette', 'gambas', 'langoustine', 'homard', 'langouste', 'crabe', 'tourteau', 'ecrevisse', 'moule', 'huitre', 'palourde', 'saint jacques', 'st jacques', 'noix de saint', 'petoncle', 'bulot', 'bigorneau', 'calamar', 'calmar', 'encornet', 'seiche', 'poulpe', 'oursin', 'praire', 'crustace', 'coquillage', 'fruits? de mer'];
  var MER = POISSON.concat(FDM);
  var VIANDE = ['viande', 'boeuf', 'veau', 'porc', 'cochon', 'agneau', 'mouton', 'chevreau', 'cheval', 'gibier', 'chevreuil', 'sanglier', 'lapin', 'lievre', 'poulet', 'poule ', 'poularde', 'chapon', 'coquelet', 'pintade', 'dinde', 'dindonneau', 'canard', 'oie ', 'caille', 'pigeon', 'volaille', 'magret', 'foie', 'foies', 'gesier', 'rognon', 'jambon', 'lardon', 'lard ', 'bacon', 'pancetta', 'coppa', 'speck', 'chorizo', 'saucisse', 'saucisson', 'merguez', 'chipolata', 'andouille', 'boudin', 'rillette', 'pate de foie', 'pate de campagne', 'pate en croute', 'steak', 'escalope', 'cote de', 'cotes de', 'cotelette', 'gigot', 'epaule', 'filet mignon', 'roti(?!es| aux| au )', 'entrecote', 'bavette', 'onglet', 'paleron', 'jarret', 'joue de', 'queue de boeuf', 'osso', 'blanc de poulet', 'cuisse', 'aiguillette', 'chair a saucisse', 'gelatine', 'saindoux', 'graisse de canard', 'graisse d oie', 'bouillon de boeuf', 'bouillon de volaille', 'bouillon de poule', 'fond de veau', 'fond de volaille', 'cube de volaille', 'kebab', 'nugget', 'knack', 'strasbourg', 'mortadelle', 'bresaola', 'serrano', 'prosciutto', 'parme '];
  var LAIT = ['lait(?!ue|ance| de coco| coco| d amande| de soja| soja| d avoine| de riz| de chanvre| vegetal| de noisette| de cajou)', 'laitage', 'lactose', 'beurre(?! de cacahuete| d arachide| de coco| d amande| de cacao| de noisette| vegeta)', 'creme(?!u| de coco| coco| vegetale| de soja| soja| d avoine| de riz| d amande| de marron| de cassis| de balsamique| de sesame| de tartre)', 'creme fraiche', 'chantilly', 'fromages?(?! vegeta)', 'yaourts?(?! vegeta| de soja| soja| au soja| de coco| coco)', 'yogourt', 'skyr', 'kefir', 'petit suisse', 'faisselle', 'ricotta(?! vegeta| de tofu)', 'mascarpone(?! vegeta)', 'mozzarella(?! vegeta)', 'burrata', 'parmesan(?! vegeta)', 'parmigiano', 'grana', 'pecorino', 'emmental', 'gruyere', 'comte', 'beaufort', 'cheddar', 'gouda', 'edam ', 'mimolette', 'raclette', 'reblochon', 'tomme', 'cantal', 'saint nectaire', 'camembert', 'brie', 'coulommiers', 'munster', 'maroilles', 'roquefort', 'bleu d', 'gorgonzola', 'feta(?! vegeta)', 'chevre', 'saint moret', 'boursin', 'kiri', 'vache qui rit', 'cancoillotte', 'halloumi', 'cottage', 'quark', 'fromage blanc', 'bechamel(?! vegeta)', 'ghee', 'lait concentre', 'dulce de leche', 'caramel au beurre', 'ganache', 'brioche', 'croissant', 'gratine', 'pates? feuilletee(?! veg)', 'pates? brisee(?! veg| ou feuilletee veg)', 'pates? sablee(?! veg)', 'chocolat au lait', 'chocolat blanc',
    /* 24/12/2026 (allergie « Sans lait ») : autres fromages et produits du commerce qui en contiennent souvent */
    'fourme', 'ossau', 'etorki', 'morbier', 'abondance', 'vacherin', 'saint agur', 'st agur', 'saint marcellin', 'saint felicien', 'pelardon', 'crottin', 'epoisses', 'livarot', 'neufchatel', 'provolone', 'scamorza', 'stracciatella', 'manchego', 'mornay', 'philadelphia', 'st moret', 'carre frais', 'babeurre', 'panna cotta', 'tzatziki', 'nutella', 'pate a tartiner', 'ravioli', 'tortellini', 'quenelle', 'cordons? bleus?', 'pains? de mie', 'pains? (?:a |de |pour )?hamburger', 'buns?', 'pains? viennois', 'biscuits?(?! vegeta)', 'sables ', 'boules? de glace(?! vegeta)', 'glace a la vanille'];
  var OEUF = ['oeufs?(?! de lump| de truite| de saumon)', 'blancs en neige', 'mayonnaise(?! veg)', 'mayo ', 'aioli', 'meringue', 'brioche', 'pates? fraiche', 'tagliatelle', 'lasagne', 'cannelloni', 'ravioli', 'tortellini', 'gnocchi', 'quenelle', 'nouilles?(?! de riz| riz| soba| udon| de sarrasin)', 'biscuits?(?! vegeta)', 'boudoir', 'gateaux? cuill', 'gateaux? a la cuill', 'genoise', 'macaron', 'madeleine', 'guimauve', 'nougat', 'creme anglaise', 'creme patissiere(?! veg)', 'flan', 'quiche', 'cordons? bleus?', 'pains? (?:a |de |pour )?hamburger', 'buns?', 'pains? viennois', 'boules? de glace(?! vegeta)', 'glace a la vanille'];
  var GLUTEN = ['fonds? (?:de |d )?(?:veau|volaille|boeuf|canard|gibier|legumes?)', 'fumet', 'saucisse', 'chipolata', 'merguez', 'knack', 'cervelas', 'boudin', 'andouille', /* 30/12/2026 : fonds, fumets et saucisses du commerce : souvent du blé, comme le bouillon ; acceptés si « sans gluten » est écrit */ 'farine(?! de riz| de mais| de sarrasin| de pois chiche| de chataigne| de coco| d amande| de lentille| de quinoa| sans gluten| de millet)', 'ble ', 'ble$', 'froment', 'epeautre', 'seigle', 'orge', 'avoine', 'kamut', 'triticale', 'seitan', 'pates?(?! d amande| de fruit| de pistache| de curry| de piment| de tomate| de sesame| de cacahuete| a tartiner)', 'spaghetti', 'tagliatelle', 'penne', 'fusilli', 'farfalle', 'macaroni', 'coquillette', 'linguine', 'lasagne', 'ravioli', 'gnocchi', 'tortellini', 'cannelloni', 'vermicelle', 'nouille', 'udon', 'ramen', 'semoule', 'couscous', 'boulgour', 'bulgur', 'pain', 'baguette', 'brioche', 'croissant', 'chapelure', 'panure', 'biscotte', 'crouton', 'biscuit', 'speculoos', 'boudoir', 'gateaux? cuill', 'biscuits? a la cuill', 'bun', 'buns', 'muffin anglais', 'genoise', 'pate brisee', 'pate feuilletee', 'pate sablee', 'pate a pizza', 'feuille de brick', 'brick', 'filo', 'tortilla', 'wrap', 'galette de ble', 'crepe', 'blini', 'gaufre', 'biere', 'sauce soja', 'soja sauce', 'tamari', 'roux', 'bechamel', 'levure de biere', 'bouillon cube', 'cube de bouillon', 'cubes? de volaille', 'cubes? de legumes', 'bouillon'];
  var COQUE = ['noix(?! de coco| de muscade| de saint| de st| de beurre| de veau| d entrecote)', 'cerneaux', 'amande', 'noisette', 'pistache', 'cajou', 'pecan', 'macadamia', 'noix du bresil', 'praline', 'pralin', 'nougat', 'frangipane', 'massepain', 'gianduja', 'nutella', 'pate a tartiner', 'pignon', 'fruits secs', 'fruits a coque', 'amaretto', 'orgeat', 'lait d amande', 'poudre d amande'];
  var ARACHIDE = ['arachide', 'cacahuete', 'cacahouete', 'beurre de cacahuete', 'peanut', 'sate', 'satay', 'huile d arachide'];
  var ANIMAL = ['miel', 'gelatine', 'colle de poisson', 'saindoux', 'suif', 'presure', 'cochenille'];
  /* 24/12/2026 : sauces et pâtes toutes faites qui cachent un allergène (pâte de curry thaïe = crevettes, sauce nems et Worcestershire = poisson) */
  var CACHE_POISSON = ['sauces? nems?', 'sauces? pour nems?', 'worcester'], PATE_CURRY = ['pate de curry', 'curry rouge', 'curry vert'];
  GLUTEN.push('surimi', 'worcester', 'levure maltee', 'malt ', 'panko', 'crackers?', 'gressin', 'pita ', 'pitas', 'naan', 'focaccia', 'ciabatta', 'bretzel', 'teriyaki', 'hoisin', 'orzo', 'rigatoni', 'viennois', 'toast', 'muesli', 'granola');
  COQUE.push('pesto', 'muesli', 'granola', 'fruits? a coques?');
  ARACHIDE.push('huile (?:de |pour )?(?:la )?friture');
  LAIT.push('pesto(?! veg| de fane)'); FDM.push('surimi', 'sauce d huitre'); OEUF.push('surimi'); VIANDE.push('palette ');
  MER = POISSON.concat(FDM, CACHE_POISSON);
  /* 26/12/2026 : alcool ajouté dans une recette. Vinaigres, levure de bière et produits « sans alcool » : voir sansAlcool() ; versions sans alcool : sansalcool.js */
  var ALCOOL = ['vins? ', 'alcools? ', 'bieres? ', 'cidres? ', 'rhums? ', 'cognac', 'armagnac', 'calvados', 'kirsch', 'porto ', 'madere', 'marsala', 'vermouth', 'martini ', 'xeres', 'sherry', 'champagne', 'cremant', 'prosecco', 'grand marnier', 'cointreau', 'triple sec', 'curacao', 'amaretto', 'limoncello', 'liqueurs? ', 'eaux? de vie', 'whisk', '(?:cl|ml|soupe|cafe|au) (?:de )?bourbon ', 'vodka', 'gin ', 'tequila', 'pastis ', 'ricard ', 'ouzo', 'sake ', 'mirin ', 'riesling', 'sylvaner', 'gewurztraminer', 'pinot ', 'muscadet', 'chardonnay', 'beaujolais', 'pommeau', 'schnaps', 'chartreuse', 'baileys', 'kahlua', 'sangria', 'marc de '];
  function sansAlcool(t) {
    return t.replace(/ (?:vinaigres?|vinaire) (?:balsamique )?(?:de |d |au |aux )(?:vin |cidre |alcool |xeres |champagne |riz |jerez )(?:(?:blanc|rouge|rose|vieux) )?/g, ' vinaigre ').replace(/ vinaigre ou (?:de )?(?:cidre|vin(?: blanc| rouge)?|xeres) /g, ' vinaigre ').replace(/ levure de biere /g, ' levure ')
      .replace(/ (?:vins?|bieres?|cidres?|rhum|champagne)(?: (?:blanc|rouge|rose|blonde|brune|ambree|petillant))? sans alcool /g, ' ').replace(/ sans alcool /g, ' ');
  }
  /* 28/12/2026 : option « Sans sel ajouté » (versions sans sel : sanssel.js). SALES = ingrédients salés par nature : la recette reste en dernier
     dans le Livre avec un avertissement, jamais proposée d'office. A_CHOISIR = produits qui existent sans sel ajouté : simple conseil.
     Lu ligne par ligne ; un ingrédient facultatif ne compte pas. Fromages peu salés (fromage blanc, ricotta, mascarpone…) : non comptés. */
  var SALES = [
    ['de la charcuterie ou de la viande salée', ['jambon', 'lardon', 'lard ', 'bacon', 'pancetta', 'coppa', 'speck', 'chorizo', 'saucisse', 'saucisson', 'merguez', 'chipolata', 'andouille', 'boudin', 'rillettes?', 'bresaola', 'serrano', 'prosciutto', 'knack', 'mortadelle', 'chair a saucisse', 'poitrine (?:de porc )?(?:fumee|salee)', '[a-z]+ (?:de porc )?demi sel', '(?:palette|travers|echine|jambonneau|magret|filet)s? (?:de [a-z]+ )?fumee?s?', 'poulet fume', 'dinde fumee', 'confits? de canard', 'pate de campagne', 'pate en croute', 'nuggets?', 'cordons? bleus?']],
    ['du poisson fumé ou salé', ['(?:saumon|truite|hareng|maquereau|thon|poisson)s? fumee?s?', 'saumon frais et fume', 'haddock', 'anchois', 'morue', 'tarama', 'oeufs? de (?:lump|truite|saumon)', 'surimi']],
    ['des coquillages ou des crustacés', ['huitre', 'moules? (?:de |fraiche|decortique|surgele)', 'moules $', 'crevette', 'gambas', 'langoustine', 'crabe', 'coques? (?:fraiche|surgele)', 'palourde', 'bulot', 'fruits? de mer']],
    ['du fromage', ['fromages?(?! blanc)', 'parmesan', 'parmigiano', 'grana ', 'pecorino', 'emmental', 'gruyere', 'comte ', 'beaufort', 'cheddar', 'gouda', 'edam ', 'mimolette', 'raclette', 'reblochon', 'tomme ', 'cantal', 'saint nectaire', 'camembert', 'brie ', 'coulommiers', 'munster', 'maroilles', 'roquefort', 'bleu d', 'gorgonzola', 'feta ', 'chevre(?! ou brebis)', 'saint moret', 'st moret', 'boursin', 'kiri ', 'vache qui rit', 'halloumi', 'mozzarella', 'burrata', 'fourme', 'morbier', 'vacherin', 'saint agur', 'st agur', 'provolone', 'scamorza', 'manchego', 'philadelphia', 'carre frais']],
    ['une sauce ou une pâte salée (soja, poisson, curry…)', ['sauces? (?:de )?soja', 'soja sauce', 'tamari', 'nuoc mam', 'sauces? (?:de )?poisson', 'sauces? d ?huitre', 'sauces? huitre', 'teriyaki', 'worcester', 'sauces? (?:pour )?nems?', 'miso', 'hoisin', 'pate de curry', 'algue nori']],
    ['des olives, des câpres, des cornichons ou du pesto', ['olives? (?:noire|verte|denoyautee|de kalamata|kalamata)', 'olives $', 'capres?', 'cornichon', 'pickles', 'tapenade', 'pesto']],
    ['de la choucroute', ['choucroute']],
    ['des biscuits apéritifs', ['chips', 'bretzels? sale', 'cacahuetes? salee', 'crackers?']]];
  var A_CHOISIR = [
    ['le bouillon', ['bouillon', 'fonds? de (?:veau|volaille)', 'fumet']], ['les conserves', ['(?:en |de )?conserves? ', 'en boites? ', 'boites? de']],
    ['le concentré de tomate', ['concentre de tomates?']], ['la moutarde', ['moutarde']], ['la mayonnaise', ['mayonnaise']], ['le ketchup', ['ketchup']],
    ['le pain', ['pains?(?! d epice)', 'baguette', 'chapelure', 'biscotte', 'buns? ', 'toasts?', 'tortillas? ', 'croutons?']],
    ['la pâte à tarte', ['pates? (?:feuilletee|brisee|a pizza)', 'feuilles? de brick', 'pate filo']], ['les gnocchis', ['gnocchi']], ['le tofu fumé', ['tofu fume']],
    ['les cacahuètes', ['cacahuete']]];
  SALES.concat(A_CHOISIR).forEach(function (x) { x[2] = re(x[1]); });
  /* recettes où le sel aide à conserver : écartées quand l'option est cochée */
  var SEL_CONSERVE = / (?:ballotin de foie gras|foie gras|boeuf seche) /;
  function lignesSel(fiche, option) { return (fiche.ing || []).filter(function (i) { var t = typeof i === 'string' ? i : (i.t || ''); return !/:\s*$/.test(t) && /facultati|optionnel|si souhait/i.test(t) === !!option; }).map(function (i) {
    return norm(typeof i === 'string' ? i : i.t).replace(/ huiles? (?:d |aux? )olives? /g, ' huile ').replace(/ non salee?s? /g, ' ').replace(/ absence de pate de crevettes? /g, ' ').replace(/ sauces? (?:d )?huitres? /g, ' sauce soja ').replace(/ sel /g, ' '); }); }
  /* { sales: […], choisir: […], option: […] (salé mais facultatif), non: vrai si la recette est à écarter } : libellés à afficher */
  function sel(nom, fiche) {
    var L = lignesSel(fiche || {}), O = lignesSel(fiche || {}, true), c = function (T, L) { return T.filter(function (x) { return L.some(function (t) { return x[2].test(t); }); }).map(function (x) { return x[0]; }); };
    return { sales: c(SALES, L), choisir: c(A_CHOISIR, L.concat(O)), option: c(SALES, O), non: SEL_CONSERVE.test(norm(nom)) };
  }
  function alcool(texte) { return R.alcool.test(sansAlcool(norm(texte))); }
  var R = {
    alcool: re(ALCOOL),
    poisson: re(POISSON.concat(CACHE_POISSON, PATE_CURRY)),
    fruitsmer: re(FDM.concat(PATE_CURRY)),
    vege: re(VIANDE.concat(MER)),
    vegan: re(VIANDE.concat(MER, LAIT, OEUF, ANIMAL)),
    gluten: re(GLUTEN),
    lait: re(LAIT),
    oeuf: re(OEUF),
    coque: re(COQUE),
    arachide: re(ARACHIDE)
  };
  function lire() { try { var f = JSON.parse(localStorage.getItem(CLE) || 'null') || [], ids = LISTE.map(function (x) { return x.id; }), out = []; f.forEach(function (id) { (id === 'mer' ? ['poisson', 'fruitsmer'] : [id]).forEach(function (k) { if (ids.indexOf(k) >= 0 && out.indexOf(k) < 0) out.push(k); }); }); return out; } catch (e) { return []; } }
  function ecrire(f) { try { localStorage.setItem(CLE, JSON.stringify(f || [])); } catch (e) {} }
  /* étapes de la recette : un allergène oublié dans la liste d'ingrédients y est souvent cité. Allergies seulement ;
     sans les mots à double sens (moule à gâteau, pâte, noisette de beurre, faire un roux) */
  var RE_ETAPES = {
    alcool: re(ALCOOL),
    gluten: re(GLUTEN.filter(function (m) { return !/^(pates\?|roux|crepe|toast|gaufre)/.test(m); }).concat(['pates '])),
    coque: re(COQUE), arachide: re(ARACHIDE), poisson: re(POISSON.filter(function (m) { return m !== 'raie'; }).concat(CACHE_POISSON)), /* 26/12/2026 : « tracer des raies » (gâteau marbré) */
    fruitsmer: re(FDM.filter(function (m) { return m !== 'moule'; })),
    lait: re(LAIT.filter(function (m) { return !/^(gratine|biscuit|sables)/.test(m); })), oeuf: re(OEUF.filter(function (m) { return !/^(flan|quiche|biscuit|nougat|macaron|madeleine)/.test(m); }))
  };
  /* faux amis : sans blé malgré leur nom ; bouillon et sauce soja acceptés seulement s'il est écrit « sans gluten » ou « certifié sans gluten » (27/12/2026, versions : sansalcool.js) */
  function sansOeuf(t) { return t.replace(/ (?:feuilles? (?:de |d )?)?(?:lasagnes?|nouilles?|pates?|tagliatelles?|gnocchis?|cannellonis?|biscuits?|mayonnaise)(?: [a-z0-9]+){0,5} sans oeufs? /g, ' ').replace(/ sans oeufs? /g, ' '); }
  function sansBle(t) {
    return t.replace(/ (?:saucisses?|chipolatas?|merguez|knacks?|cervelas|boudins?|andouill(?:e|ette)s?)(?: (?!et |ou )[a-z0-9]+){0,3} (?:certifiee?s? )?sans gluten(?= )/g, ' ').replace(/ (?:bouillons?(?: de (?:legumes?|volaille|poule|boeuf))?|fonds? de (?:veau|volaille|boeuf|canard)|fumet(?: de poisson)?|sauces? soja|tamari) (?:certifiee?s? )?sans gluten(?= )/g, ' ').replace(/ sucre (?:roux|semoule) /g, ' sucre ').replace(/ (?:vermicelles?|nouilles?|pates?|galettes?|feuilles?) (?:de |d )(?:riz|haricots? mungo|soja) /g, ' riz ').replace(/ pate de citronnelle /g, ' citronnelle ');
  }
  function etapes(fiche, ing) {
    var t = (fiche.steps || []).map(function (e) { return typeof e === 'string' ? e : (e && e.t || ''); }).filter(function (x) { return !/^\s*(?:astuces?|conseils?|variantes?|suggestions?|id[ée]e)\b/i.test(x); }).join(' . ');
    /* un conseil ou une suggestion de service (« servir avec du pain ») n'est pas un ingrédient */
    t = t.split(/[.!;\n]+/).filter(function (p) { return !/\bs(?:erv(?:ir|ez|i|is)|ers)\b|accompagn|saveur de/i.test(p); }).join(' , ');
    t = norm(t).replace(/ (?:noisettes?|noix) de beurre /g, ' beurre ').replace(/ (?:beurre|couleur) noisette /g, ' beurre ');
    if (/ (?:noix de coco|coco|saint jacques|st jacques) /.test(norm(ing))) t = t.replace(/ noix /g, ' ');
    /* un mot déjà présent dans la liste d'ingrédients y a été jugé : « la crème » d'une étape est celle de la liste (de coco, de soja…) */
    var vus = {}; norm(ing).split(' ').forEach(function (m) { if (m.length > 3 && m !== 'noix') vus[m.replace(/s$/, '')] = 1; });
    return ' ' + t.split(' ').filter(function (m) { return !vus[m.replace(/s$/, '')]; }).join(' ') + ' ';
  }
  /* raisons pour lesquelles un texte d'ingrédients ne convient pas (liste vide = ça convient) */
  function raisons(texte, f) {
    f = f || lire(); var P = String(texte || '').split(' zetapesz '), t = norm(P[0]), e = P[1] ? norm(P[1]) : '', out = [], vg = t.indexOf(' vgnok ') >= 0;
    f.forEach(function (id) {
      var r = R[id], g = id === 'gluten';
      if (id === 'sel') { if (/ zalsel(?:non)? /.test(e)) out.push(id); return; }
      /* « Vegan » garantit l'absence de produits animaux, sauf une pâte de curry du commerce pour une allergie */
      if (vg && /^(vege|vegan|poisson|fruitsmer|lait|oeuf)$/.test(id)) { if (/^(poisson|fruitsmer)$/.test(id) && re(PATE_CURRY).test(t)) out.push(id); return; }
      if (id === 'alcool') { if (t.indexOf(' saoknok ') < 0 && (r.test(sansAlcool(t)) || e && (e.indexOf(' zalalcool ') >= 0 || r.test(sansAlcool(e))))) out.push(id); return; }
      var t2 = g ? sansBle(t) : id === 'oeuf' ? sansOeuf(t) : t;
      if (r && r.test(t2) || e && (e.indexOf(' zal' + id + ' ') >= 0 || RE_ETAPES[id] && RE_ETAPES[id].test(g ? sansBle(e) : e))) out.push(id);
    });
    return out;
  }
  function ok(texte, f) { return raisons(texte, f).length === 0; }
  /* recette rapide de Friscan : ing = [[id, quantité, unité, précision], …] */
  function texteFriscan(r, ING) {
    if (r.livre && r.f) return texteFiche(r.n, r.f, r.type); /* recette du Livre : ses vraies lignes d'ingrédients, pas les noms regroupés */
    return [r.n].concat((r.ing || []).map(function (i) { var g = ING && ING[i[0]]; return (g ? g.n : String(i[0]).replace(/_/g, ' ')) + ' ' + (i[3] || ''); })).join(' , ');
  }
  /* fiche du Livre : ing = [{t: '200 g de farine'}, …] ; sans fiche, on ne peut pas savoir */
  /* type = colonne « Type » du tableau : « Vegan » vaut garantie (végan, végétarien, sans poisson ni fruits de mer) */
  function texteFiche(nom, fiche, type) {
    if (!fiche || !fiche.ing || !fiche.ing.length) return null;
    var ing = fiche.ing.map(function (i) { return typeof i === 'string' ? i : (i.t || ''); }).join(' , ');
    var s = sel(nom, fiche), zs = s.non ? ' zalselnon ' : s.sales.length ? ' zalsel ' : '';
    return (/vegan/i.test(type || '') ? ' vgnok , ' : '') + (fiche.sa ? ' saoknok , ' : '') + nom + ' , ' + ing + ' zetapesz ' + (fiche.al ? fiche.al.map(function (id) { return 'zal' + id; }).join(' ') : etapes(fiche, ing)) + zs;
  }
  /* allergènes trouvés dans les étapes seulement : gardés par livre.js, qui ne garde pas les étapes elles-mêmes */
  function allergenesEtapes(fiche) {
    var e = etapes(fiche, (fiche.ing || []).map(function (i) { return typeof i === 'string' ? i : (i.t || ''); }).join(' , '));
    return Object.keys(RE_ETAPES).filter(function (id) { return RE_ETAPES[id].test(id === 'gluten' ? sansBle(e) : id === 'alcool' ? sansAlcool(e) : e); });
  }
  /* 30/12/2026 (demande d'Olivier) : « Sans gluten » : produits à vérifier sur l'étiquette, ils gardent la recette mais la fiche prévient */
  var A_VERIFIER = [['la moutarde', re(['moutarde'])], ['la charcuterie', re(['jambon', 'lardon', 'bacon', 'pancetta', 'chorizo', 'coppa', 'speck', 'saucisson', 'rillette', 'pate de foie', 'pate de campagne'])],
    ['les épices moulues', re(['curry', 'curcuma', 'cumin', 'paprika', 'epices', 'ras el', 'garam', 'colombo', 'quatre epices', 'piment (?:moulu|en poudre|d espelette|de cayenne)', 'cannelle', 'gingembre (?:moulu|en poudre)'])],
    ['le chocolat', re(['chocolat', 'pepites'])], ['la mayonnaise', re(['mayonnaise', 'mayo '])], ['les sauces', re(['ketchup', 'worcester', 'nuoc mam', 'sauces? (?:de )?(?:poisson|huitre|barbecue|tomate)'])], ['la levure chimique', re(['levure chimique', 'poudre a lever'])]];
  function aVerifier(fiche) {
    var L = ((fiche || {}).ing || []).map(function (i) { return norm(typeof i === 'string' ? i : (i.t || '')).replace(/ graines? de moutarde(?= )/g, ' '); }).filter(function (t) { return !/ sans gluten /.test(t); });
    return A_VERIFIER.filter(function (x) { return L.some(function (t) { return x[1].test(t); }); }).map(function (x) { return x[0]; });
  }
  function okTexte(t, f) { f = f || lire(); if (!f.length) return true; if (t == null) return false; return ok(t, f); }
  /* listes du Livre : comme okTexte, mais une recette salée par nature reste (à ranger en dernier avec selDernier) */
  function okListe(t, f) { f = f || lire(); return okTexte(t, / zalselnon /.test(t || '') ? f : f.filter(function (id) { return id !== 'sel'; })); }
  /* texte(x) = texteFiche de l'élément ; l'ordre est gardé dans chaque groupe */
  function selDernier(L, texte, f) { f = f || lire(); if (f.indexOf('sel') < 0) return L; var a = [], b = []; L.forEach(function (x) { (/ zalsel /.test(texte(x) || '') ? b : a).push(x); }); return a.concat(b); }
  /* pastille « déjà salée » des listes, quand l'option est cochée */
  function badgeSel(t, f) { f = f || lire(); return f.indexOf('sel') >= 0 && / zalsel(?:non)? /.test(t || '') ? '<span class="vg-sel">🧂 Déjà salée</span>' : ''; }
  function libelle(f) { f = f || lire(); return f.map(function (id) { for (var i = 0; i < LISTE.length; i++) if (LISTE[i].id === id) return LISTE[i].court; return id; }).join(', '); }
  /* recettes avec des œufs crus : un avertissement s'affiche sur la fiche (règle d'Olivier, 18/11/2026 : à vérifier pour chaque nouvelle recette ;
     ajouter le nom ici, ou « crus: 1 » sur une recette rapide de Friscan) */
  var CRUS = re(['tiramisu', 'tirami su', 'glacage royal', 'glacage choux', 'nougat glace', 'cheesecake au citron sans cuisson', 'mousse au chocolat(?! aquafaba)', 'mayonnaise maison', 'aioli', 'steak tartare', 'tartare de boeuf']);
  var AVERT_CRUS = '⚠️ Œufs crus : déconseillé aux femmes enceintes, aux jeunes enfants, aux personnes âgées ou fragiles. Prends des œufs très frais et garde la préparation au frigo.';
  function oeufsCrus(nom, flag) { return !!flag || CRUS.test(norm(nom)); }
  window.CookFiltres = { LISTE: LISTE, oeufsCrus: oeufsCrus, AVERT_CRUS: AVERT_CRUS, lire: lire, ecrire: ecrire, raisons: raisons, ok: ok, okTexte: okTexte, texteFriscan: texteFriscan, texteFiche: texteFiche, aVerifier: aVerifier, allergenesEtapes: allergenesEtapes, alcool: alcool, sel: sel, okListe: okListe, selDernier: selDernier, badgeSel: badgeSel, libelle: libelle, norm: norm };
})();
