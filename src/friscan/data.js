/* Friscan — données : ingrédients reconnus et recettes simples (≤ 25 min) */

/* g = groupe d'affichage dans le frigo
   k = mots-clés cherchés dans le nom du produit (sans accents, minuscules)
   t = catégories Open Food Facts (categories_tags)
   L'ordre compte : les plus spécifiques d'abord.
   Socle commun Poelita (15/11/2026) :
   u  = unité de base des quantités : 'g', 'ml' ou 'p' (pièce)
   pu = poids moyen d'une pièce, d'une tranche ou d'une gousse, en g
   r  = rayon du magasin (voir RAYONS_COURSES), pour trier la liste de courses
   kc = kcal pour 100 g (valeurs moyennes type Ciqual, indicatives)
   d  = densité, pour passer des ml aux g (1 si absente)
   old = ancien ingrédient, gardé pour les données déjà enregistrées, jamais proposé */
const GROUPS = {
  frais:   { n: 'Produits frais',      c: '#8fd3dd' },
  viande:  { n: 'Viandes & poissons',  c: '#ffb899' },
  legume:  { n: 'Fruits & légumes',    c: '#9fd89a' },
  feculent:{ n: 'Féculents & pains',   c: '#f8d96b' },
  epicerie:{ n: 'Épicerie',            c: '#b9a8ee' },
  sucre:   { n: 'Sucré',               c: '#f6a6c3' },
  surgele: { n: 'Surgelés',            c: '#9cc6f2' },
  autre:   { n: 'Autres produits',     c: '#d0a9e6' },
  inconnu: { n: 'À identifier',        c: '#c7d3d6' }
};

/* Rayons du magasin, dans l'ordre d'un parcours habituel */
const RAYONS_COURSES = {
  fl:   { n: 'Fruits et légumes' },
  boul: { n: 'Boulangerie' },
  bou:  { n: 'Boucherie et volaille' },
  cha:  { n: 'Charcuterie et traiteur' },
  poi:  { n: 'Poissonnerie' },
  cre:  { n: 'Crèmerie et œufs' },
  fro:  { n: 'Fromages' },
  fec:  { n: 'Pâtes, riz et féculents' },
  conv: { n: 'Conserves et bocaux' },
  epis: { n: 'Épicerie salée' },
  epsu: { n: 'Épicerie sucrée' },
  boi:  { n: 'Boissons' },
  surg: { n: 'Surgelés' }
};

const ING = {
  foie_gras:     { n: 'Foie gras',          e: '🦆', g: 'viande',   k: ['foie gras'], t: ['en:foies-gras'], u: 'g', r: 'cha', kc: 460 },
  rillettes:     { n: 'Rillettes / pâté',   e: '🥫', g: 'viande',   k: ['rillette', 'pate de campagne', 'terrine', 'pate en croute', 'mousse de canard'], t: ['en:rillettes', 'en:pates'], u: 'g', r: 'cha', kc: 380 },
  saucisson:     { n: 'Saucisson / charcuterie', e: '🥓', g: 'viande', k: ['saucisson', 'salami', 'coppa', 'rosette', 'jambon cru', 'jambon sec', 'prosciutto', 'serrano', 'bresaola'], t: ['en:dry-sausages', 'en:salami', 'en:dry-hams'], u: 'g', r: 'cha', kc: 410 },
  truite_fumee:  { n: 'Truite fumée',       e: '🐟', g: 'viande',   k: ['truite fumee'], t: ['en:smoked-trouts'], u: 'g', r: 'poi', kc: 140 },
  saumon_fume:   { n: 'Saumon fumé',        e: '🐟', g: 'viande',   k: ['saumon fume'], t: ['en:smoked-salmons'], u: 'g', r: 'poi', kc: 180 },
  cabillaud:     { n: 'Cabillaud',          e: '🐟', g: 'viande',   k: ['cabillaud'], t: ['en:cods'], u: 'g', pu: 125, r: 'poi', kc: 82 },
  truite:        { n: 'Truite',             e: '🐟', g: 'viande',   k: ['truite'], t: ['en:trouts'], u: 'g', pu: 125, r: 'poi', kc: 140 },
  dorade:        { n: 'Dorade',             e: '🐟', g: 'viande',   k: ['dorade', 'daurade'], t: ['en:sea-breams'], u: 'g', pu: 300, r: 'poi', kc: 120 },
  bar:           { n: 'Bar',                e: '🐟', g: 'viande',   k: ['bar '], t: ['en:sea-basses'], u: 'g', pu: 300, r: 'poi', kc: 100 },
  sole:          { n: 'Sole',               e: '🐟', g: 'viande',   k: ['sole'], t: ['en:soles'], u: 'g', pu: 150, r: 'poi', kc: 85 },
  saumon:        { n: 'Saumon',             e: '🐟', g: 'viande',   k: ['saumon', 'pave de saumon'], t: ['en:salmons'], u: 'g', pu: 125, r: 'poi', kc: 200 },
  saint_jacques: { n: 'Saint-Jacques',      e: '🐚', g: 'viande',   k: ['saint jacques', 'st jacques', 'coquilles saint jacques', 'petoncle', 'noix de saint jacques', 'noix de st jacques'], t: ['en:scallops'], u: 'g', r: 'poi', kc: 90 },
  huitres:       { n: 'Huîtres',            e: '🦪', g: 'viande',   k: ['huitre'], t: ['en:oysters'], u: 'p', pu: 12, r: 'poi', kc: 70 },
  crevettes:     { n: 'Crevettes',          e: '🦐', g: 'viande',   k: ['crevette', 'gambas', 'scampi', 'fruits de mer', 'langoustine'], t: ['en:shrimps', 'en:prawns'], u: 'g', r: 'poi', kc: 100 },
  moules:        { n: 'Moules',             e: '🦪', g: 'viande',   k: ['moules ', 'moules de bouchot', 'moules marinieres'], t: ['en:mussels'], u: 'g', r: 'poi', kc: 85 },
  calamar:       { n: 'Calamars',           e: '🦑', g: 'viande',   k: ['calamar', 'encornet', 'seiche', 'poulpe'], t: ['en:squids'], u: 'g', r: 'poi', kc: 80 },
  sardines:      { n: 'Sardines',           e: '🐟', g: 'viande',   k: ['sardine'], t: ['en:sardines'], u: 'g', r: 'conv', kc: 210 },
  maquereau:     { n: 'Maquereau',          e: '🐟', g: 'viande',   k: ['maquereau', 'hareng', 'anchois'], t: ['en:mackerels', 'en:herrings', 'en:anchovies'], u: 'g', r: 'poi', kc: 200 },
  poisson_blanc: { n: 'Poisson blanc',      e: '🐟', g: 'viande',   k: ['colin', 'merlu', 'lieu noir', 'filet de lieu', 'filet de poisson', 'poisson blanc', 'merlan', 'tilapia', 'panga', 'poisson pane', 'quenelle'],  /* 07/12/2026 : sans « dos de » ni « darne » (« darnes de saumon » devenait du poisson blanc) */ t: ['en:cods', 'en:hakes', 'en:white-fish', 'en:fish-fillets'], u: 'g', pu: 125, r: 'poi', kc: 80 },
  thon:          { n: 'Thon',               e: '🐟', g: 'viande',   k: ['thon'], t: ['en:tunas', 'en:canned-tunas'], u: 'g', r: 'conv', kc: 120 },
  surimi:        { n: 'Surimi',             e: '🦀', g: 'viande',   k: ['surimi', 'batonnets'], t: ['en:surimi'], u: 'g', pu: 15, r: 'poi', kc: 110 },
  lardons:       { n: 'Lardons',            e: '🥓', g: 'viande',   k: ['lardon', 'bacon', 'poitrine fumee', 'poitrine de porc', 'lard'], t: ['en:lardons', 'en:bacon'], u: 'g', r: 'cha', kc: 270 },
  jambon:        { n: 'Jambon',             e: '🍖', g: 'viande',   k: ['jambon'], t: ['en:hams'], u: 'g', pu: 40, r: 'cha', kc: 115 },
  chorizo:       { n: 'Chorizo',            e: '🌶️', g: 'viande',   k: ['chorizo'], t: ['en:chorizo'], u: 'g', r: 'cha', kc: 450 },
  saucisse:      { n: 'Saucisses',          e: '🌭', g: 'viande',   k: ['saucisse', 'knack', 'chipolata', 'merguez', 'chair a saucisse', 'saucisse'], t: ['en:sausages'], u: 'p', pu: 80, r: 'bou', kc: 280 },
  boudin:        { n: 'Boudin',             e: '🌭', g: 'viande',   k: ['boudin'], t: ['en:black-puddings'], u: 'p', pu: 125, r: 'cha', kc: 300 },
  steak_hache:   { n: 'Viande hachée',      e: '🥩', g: 'viande',   k: ['hache', 'steak hache', 'boulette', 'boeuf hache', 'boeuf ou de veau hache', 'veau hache'], t: ['en:ground-beef', 'en:minced-meats'], u: 'g', pu: 100, r: 'bou', kc: 200 },
  dinde:         { n: 'Dinde',              e: '🦃', g: 'viande',   k: ['dinde', 'escalope de dinde'], t: ['en:turkeys'], u: 'g', pu: 150, r: 'bou', kc: 110 },
  /* 16/12/2026 : volailles. Abats (foie, gésiers, cœurs) et morceaux (magret, confit, aiguillettes, cuisses) = produits séparés, jamais confondus entre eux.
     Placés avant canard/poulet/dinde : un scan de magret ou de gésiers ne doit pas cocher « Canard ». */
  foie_volaille: { n: 'Foie de volaille', e: '🍗', g: 'viande',   k: ['foie de volaille', 'foies de volaille', 'foie de poulet', 'foies de poulet', 'foie blond', 'foies blonds'], t: ['en:chicken-livers', 'en:poultry-livers'], u: 'g', r: 'bou', kc: 120 },
  foie_canard:   { n: 'Foie de canard', e: '🦆', g: 'viande',   k: ['foie de canard', 'foies de canard'], t: ['en:duck-livers'], u: 'g', r: 'bou', kc: 135 },
  gesiers_volaille: { n: 'Gésiers de volaille', e: '🍗', g: 'viande',   k: ['gesier', 'gesiers de volaille', 'gesier de volaille', 'gesiers de poulet', 'gesier de poulet'], t: ['en:chicken-gizzards', 'en:poultry-gizzards'], u: 'g', r: 'bou', kc: 95 },
  gesiers_canard: { n: 'Gésiers de canard', e: '🦆', g: 'viande',   k: ['gesiers de canard', 'gesier de canard', 'gesiers confit', 'gesier confit'], t: ['en:duck-gizzards', 'en:gizzards'], u: 'g', r: 'conv', kc: 200 },
  coeurs_volaille: { n: 'Cœurs de volaille', e: '🍗', g: 'viande',   k: ['coeur de poulet', 'coeurs de poulet', 'coeur de volaille', 'coeurs de volaille'], t: ['en:chicken-hearts'], u: 'g', r: 'bou', kc: 150 },
  coeurs_canard: { n: 'Cœurs de canard', e: '🦆', g: 'viande',   k: ['coeur de canard', 'coeurs de canard'], t: ['en:duck-hearts'], u: 'g', r: 'bou', kc: 150 },
  abats_volaille: { n: 'Abats de volaille', e: '🍗', g: 'viande',   k: ['abats de volaille', 'abats de poulet', 'abattis'], t: ['en:poultry-offals'], u: 'g', r: 'bou', kc: 120 },
  magret_fume:   { n: 'Magret de canard fumé', e: '🦆', g: 'viande',   k: ['magret fume', 'magrets fume', 'magret de canard fume', 'magrets de canard fume', 'magret seche', 'magret de canard seche'], t: ['en:smoked-duck-breasts'], u: 'g', r: 'cha', kc: 300 },
  magret:        { n: 'Magret de canard', e: '🦆', g: 'viande',   k: ['magret'], t: ['en:duck-breasts', 'en:duck-magrets'], u: 'g', pu: 350, r: 'bou', kc: 200 },
  confit_canard: { n: 'Confit de canard', e: '🦆', g: 'viande',   k: ['confit de canard', 'confits de canard', 'canard confit', 'cuisse de canard confit', 'cuisses de canard confit', 'manchons de canard confit'], t: ['en:duck-confits', 'en:confits'], u: 'g', pu: 250, r: 'conv', kc: 280 },
  aiguillettes_canard: { n: 'Aiguillettes de canard', e: '🦆', g: 'viande',   k: ['aiguillette de canard', 'aiguillettes de canard'], t: ['en:duck-fillets'], u: 'g', r: 'bou', kc: 120 },
  cuisse_canard: { n: 'Cuisses de canard', e: '🦆', g: 'viande',   k: ['cuisse de canard', 'cuisses de canard'], t: ['en:duck-legs'], u: 'g', pu: 300, r: 'bou', kc: 180 },
  graisse_canard: { n: 'Graisse de canard', e: '🦆', g: 'viande',   k: ['graisse de canard'], t: ['en:duck-fats'], u: 'g', r: 'epis', kc: 900 },
  graisse_oie:   { n: 'Graisse d\'oie', e: '🪿', g: 'viande',   k: ['graisse d oie'], t: ['en:goose-fats'], u: 'g', r: 'epis', kc: 900 },
  confit_oie:    { n: 'Confit d\'oie', e: '🪿', g: 'viande',   k: ['confit d oie', 'confits d oie', 'cuisse d oie confit', 'cuisses d oie confit'], t: ['en:goose-confits'], u: 'g', r: 'conv', kc: 300 },
  oie:           { n: 'Oie', e: '🪿', g: 'viande',   k: ['oie ', 'oies '], t: ['en:geese'], u: 'g', r: 'bou', kc: 300 },
  pintade:       { n: 'Pintade', e: '🐦', g: 'viande',   k: ['pintade'], t: ['en:guinea-fowls'], u: 'g', pu: 1400, r: 'bou', kc: 150 },
  caille:        { n: 'Cailles', e: '🐦', g: 'viande',   k: ['caille ', 'cailles '], t: ['en:quails'], u: 'g', pu: 180, r: 'bou', kc: 190 },
  chapon:        { n: 'Chapon', e: '🐓', g: 'viande',   k: ['chapon'], t: ['en:capons'], u: 'g', r: 'bou', kc: 230 },
  coquelet:      { n: 'Coquelet', e: '🐓', g: 'viande',   k: ['coquelet'], t: ['en:spring-chickens'], u: 'g', pu: 500, r: 'bou', kc: 170 },
  canard:        { n: 'Canard',             e: '🦆', g: 'viande',   k: ['canard'], t: ['en:ducks'], u: 'g', pu: 350, r: 'bou', kc: 200 },
  porc:          { n: 'Porc',               e: '🐖', g: 'viande',   k: ['porc', 'echine', 'filet mignon', 'cote de porc', 'roti de porc', 'travers', 'palette', 'cochon', 'tete de porc'], t: ['en:pork'], u: 'g', r: 'bou', kc: 200 },
  veau:          { n: 'Veau',               e: '🐄', g: 'viande',   k: ['veau'], t: ['en:veal'], u: 'g', r: 'bou', kc: 150 },
  agneau:        { n: 'Agneau',             e: '🐑', g: 'viande',   k: ['agneau', 'gigot', 'mouton'], t: ['en:lamb'], u: 'g', r: 'bou', kc: 230 },
  boeuf:         { n: 'Bœuf (steak, rôti)', e: '🥩', g: 'viande',   k: ['boeuf', 'bavette', 'entrecote', 'faux filet', 'rumsteck', 'onglet', 'bourguignon'], t: ['en:beef'], u: 'g', r: 'bou', kc: 170 },
  lapin:         { n: 'Lapin',              e: '🐇', g: 'viande',   k: ['lapin'], t: ['en:rabbits'], u: 'g', r: 'bou', kc: 140 },
  poulet:        { n: 'Poulet',             e: '🍗', g: 'viande',   k: ['poulet', 'volaille', 'nugget'], t: ['en:chickens', 'en:chicken-breasts', 'en:poultries'], u: 'g', pu: 150, r: 'bou', kc: 150 },

  gnocchi:       { n: 'Gnocchis',           e: '🥟', g: 'feculent', k: ['gnocchi'], t: ['en:gnocchi'], u: 'g', r: 'fec', kc: 150 },
  raviolis:      { n: 'Raviolis / pâtes farcies', e: '🥟', g: 'feculent', k: ['ravioli', 'tortellini', 'cappelletti', 'girasoli', 'ravioles'], t: ['en:stuffed-pastas', 'en:ravioli'], u: 'g', r: 'fec', kc: 230 },
  pate_pizza:    { n: 'Pâte à pizza',       e: '🍕', g: 'frais',    k: ['pate a pizza'], t: ['en:pizza-doughs'], u: 'p', pu: 260, r: 'cre', kc: 270 },
  pate_brisee:   { n: 'Pâte brisée',        e: '🥧', g: 'frais',    k: ['pate brisee', 'brisee', 'pates brisees'], t: ['en:shortcrust-pastries'], u: 'p', pu: 230, r: 'cre', kc: 420 },
  pate_sablee:   { n: 'Pâte sablée',        e: '🥧', g: 'frais',    k: ['pate sablee', 'sablee', 'pates sablees', 'pate sucree'], t: ['en:sweet-shortcrust-pastries'], u: 'p', pu: 230, r: 'cre', kc: 470 },  /* 07/12/2026 : séparée de la pâte brisée */
  pizza:         { n: 'Pizza',              e: '🍕', g: 'surgele',  k: ['pizza'], t: ['en:pizzas'], u: 'p', pu: 400, r: 'surg', kc: 250 },
  frites:        { n: 'Frites / potatoes',  e: '🍟', g: 'surgele',  k: ['frite', 'potatoes', 'pommes noisettes', 'rosti'], t: ['en:french-fries'], u: 'g', r: 'surg', kc: 150 },
  legumes_surgeles:{ n: 'Légumes surgelés', e: '🧊', g: 'surgele',  k: ['poelee', 'surgele', 'jardiniere', 'macedoine', 'wok de legumes'], t: ['en:frozen-vegetables'], u: 'g', r: 'surg', kc: 40 },
  quinoa:        { n: 'Quinoa',             e: '🌾', g: 'feculent', k: ['quinoa'], t: ['en:quinoa'], u: 'g', r: 'fec', kc: 360 },
  millet:        { n: 'Millet',             e: '🌾', g: 'feculent', k: ['millet'], t: ['en:millet'], u: 'g', r: 'fec', kc: 360 },  /* 27/12/2026 */
  avoine:        { n: 'Flocons d’avoine',   e: '🥣', g: 'feculent', k: ['flocons d avoine', 'avoine', 'porridge'], t: ['en:oat-flakes', 'en:rolled-oats'], u: 'g', r: 'fec', kc: 370 },
  cereales:      { n: 'Céréales / muesli',  e: '🥣', g: 'feculent', k: ['muesli', 'granola', 'cereales', 'corn flakes'], t: ['en:breakfast-cereals'], u: 'g', r: 'epsu', kc: 380 },
  polenta:       { n: 'Polenta',            e: '🌽', g: 'feculent', k: ['polenta'], t: ['en:polenta'], u: 'g', r: 'fec', kc: 360 },
  nouilles:      { n: 'Nouilles',           e: '🍜', g: 'feculent', k: ['nouille', 'noodle', 'udon', 'ramen', 'vermicelle', 'galette de riz', 'galettes de riz', 'feuille de riz', 'feuilles de riz'], t: ['en:noodles', 'en:asian-noodles'], u: 'g', r: 'fec', kc: 360 },
  bechamel:      { n: 'Béchamel (toute prête)', e: '🥛', g: 'frais', k: ['bechamel', 'sauce bechamel'], t: ['en:bechamel-sauces'], u: 'ml', r: 'cre', kc: 120 },
  pates:         { n: 'Pâtes',              e: '🍝', g: 'feculent', k: ['pates', 'spaghetti', 'penne', 'fusilli', 'coquillette', 'tagliatelle', 'farfalle', 'macaroni', 'linguine', 'torsade', 'rigatoni', 'lasagne', 'cannelloni'], t: ['en:pastas', 'en:dry-pastas', 'en:fresh-pastas'], u: 'g', r: 'fec', kc: 355 },
  riz:           { n: 'Riz',                e: '🍚', g: 'feculent', k: ['riz', 'basmati'], t: ['en:rices'], u: 'g', r: 'fec', kc: 355 },
  semoule:       { n: 'Semoule',            e: '🍚', g: 'feculent', k: ['semoule', 'couscous', 'boulgour'], t: ['en:semolinas', 'en:couscous'], u: 'g', r: 'fec', kc: 360 },
  tortilla:      { n: 'Tortillas / wraps',  e: '🌯', g: 'feculent', k: ['tortilla', 'wrap', 'fajita'], t: ['en:tortillas', 'en:wraps'], u: 'p', pu: 40, r: 'boul', kc: 300 },
  pain_mie:      { n: 'Pain de mie',        e: '🍞', g: 'feculent', k: ['pain de mie', 'harrys', 'toast'], t: ['en:sandwich-breads', 'en:sliced-breads'], u: 'p', pu: 25, r: 'boul', kc: 260 },
  pain:          { n: 'Pain',               e: '🥖', g: 'feculent', k: ['pain', 'baguette', 'brioche', 'ciabatta', 'focaccia', 'bun', 'pita', 'naan'], t: ['en:breads'], u: 'g', pu: 40, r: 'boul', kc: 270 },
  patate_douce:  { n: 'Patate douce',       e: '🍠', g: 'legume',   k: ['patate douce', 'patates douces'], t: ['en:sweet-potatoes'], u: 'g', pu: 250, r: 'fl', kc: 86 },
  biscottes:     { n: 'Biscottes / crackers', e: '🍘', g: 'feculent', k: ['biscotte', 'cracker', 'pain grille', 'galette de riz souffle', 'wasa', 'pain suedois', 'pain grille'], t: ['en:rusks', 'en:crackers'], u: 'p', pu: 10, r: 'epsu', kc: 400 },
  pdt:           { n: 'Pommes de terre',    e: '🥔', g: 'feculent', k: ['pomme de terre', 'pommes de terre', 'patate'], t: ['en:potatoes'], u: 'g', pu: 150, r: 'fl', kc: 80 },

  fromage_rape:  { n: 'Fromage râpé',       e: '🧀', g: 'frais',    k: ['rape', 'emmental rape', 'gruyere rape', 'fromage rape', 'comte rape', 'parmesan rape'], t: ['en:grated-cheese', 'en:emmental'], u: 'g', r: 'fro', kc: 380 },
  mascarpone:    { n: 'Mascarpone',         e: '🥛', g: 'frais',    k: ['mascarpone'], t: ['en:mascarpone'], u: 'g', r: 'cre', kc: 430 },
  ricotta:       { n: 'Ricotta',            e: '🧀', g: 'frais',    k: ['ricotta'], t: ['en:ricotta'], u: 'g', r: 'cre', kc: 150 },
  raclette:      { n: 'Raclette / reblochon', e: '🧀', g: 'frais',  k: ['raclette', 'reblochon', 'tartiflette', 'morbier', 'mont d or'], t: ['en:raclette', 'en:reblochon'], u: 'g', r: 'fro', kc: 340 },
  bleu:          { n: 'Roquefort / bleu',   e: '🧀', g: 'frais',    k: ['roquefort', 'bleu', 'gorgonzola', 'fourme', 'agur'], t: ['en:blue-cheeses'], u: 'g', r: 'fro', kc: 360 },
  mozzarella:    { n: 'Mozzarella',         e: '🧀', g: 'frais',    k: ['mozzarella', 'burrata'], t: ['en:mozzarella'], u: 'g', pu: 125, r: 'fro', kc: 250 },
  feta:          { n: 'Feta',               e: '🧀', g: 'frais',    k: ['feta'], t: ['en:feta'], u: 'g', r: 'fro', kc: 270 },
  chevre:        { n: 'Chèvre',             e: '🐐', g: 'frais',    k: ['chevre', 'buche', 'fromage de chevre', 'buche de chevre', 'crottin', 'sainte maure', 'picodon', 'rocamadour', 'pelardon', 'valencay'], t: ['en:goat-cheeses'], u: 'g', r: 'fro', kc: 300 },
  /* 16/12/2026 : fromages frais de chèvre et de brebis = produits à part (ni « Fromage frais » du commerce, ni bûche de chèvre) */
  chevre_frais:  { n: 'Chèvre frais',       e: '🐐', g: 'frais',    k: ['chevre frais', 'fromage de chevre frais', 'fromage frais de chevre', 'fromage frais au lait de chevre', 'fromage de chevre frais au lait', 'petit chevre frais', 'chavroux', 'petit billy', 'chevre a tartiner', 'chevre nature frais'], t: ['en:fresh-goat-cheeses'], u: 'g', r: 'fro', kc: 200 },
  brebis_frais:  { n: 'Brebis frais',       e: '🐑', g: 'frais',    k: ['brebis frais', 'fromage de brebis frais', 'fromage frais de brebis', 'fromage frais au lait de brebis', 'brousse', 'brocciu', 'greuilh'], t: ['en:fresh-sheep-cheeses'], u: 'g', r: 'fro', kc: 220 },
  parmesan:      { n: 'Parmesan',           e: '🧀', g: 'frais',    k: ['parmesan', 'parmigiano', 'grana padano'], t: ['en:parmigiano-reggiano', 'en:grana-padano'], u: 'g', r: 'fro', kc: 400 },
  fromage_frais: { n: 'Fromage frais',      e: '🧀', g: 'frais',    k: ['fromage frais', 'st moret', 'saint moret', 'kiri', 'philadelphia', 'boursin', 'carre frais', 'carres frais', 'gervais', 'tartare ail', 'tartare fromage', 'fromage tartare', 'madame loik', 'p tit louis', 'samos', 'cream cheese', 'fromage frais nature', 'fromage frais ail et fines herbes', 'fromage frais a tartiner', 'fromage a tartiner', 'fromage creme', 'fromage a la creme', 'fromage frais type'], t: ['en:cream-cheeses', 'en:fresh-cheeses'], u: 'g', r: 'cre', kc: 200 },
  fromage:       { n: 'Fromage (camembert, comté…)', e: '🧀', g: 'frais', k: ['fromage', 'camembert', 'brie', 'comte', 'emmental', 'gruyere', 'beaufort', 'cantal', 'tomme', 'gouda', 'edam', 'mimolette', 'cheddar', 'munster', 'saint nectaire', 'coulommiers', 'babybel', 'leerdammer', 'abondance', 'ossau', 'pecorino', 'halloumi', 'fondue', 'chedar', 'fromage basque', 'ossau iraty', 'manchego', 'brebis', 'fromage de brebis', 'tomme de brebis'], t: ['en:cheeses'], u: 'g', r: 'fro', kc: 350 },
  margarine:     { n: 'Margarine végétale', e: '🧈', g: 'frais',    k: ['margarine'], t: ['en:margarines'], u: 'g', r: 'cre', kc: 700 },
  sirop_erable:  { n: 'Sirop d’érable / d’agave', e: '🍁', g: 'epicerie', k: ['sirop d erable', 'sirop d agave'], t: ['en:maple-syrups', 'en:agave-syrups'], u: 'ml', r: 'epsu', kc: 260, d: 1.3 },
  miso:          { n: 'Pâte miso',          e: '🥣', g: 'epicerie', k: ['miso'], t: ['en:misos'], u: 'g', r: 'epis', kc: 200 },
  algues:        { n: 'Algues (nori, wakamé)', e: '🌿', g: 'epicerie', k: ['algue', 'wakame', 'nori', 'kombu'], t: ['en:seaweeds'], u: 'g', r: 'epis', kc: 200 },
  chia:          { n: 'Graines de chia',    e: '🌱', g: 'epicerie', k: ['graines de chia', 'chia'], t: ['en:chia-seeds'], u: 'g', r: 'epsu', kc: 490 },
  tofu:          { n: 'Tofu',               e: '🧈', g: 'frais',    k: ['tofu', 'tempeh', 'seitan'], t: ['en:tofu'], u: 'g', r: 'cre', kc: 120 },
  lait_vegetal:  { n: 'Lait végétal',       e: '🥛', g: 'frais',    k: ['lait vegetal', 'lait d amande', 'boisson amande', 'boisson soja', 'lait de soja', 'boisson avoine', 'lait d avoine', 'boisson vegetale', 'boisson riz'], t: ['en:plant-based-milks', 'en:plant-milks'], u: 'ml', r: 'cre', kc: 40 },
  dessert_lacte: { n: 'Crème dessert / compote', e: '🍮', g: 'sucre', k: ['creme dessert', 'danette', 'flan', 'mousse au chocolat', 'liegeois', 'compote', 'riz au lait', 'panna cotta'], t: ['en:dairy-desserts', 'en:compotes'], u: 'p', pu: 125, r: 'cre', kc: 120 },
  /* 16/12/2026 : 4 sortes de crème séparées (une chantilly demande de la crème liquide entière). « Crème » tout court = générique,
     une recette qui dit seulement « crème » accepte chacune (SUBST). */
  creme:         { n: 'Crème',              e: '🥛', g: 'frais',    k: ['creme', 'creme cuisine', 'creme de cuisine'], t: ['en:creams'], u: 'ml', r: 'cre', kc: 290 },
  creme_liquide: { n: 'Crème liquide entière', e: '🥛', g: 'frais', k: ['creme liquide', 'creme liquide entiere', 'creme entiere', 'creme entiere liquide', 'creme fraiche liquide', 'creme fraiche liquide entiere', 'creme fraiche entiere liquide', 'creme fleurette', 'creme a fouetter', 'creme fouettee', 'creme liquide 30', 'creme liquide 35', 'creme uht', 'creme liquide uht'], t: ['en:whipping-creams', 'en:liquid-creams'], u: 'ml', r: 'cre', kc: 300 },
  creme_liquide_legere: { n: 'Crème liquide légère', e: '🥛', g: 'frais', k: ['creme legere', 'creme liquide legere', 'creme liquide allegee', 'creme allegee', 'creme fraiche liquide legere', 'creme fraiche legere liquide', 'creme legere liquide', 'creme liquide 12', 'creme liquide 15', 'creme light'], t: ['en:light-creams'], u: 'ml', r: 'cre', kc: 150 },
  creme_epaisse: { n: 'Crème fraîche épaisse', e: '🥛', g: 'frais', k: ['creme fraiche', 'creme epaisse', 'creme fraiche epaisse', 'creme fraiche entiere', 'creme fraiche epaisse entiere', 'creme semi epaisse', 'creme fraiche semi epaisse', 'creme double', 'creme d isigny', 'creme fraiche d isigny', 'creme crue'], t: ['en:fresh-creams', 'en:thick-creams'], u: 'g', r: 'cre', kc: 300 },
  creme_epaisse_legere: { n: 'Crème fraîche épaisse légère', e: '🥛', g: 'frais', k: ['creme epaisse legere', 'creme fraiche epaisse legere', 'creme fraiche legere', 'creme fraiche allegee', 'creme epaisse allegee', 'creme fraiche epaisse allegee', 'creme semi epaisse legere', 'creme epaisse 15'], t: [], u: 'g', r: 'cre', kc: 160 },
  yaourt:        { n: 'Yaourt',             e: '🥣', g: 'frais',    k: ['yaourt', 'yogourt', 'skyr', 'fromage blanc', 'yaourt grec', 'grec nature', 'brasse a la grecque', 'specialite laitiere', 'lait fermente', 'kefir', 'petit suisse', 'petits suisses', 'faisselle', 'activia', 'sojasun', 'fjord '], t: ['en:yogurts', 'en:fromage-blanc', 'en:greek-style-yogurts', 'en:skyrs', 'en:petits-suisses', 'en:faisselles', 'en:kefirs'],  /* 16/12/2026 : skyr, grec, fromage blanc, petit suisse, faisselle, kéfir = un seul « yaourt » : une recette qui demande du yaourt accepte chacun */ u: 'p', pu: 125, r: 'cre', kc: 60 },
  pate_tartiner: { n: 'Pâte à tartiner',    e: '🍫', g: 'sucre',    k: ['pate a tartiner', 'nutella', 'creme de marrons'], t: ['en:sweet-spreads', 'en:hazelnut-spreads'], u: 'g', r: 'epsu', kc: 540 },
  coulis_fruits: { n: 'Coulis de fruits',   e: '🍓', g: 'sucre',    k: ['coulis de fruits', 'coulis de fruits rouges', 'coulis de framboise', 'coulis de framboises', 'coulis de fraise', 'coulis de fraises', 'coulis de mangue', 'coulis de cassis', 'coulis de myrtille', 'coulis de myrtilles'], t: ['en:fruit-coulis'], u: 'g', r: 'epsu', kc: 120 },  /* 16/12/2026 */
  confiture:     { n: 'Confiture',          e: '🍓', g: 'sucre',    k: ['confiture', 'gelee de', 'marmelade'], t: ['en:jams', 'en:marmalades'], u: 'g', r: 'epsu', kc: 250 },
  biscuits:      { n: 'Biscuits',           e: '🍪', g: 'sucre',    k: ['biscuit', 'boudoir', 'speculoos', 'petit beurre', 'sable', 'cookie', 'madeleine', 'gaufrette', 'galette bretonne', 'palet', 'brownie', 'genoise', 'gateaux cuiller', 'gateaux a la cuiller', 'biscuit a la cuillere', 'biscuits a la cuillere', 'meringue', 'sables bretons'], t: ['en:biscuits', 'en:cookies', 'en:sponge-fingers'], u: 'g', r: 'epsu', kc: 470 },
  glace:         { n: 'Glace',              e: '🍨', g: 'surgele',  k: ['glace', 'sorbet', 'creme glacee', 'esquimau', 'magnum'], t: ['en:ice-creams', 'en:sorbets'], u: 'g', r: 'surg', kc: 220 },
  amandes:       { n: 'Amandes',            e: '🌰', g: 'sucre',    k: ['amande', 'poudre d amande', 'amandes effilees', 'amandes en poudre'], t: ['en:almonds'], u: 'g', r: 'epsu', kc: 600 },
  noix_coco:     { n: 'Noix de coco râpée', e: '🥥', g: 'sucre',    k: ['noix de coco', 'coco rapee', 'coco rape', 'coco', 'coco en poudre'], t: ['en:desiccated-coconut'], u: 'g', r: 'epsu', kc: 650 },
  fruits_secs:   { n: 'Fruits secs & noix', e: '🥜', g: 'sucre',    k: ['noix', 'cajou', 'pistache', 'cacahuete', 'raisins secs', 'abricots secs', 'pruneaux', 'datte', 'figues sechees', 'graines', 'sesame', 'pignons', 'pralin'], t: ['en:nuts', 'en:dried-fruits', 'en:seeds'], u: 'g', r: 'epsu', kc: 600 },
  /* 13/12/2026 : noisettes séparées des « Fruits secs & noix » (avant, des amandes ou des raisins secs en réserve les cochaient à tort) */
  noisettes:     { n: 'Noisettes',          e: '🌰', g: 'sucre',    k: ['noisette', 'poudre de noisette', 'noisettes en poudre', 'noisettes broyees', 'noisettes concassees', 'noisettes moulues', 'noisettes torrefiees'], t: ['en:hazelnuts', 'en:ground-hazelnuts'], u: 'g', r: 'epsu', kc: 630 },
  chocolat:      { n: 'Chocolat',           e: '🍫', g: 'sucre',    k: ['chocolat'], t: ['en:chocolates', 'en:dark-chocolates'], u: 'g', r: 'epsu', kc: 540 },
  lait_coco:     { n: 'Lait de coco',       e: '🥥', g: 'frais',    k: ['lait de coco', 'creme de coco'], t: ['en:coconut-milks'], u: 'ml', r: 'epis', kc: 190 },
  lait:          { n: 'Lait',               e: '🥛', g: 'frais',    k: ['lait ', 'lait concentre', 'lait ecreme', 'lait entier'], t: ['en:milks'], u: 'ml', r: 'cre', kc: 46 },
  beurre:        { n: 'Beurre',             e: '🧈', g: 'frais',    k: ['beurre', 'noix de beurre', 'noix de beurre', 'noisette de beurre'], t: ['en:butters'], u: 'g', r: 'cre', kc: 745 },
  oeuf:          { n: 'Œufs',               e: '🥚', g: 'frais',    k: ['oeuf', 'jaunes '], t: ['en:eggs', 'en:chicken-eggs'], u: 'p', pu: 55, r: 'cre', kc: 140 },
  brick:         { n: 'Feuilles de brick',  e: '🥟', g: 'frais',    k: ['brick', 'filo', 'phyllo', 'pastilla'], t: ['en:filo-pastries'], u: 'p', pu: 12, r: 'cre', kc: 300 },
  pate_feuilletee:{ n: 'Pâte feuilletée',   e: '🥐', g: 'frais',    k: ['pate feuilletee', 'feuilletee', 'pates feuilletees'], t: ['en:puff-pastries'], u: 'p', pu: 230, r: 'cre', kc: 400 },
  olives:        { n: 'Olives',             e: '🫒', g: 'epicerie', k: ['olive'], t: ['en:olives', 'en:green-olives', 'en:black-olives'], u: 'g', r: 'epis', kc: 150 },
  cornichons:    { n: 'Cornichons',         e: '🥒', g: 'epicerie', k: ['cornichon', 'pickles'], t: ['en:gherkins'], u: 'g', r: 'epis', kc: 25 },
  capres:        { n: 'Câpres',             e: '🫙', g: 'epicerie', k: ['capre'], t: ['en:capers'], u: 'g', r: 'epis', kc: 30 },  /* 07/12/2026 : séparées des cornichons */
  mayonnaise:    { n: 'Mayonnaise',         e: '🥚', g: 'epicerie', k: ['mayonnaise', 'mayo', 'aioli', 'tartare sauce'], t: ['en:mayonnaises'], u: 'g', r: 'epis', kc: 700 },
  ketchup:       { n: 'Ketchup / sauces',   e: '🍅', g: 'epicerie', k: ['ketchup', 'sauce barbecue', 'sauce bbq', 'sauce burger', 'sauce samourai', 'sauce algerienne', 'worcestershire', 'sauce nems', 'sauce chili'], t: ['en:ketchup', 'en:barbecue-sauces'], u: 'g', r: 'epis', kc: 110 },
  tahini:        { n: 'Tahini (crème de sésame)', e: '🥜', g: 'epicerie', k: ['tahin', 'puree de sesame', 'creme de sesame'], t: ['en:tahini'], u: 'g', r: 'epis', kc: 600 },
  beurre_cacahuete:{ n: 'Beurre de cacahuète', e: '🥜', g: 'epicerie', k: ['beurre de cacahuete', 'peanut butter', 'puree de cacahuete', 'puree d amande'], t: ['en:peanut-butters'], u: 'g', r: 'epsu', kc: 600 },
  pesto:         { n: 'Pesto',              e: '🌿', g: 'epicerie', k: ['pesto'], t: ['en:pestos'], u: 'g', r: 'epis', kc: 450 },
  sauce_tomate:  { n: 'Sauce tomate',       e: '🥫', g: 'epicerie', k: ['sauce tomate', 'coulis de tomate', 'coulis de tomates', 'passata', 'pulpe', 'tomates concassees', 'puree de tomate', 'tomates pelees', 'sugo', 'concentre de tomate', 'concentre de tomates'], t: ['en:tomato-sauces', 'en:tomato-pulps', 'en:crushed-tomatoes', 'en:canned-tomatoes'], u: 'g', r: 'conv', kc: 50 },
  haricots_blancs:{ n: 'Haricots blancs / flageolets', e: '🫘', g: 'epicerie', k: ['haricots blancs', 'flageolet', 'lingot', 'cassoulet'], t: ['en:white-beans', 'en:flageolet-beans'], u: 'g', r: 'conv', kc: 90 },
  haricots_rouges:{ n: 'Haricots rouges',   e: '🫘', g: 'epicerie', k: ['haricots rouges'], t: ['en:red-kidney-beans'], u: 'g', r: 'conv', kc: 100 },
  pois_chiches:  { n: 'Pois chiches',       e: '🫘', g: 'epicerie', k: ['pois chiche'], t: ['en:chickpeas'], u: 'g', r: 'conv', kc: 120 },
  lentilles:     { n: 'Lentilles',          e: '🫘', g: 'epicerie', k: ['lentille'], t: ['en:lentils'], u: 'g', r: 'fec', kc: 330 },
  mais:          { n: 'Maïs',               e: '🌽', g: 'epicerie', k: ['mais doux', 'mais '], t: ['en:sweet-corn'], u: 'g', r: 'conv', kc: 100 },

  aubergine:     { n: 'Aubergine',          e: '🍆', g: 'legume',   k: ['aubergine'], t: ['en:eggplants', 'en:aubergines'], u: 'g', pu: 300, r: 'fl', kc: 20 },
  brocoli:       { n: 'Brocoli',            e: '🥦', g: 'legume',   k: ['brocoli'], t: ['en:broccoli'], u: 'g', pu: 400, r: 'fl', kc: 35 },
  chou_fleur:    { n: 'Chou-fleur',         e: '🥦', g: 'legume',   k: ['chou fleur', 'romanesco'], t: ['en:cauliflowers'], u: 'g', pu: 800, r: 'fl', kc: 30 },
  chou:          { n: 'Chou',               e: '🥬', g: 'legume',   k: ['chou', 'choux de bruxelles', 'chou rouge', 'chou kale', 'kale', 'chou chinois', 'pak choi'], t: ['en:cabbages', 'en:brussels-sprouts'], u: 'g', pu: 1000, r: 'fl', kc: 30 },
  choucroute:    { n: 'Choucroute',         e: '🥬', g: 'legume',   k: ['choucroute'], t: ['en:sauerkrauts'], u: 'g', r: 'fl', kc: 20 },  /* 28/12/2026 */
  poireau:       { n: 'Poireaux',           e: '🥬', g: 'legume',   k: ['poireau'], t: ['en:leeks'], u: 'g', pu: 200, r: 'fl', kc: 30 },
  haricots_verts:{ n: 'Haricots verts',     e: '🫛', g: 'legume',   k: ['haricots verts', 'haricot vert', 'haricots beurre', 'mange tout'], t: ['en:green-beans'], u: 'g', r: 'fl', kc: 30 },
  petits_pois:   { n: 'Petits pois',        e: '🫛', g: 'legume',   k: ['petits pois', 'petit pois', 'pois gourmand', 'edamame', 'feves'], t: ['en:peas', 'en:garden-peas'], u: 'g', r: 'surg', kc: 80 },
  butternut:     { n: 'Courge / potiron',   e: '🎃', g: 'legume',   k: ['butternut', 'potiron', 'potimarron', 'courge', 'citrouille'], t: ['en:squashes', 'en:pumpkins'], u: 'g', pu: 1200, r: 'fl', kc: 40 },
  betterave:     { n: 'Betterave',          e: '🫜', g: 'legume',   k: ['betterave'], t: ['en:beetroots'], u: 'g', pu: 150, r: 'fl', kc: 45 },
  radis:         { n: 'Radis',              e: '🌱', g: 'legume',   k: ['radis'], t: ['en:radishes'], u: 'g', pu: 10, r: 'fl', kc: 15 },
  celeri:        { n: 'Céleri',             e: '🥬', g: 'legume',   k: ['celeri'], t: ['en:celery', 'en:celeriac'], u: 'g', pu: 600, r: 'fl', kc: 20 },
  fenouil:       { n: 'Fenouil',            e: '🌿', g: 'legume',   k: ['fenouil'], t: ['en:fennels'], u: 'g', pu: 300, r: 'fl', kc: 20 },
  asperge:       { n: 'Asperges',           e: '🌱', g: 'legume',   k: ['asperge'], t: ['en:asparagus'], u: 'g', pu: 20, r: 'fl', kc: 25 },
  artichaut:     { n: 'Artichaut',          e: '🌿', g: 'legume',   k: ['artichaut'], t: ['en:artichokes'], u: 'p', pu: 300, r: 'fl', kc: 45 },
  endive:        { n: 'Endives',            e: '🥬', g: 'legume',   k: ['endive', 'chicon'], t: ['en:endives', 'en:chicories'], u: 'g', pu: 120, r: 'fl', kc: 17 },
  /* 15/12/2026 : navet, panais et topinambour séparés (un panais en réserve cochait les topinambours d'une recette) */
  navet:         { n: 'Navet',              e: '🥕', g: 'legume',   k: ['navet', 'rutabaga'], t: ['en:turnips'], u: 'g', pu: 150, r: 'fl', kc: 25 },
  panais:        { n: 'Panais',             e: '🥕', g: 'legume',   k: ['panais'], t: ['en:parsnips'], u: 'g', pu: 150, r: 'fl', kc: 65 },
  topinambour:   { n: 'Topinambour',        e: '🥔', g: 'legume',   k: ['topinambour'], t: ['en:jerusalem-artichokes'], u: 'g', pu: 80, r: 'fl', kc: 75 },
  herbes:        { n: 'Herbes fraîches',    e: '🌿', g: 'legume',   k: ['estragon', 'thym', 'romarin', 'sauge', 'cerfeuil', 'herbes aromatiques', 'fines herbes', 'herbes fraiches'], t: ['en:herbs', 'en:fresh-herbs'], u: 'g', pu: 30, r: 'fl', kc: 40 },
  /* 15/12/2026 : herbes, fruits rouges, agrumes et poissons séparés (un persil en réserve cochait le basilic d'une recette) */
  basilic:       { n: 'Basilic',            e: '🌿', g: 'legume',   k: ['basilic'], t: ['en:basil'], u: 'g', pu: 30, r: 'fl', kc: 25 },
  persil:        { n: 'Persil',             e: '🌿', g: 'legume',   k: ['persil'], t: ['en:parsley'], u: 'g', pu: 30, r: 'fl', kc: 40 },
  coriandre:     { n: 'Coriandre',          e: '🌿', g: 'legume',   k: ['coriandre fraiche', 'feuilles de coriandre', 'coriandre'], t: ['en:coriander'], u: 'g', pu: 30, r: 'fl', kc: 25 },
  ciboulette:    { n: 'Ciboulette',         e: '🌿', g: 'legume',   k: ['ciboulette'], t: ['en:chives'], u: 'g', pu: 25, r: 'fl', kc: 30 },
  menthe:        { n: 'Menthe',             e: '🌿', g: 'legume',   k: ['menthe'], t: ['en:mint'], u: 'g', pu: 30, r: 'fl', kc: 45 },
  aneth:         { n: 'Aneth',              e: '🌿', g: 'legume',   k: ['aneth'], t: ['en:dill'], u: 'g', pu: 25, r: 'fl', kc: 45 },
  cebette:       { n: 'Oignon nouveau / cébette', e: '🧅', g: 'legume', k: ['cebette', 'cive', 'oignon vert', 'oignons verts', 'oignon nouveau', 'oignons nouveaux'], t: ['en:spring-onions'], u: 'p', pu: 20, r: 'fl', kc: 30 },
  gingembre:     { n: 'Gingembre',          e: '🫚', g: 'legume',   k: ['gingembre'], t: ['en:gingers'], u: 'g', r: 'fl', kc: 80 },
  piment:        { n: 'Piment frais',       e: '🌶️', g: 'legume',   k: ['piment'], t: ['en:chili-peppers'], u: 'g', pu: 10, r: 'fl', kc: 40 },
  tomate:        { n: 'Tomates',            e: '🍅', g: 'legume',   k: ['tomate'], t: ['en:tomatoes', 'en:cherry-tomatoes'], u: 'g', pu: 120, r: 'fl', kc: 20 },
  courgette:     { n: 'Courgette',          e: '🥒', g: 'legume',   k: ['courgette'], t: ['en:zucchini', 'en:courgettes'], u: 'g', pu: 250, r: 'fl', kc: 17 },
  champignon:    { n: 'Champignons',        e: '🍄', g: 'legume',   k: ['champignon'], t: ['en:mushrooms'], u: 'g', r: 'fl', kc: 25 },
  epinard:       { n: 'Épinards',           e: '🥬', g: 'legume',   k: ['epinard'], t: ['en:spinachs', 'en:spinach'], u: 'g', r: 'fl', kc: 25 },
  poivron:       { n: 'Poivron',            e: '🫑', g: 'legume',   k: ['poivron'], t: ['en:bell-peppers', 'en:sweet-peppers'], u: 'g', pu: 180, r: 'fl', kc: 30 },
  carotte:       { n: 'Carottes',           e: '🥕', g: 'legume',   k: ['carotte'], t: ['en:carrots'], u: 'g', pu: 100, r: 'fl', kc: 40 },
  avocat:        { n: 'Avocat',             e: '🥑', g: 'legume',   k: ['avocat', 'guacamole'], t: ['en:avocados'], u: 'p', pu: 150, r: 'fl', kc: 160 },
  concombre:     { n: 'Concombre',          e: '🥒', g: 'legume',   k: ['concombre'], t: ['en:cucumbers'], u: 'g', pu: 300, r: 'fl', kc: 13 },
  salade:        { n: 'Salade',             e: '🥗', g: 'legume',   k: ['salade', 'laitue', 'roquette', 'mache', 'batavia', 'mesclun', 'frisee', 'scarole', 'romaine'], t: ['en:salads', 'en:lettuces'], u: 'p', pu: 300, r: 'fl', kc: 15 },
  citron:        { n: 'Citron',             e: '🍋', g: 'legume',   k: ['citron'], t: ['en:lemons', 'en:limes'], u: 'p', pu: 120, r: 'fl', kc: 35 },
  clementine:    { n: 'Clémentines / mandarines', e: '🍊', g: 'legume', k: ['clementine', 'mandarine'], t: ['en:clementines', 'en:mandarins'], u: 'p', pu: 70, r: 'fl', kc: 47 },
  pamplemousse:  { n: 'Pamplemousse',       e: '🍊', g: 'legume',   k: ['pamplemousse'], t: ['en:grapefruits'], u: 'p', pu: 400, r: 'fl', kc: 42 },
  orange:        { n: 'Oranges',            e: '🍊', g: 'legume',   k: ['orange'], t: ['en:oranges'], u: 'p', pu: 200, r: 'fl', kc: 45 },
  poire:         { n: 'Poires',             e: '🍐', g: 'legume',   k: ['poire'], t: ['en:pears'], u: 'p', pu: 170, r: 'fl', kc: 55 },
  fraise:        { n: 'Fraises',            e: '🍓', g: 'legume',   k: ['fraise'], t: ['en:strawberries'], u: 'g', pu: 250, r: 'fl', kc: 32 },
  framboise:     { n: 'Framboises',         e: '🍓', g: 'legume',   k: ['framboise'], t: ['en:raspberries'], u: 'g', pu: 125, r: 'fl', kc: 52 },
  myrtille:      { n: 'Myrtilles',          e: '🫐', g: 'legume',   k: ['myrtille'], t: ['en:blueberries'], u: 'g', pu: 125, r: 'fl', kc: 57 },
  cerise:        { n: 'Cerises',            e: '🍒', g: 'legume',   k: ['cerise'], t: ['en:cherries'], u: 'g', pu: 250, r: 'fl', kc: 63 },
  fruits_rouges: { n: 'Fruits rouges',      e: '🍓', g: 'legume',   k: ['mure', 'groseille', 'cassis', 'fruits rouges', 'airelle', 'canneberge', 'cranberr'], t: ['en:red-fruits'], u: 'g', r: 'fl', kc: 45 },
  raisin:        { n: 'Raisin',             e: '🍇', g: 'legume',   k: ['raisin'], t: ['en:grapes'], u: 'g', r: 'fl', kc: 70 },
  kiwi:          { n: 'Kiwi',               e: '🥝', g: 'legume',   k: ['kiwi'], t: ['en:kiwis'], u: 'p', pu: 80, r: 'fl', kc: 60 },
  ananas:        { n: 'Ananas',             e: '🍍', g: 'legume',   k: ['ananas'], t: ['en:pineapples'], u: 'p', pu: 1000, r: 'fl', kc: 50 },
  mangue:        { n: 'Mangue',             e: '🥭', g: 'legume',   k: ['mangue', 'papaye', 'fruit de la passion', 'litchi'], t: ['en:mangoes'], u: 'p', pu: 400, r: 'fl', kc: 65 },
  peche:         { n: 'Pêches / abricots',  e: '🍑', g: 'legume',   k: ['peche', 'nectarine', 'abricot', 'brugnon', 'prune', 'mirabelle', 'reine claude'], t: ['en:peaches', 'en:apricots', 'en:plums'], u: 'p', pu: 150, r: 'fl', kc: 45 },
  melon:         { n: 'Melon / pastèque',   e: '🍈', g: 'legume',   k: ['melon', 'pasteque'], t: ['en:melons', 'en:watermelons'], u: 'p', pu: 800, r: 'fl', kc: 35 },
  /* 05/12/2026 : produits du calendrier des saisons */
  chataigne:     { n: 'Châtaignes',         e: '🌰', g: 'legume',   k: ['chataigne', 'marrons cuits', 'marrons entiers'], t: ['en:chestnuts'], u: 'g', r: 'fl', kc: 180 },
  coing:         { n: 'Coings',             e: '🍐', g: 'legume',   k: ['coing'], t: ['en:quinces'], u: 'p', pu: 300, r: 'fl', kc: 57 },
  kaki:          { n: 'Kakis',              e: '🟠', g: 'legume',   k: ['kaki', 'plaquemine'], t: ['en:persimmons'], u: 'p', pu: 200, r: 'fl', kc: 70 },
  physalis:      { n: 'Physalis',           e: '🟡', g: 'legume',   k: ['physalis', 'amour en cage'], t: ['en:physalis'], u: 'g', r: 'fl', kc: 53 },
  crosnes:       { n: 'Crosnes',            e: '🥔', g: 'legume',   k: ['crosne'], t: ['en:chinese-artichokes'], u: 'g', r: 'fl', kc: 80 },
  salsifis:      { n: 'Salsifis',           e: '🥕', g: 'legume',   k: ['salsifis', 'scorsonere'], t: ['en:salsify'], u: 'g', r: 'fl', kc: 75 },
  rhubarbe:      { n: 'Rhubarbe',           e: '🌿', g: 'legume',   k: ['rhubarbe'], t: ['en:rhubarbs'], u: 'g', pu: 150, r: 'fl', kc: 20 },
  germes_soja:   { n: 'Germes de soja',     e: '🌱', g: 'legume',   k: ['germes de soja', 'pousses de soja', 'germes'], t: ['en:bean-sprouts'], u: 'g', r: 'fl', kc: 30 },
  figue:         { n: 'Figues',             e: '🫐', g: 'legume',   k: ['figue'], t: ['en:figs'], u: 'p', pu: 50, r: 'fl', kc: 70 },
  blette:        { n: 'Blettes',            e: '🥬', g: 'legume',   k: ['blette', 'bette', 'cotes de blette'], t: ['en:chards', 'en:swiss-chards'], u: 'g', r: 'fl', kc: 20 },
  grenade:       { n: 'Grenade',            e: '🍎', g: 'legume',   k: ['grenade'], t: ['en:pomegranates'], u: 'p', pu: 300, r: 'fl', kc: 80 },
  pomme:         { n: 'Pommes',             e: '🍎', g: 'legume',   k: ['pomme'], t: ['en:apples'], u: 'p', pu: 150, r: 'fl', kc: 55 },
  banane:        { n: 'Bananes',            e: '🍌', g: 'legume',   k: ['banane'], t: ['en:bananas'], u: 'p', pu: 120, r: 'fl', kc: 90 },

  /* Placard : on suppose souvent qu'on les a (réglable dans « Mon placard ») */
  sel:           { n: 'Sel',                e: '🧂', g: 'epicerie', k: ['sel ', 'sel fin', 'gros sel', 'fleur de sel', 'sel de guerande', 'sel gris', 'sel de mer', 'sel marin', 'sel rose', 'sel de l himalaya'], t: ['en:salts', 'en:sea-salts'], p: 1, u: 'g', r: 'epis', kc: 0 },
  poivre:        { n: 'Poivre',             e: '🫙', g: 'epicerie', k: ['poivre', 'poivre noir', 'poivre blanc', 'poivre gris', 'poivre en grains', 'poivre moulu', 'mignonnette', 'poivre rose', 'baies roses', 'poivre de sichuan', 'poivre du sichuan', 'baies de sichuan', 'poivre de timut'], t: ['en:peppers-spice', 'en:black-peppers', 'en:white-peppers', 'en:pink-peppercorns', 'en:sichuan-peppers'], p: 1, u: 'g', r: 'epis', kc: 0 },
  /* ancien ingrédient regroupé, gardé pour les réserves déjà enregistrées : plus proposé ni reconnu */
  sel_poivre:    { n: 'Sel et poivre',      e: '🧂', g: 'epicerie', k: [], t: [], old: 1, u: 'g', r: 'epis', kc: 0 },
  huile:         { n: 'Huile',              e: '🫒', g: 'epicerie', k: ['huile', 'huile d olive', 'pepins de raisin', 'huile de pepins'], t: ['en:olive-oils', 'en:vegetable-oils'], p: 1, u: 'ml', r: 'epis', kc: 900, d: 0.92 },
  oignon:        { n: 'Oignon',             e: '🧅', g: 'legume',   k: ['oignon'], t: ['en:onions'], p: 1, u: 'g', pu: 100, r: 'fl', kc: 40 },
  /* 19/12/2026 (demande utilisateur) : l'échalote n'est pas un oignon, produit séparé (pas d'équivalence) */
  echalote:      { n: 'Échalote',           e: '🧅', g: 'legume',   k: ['echalote', 'echalion'], t: ['en:shallots'], p: 1, u: 'g', pu: 25, r: 'fl', kc: 72 },
  ail:           { n: 'Ail',                e: '🧄', g: 'legume',   k: ['ail '], t: ['en:garlic'], p: 1, u: 'p', pu: 5, r: 'fl', kc: 130 },
  farine:        { n: 'Farine',             e: '🌾', g: 'epicerie', k: ['farine'], t: ['en:flours', 'en:wheat-flours'], p: 1, u: 'g', r: 'epsu', kc: 350 },
  /* 16/12/2026 : les sortes de sucre ne se confondent plus (le sucre semoule ne coche pas le sucre glace). « Sucre » = sucre blanc en poudre. */
  sucre:         { n: 'Sucre semoule',      e: '🍬', g: 'epicerie', k: ['sucre', 'sucre semoule', 'sucre en poudre', 'sucre blanc', 'sucre cristal', 'sucre cristallise', 'sucre fin', 'sucre extra fin', 'sucre en morceaux', 'sucre morceaux', 'morceaux de sucre', 'sucre de betterave'], t: ['en:sugars', 'en:white-sugars'], p: 1, u: 'g', r: 'epsu', kc: 400 },
  sucre_glace:   { n: 'Sucre glace',        e: '🍬', g: 'epicerie', k: ['sucre glace', 'sucre impalpable'], t: ['en:icing-sugars', 'en:powdered-sugars'], u: 'g', r: 'epsu', kc: 400 },
  cassonade:     { n: 'Cassonade / sucre roux', e: '🍬', g: 'epicerie', k: ['cassonade', 'cassonnade', 'sucre roux', 'sucre de canne', 'sucre brun', 'sucre complet', 'sucre blond', 'rapadura', 'muscovado', 'sucre de coco'], t: ['en:brown-sugars', 'en:cane-sugars'], u: 'g', r: 'epsu', kc: 390 },
  vergeoise:     { n: 'Vergeoise',          e: '🍬', g: 'epicerie', k: ['vergeoise', 'vergeoise brune', 'vergeoise blonde'], t: ['en:vergeoise'], u: 'g', r: 'epsu', kc: 390 },
  sucre_vanille: { n: 'Sucre vanillé',      e: '🍬', g: 'epicerie', k: ['sucre vanille', 'sucre vanilline', 'sachet de sucre vanille', 'sachets de sucre vanille'], t: ['en:vanilla-sugars'], u: 'p', pu: 8, r: 'epsu', kc: 400 },
  sucre_perle:   { n: 'Sucre perlé / grains', e: '🍬', g: 'epicerie', k: ['sucre perle', 'sucre en grains', 'sucre grains', 'grains de sucre'], t: ['en:pearl-sugars'], u: 'g', r: 'epsu', kc: 400 },
  sucre_gelifiant:{ n: 'Sucre gélifiant',   e: '🍬', g: 'epicerie', k: ['sucre gelifiant', 'sucre special confiture', 'sucre pour confiture'], t: ['en:jam-sugars'], u: 'g', r: 'epsu', kc: 400 },
  edulcorant:    { n: 'Édulcorant (stévia…)', e: '🍬', g: 'epicerie', k: ['stevia', 'edulcorant', 'canderel', 'sucralose', 'aspartame', 'erythritol', 'xylitol'], t: ['en:sweeteners'], u: 'g', r: 'epsu', kc: 0 },
  /* 11/12/2026 : épices courantes séparées (avant, toutes comptaient comme « Épices » : curry vu en réserve à tort) */
  curry:         { n: 'Curry',            e: '🍛', g: 'epicerie', k: ['curry', 'poudre de curry', 'pate de curry'], t: ['en:curry-powders'], p: 1, u: 'g', r: 'epis', kc: 325 },
  cumin:         { n: 'Cumin',            e: '🫙', g: 'epicerie', k: ['cumin', 'graines de cumin', 'cumin en graines'], t: ['en:cumin'], p: 1, u: 'g', r: 'epis', kc: 375 },
  paprika:       { n: 'Paprika',          e: '🫙', g: 'epicerie', k: ['paprika'], t: ['en:paprika'], p: 1, u: 'g', r: 'epis', kc: 280 },
  cannelle:      { n: 'Cannelle',         e: '🪵', g: 'epicerie', k: ['cannelle'], t: ['en:cinnamon'], p: 1, u: 'g', r: 'epis', kc: 250 },
  curcuma:       { n: 'Curcuma',          e: '🟡', g: 'epicerie', k: ['curcuma'], t: ['en:turmeric'], p: 1, u: 'g', r: 'epis', kc: 310 },
  muscade:       { n: 'Muscade',          e: '🌰', g: 'epicerie', k: ['muscade', 'noix de muscade'], t: ['en:nutmegs'], p: 1, u: 'g', r: 'epis', kc: 525 },
  piment_poudre: { n: 'Piment en poudre', e: '🌶️', g: 'epicerie', k: ['piment en poudre', 'piment d espelette', 'espelette', 'piment de cayenne', 'cayenne', 'poudre de chili', 'pointe de piment', 'pincee de piment'], t: ['en:chili-powders'], p: 1, u: 'g', r: 'epis', kc: 300 },
  ras_el_hanout: { n: 'Ras el hanout',    e: '🫙', g: 'epicerie', k: ['ras el hanout', 'raz el hanout'], t: ['en:ras-el-hanout'], p: 1, u: 'g', r: 'epis', kc: 300 },
  epices:        { n: 'Autres épices',      e: '🌶️', g: 'epicerie', k: ['epice', 'sumac', 'clou de girofle', 'genievre', 'baies de genievre', 'clous de girofle', 'cajun', 'gingembre en poudre', 'gingembre moulu', 'mélange 4 epices', 'quatre epices', 'safran', 'cardamome', 'badiane', 'anis', 'garam masala', 'graines de coriandre', 'coriandre en graines', 'graines de fenouil', 'graines de moutarde', 'graines d anis', 'graines de carvi'], t: ['en:spices'], p: 1, u: 'g', r: 'epis', kc: 300 },
  moutarde:      { n: 'Moutarde',           e: '🟡', g: 'epicerie', k: ['moutarde'], t: ['en:mustards'], p: 1, u: 'g', r: 'epis', kc: 150 },
  vinaigre:      { n: 'Vinaigre',           e: '🍶', g: 'epicerie', k: ['vinaigre'], t: ['en:vinegars'], p: 1, u: 'ml', r: 'epis', kc: 20 },
  bouillon:      { n: 'Bouillon',           e: '🍲', g: 'epicerie', k: ['bouillon', 'fond de volaille', 'fond de veau', 'fond brun'], t: ['en:broths', 'en:stock-cubes'], p: 1, u: 'p', pu: 10, r: 'epis', kc: 250 },
  sauce_soja:    { n: 'Sauce soja',         e: '🥢', g: 'epicerie', k: ['soja', 'soy', 'tamari', 'nuoc mam', 'sauce poisson', 'sauce huitre', 'sauce teriyaki', 'sauce de poisson', 'sauce d huitre', 'sauce de soja'], t: ['en:soy-sauces'], p: 1, u: 'ml', r: 'epis', kc: 60, d: 1.1 },
  levure_maltee: { n: 'Levure maltée (flocons)', e: '🌾', g: 'epicerie', k: ['levure maltee', 'flocons de levure', 'levure nutritionnelle', 'levure en paillettes'], t: ['en:nutritional-yeasts'], u: 'g', r: 'epsu', kc: 340 },
  bicarbonate:   { n: 'Bicarbonate alimentaire', e: '🧂', g: 'epicerie', k: ['bicarbonate', 'bicarbonate alimentaire', 'bicarbonate de soude', 'bicarbonate de sodium'], t: ['en:baking-sodas'], p: 1, u: 'g', r: 'epsu', kc: 0 },  /* 19/12/2026 */
  levure:        { n: 'Levure chimique',    e: '🧁', g: 'epicerie', k: ['levure', 'levure chimique', 'poudre a lever'], t: ['en:baking-powders'], p: 1, u: 'g', pu: 11, r: 'epsu', kc: 100 },
  levure_boulangere: { n: 'Levure boulangère', e: '🍞', g: 'epicerie', k: ['levure boulangere', 'levure de boulanger', 'levure du boulanger', 'levure deshydratee', 'levure seche', 'levure fraiche', 'levure de biere'], t: ['en:bakers-yeasts'], p: 1, u: 'g', pu: 8, r: 'epsu', kc: 330 },
  chapelure:     { n: 'Chapelure',          e: '🍞', g: 'epicerie', k: ['chapelure', 'panure'], t: ['en:breadcrumbs'], p: 1, u: 'g', r: 'epis', kc: 380 },
  cacao:         { n: 'Cacao en poudre',    e: '🍫', g: 'epicerie', k: ['cacao', 'chocolat en poudre', 'nesquik', 'poulain', 'banania'], t: ['en:cocoa-powders'], p: 1, u: 'g', r: 'epsu', kc: 380 },
  cafe:          { n: 'Café',               e: '☕', g: 'epicerie', k: ['cafe', 'expresso', 'espresso', 'nescafe', 'chicoree'], t: ['en:coffees'], p: 1, u: 'ml', r: 'boi', kc: 2 },
  vin_blanc:     { n: 'Vin blanc (cuisine)', e: '🍷', g: 'epicerie', k: ['vin blanc', 'muscadet', 'chardonnay', 'riesling', 'sylvaner', 'gewurztraminer', 'champagne', 'vin blanc sec'], t: ['en:white-wines'], p: 1, u: 'ml', r: 'boi', kc: 75 },
  vin_rouge:     { n: 'Vin rouge (cuisine)', e: '🍷', g: 'epicerie', k: ['vin rouge', 'beaujolais', 'cotes du rhone', 'merlot', 'pinot noir', 'cabernet'], t: ['en:red-wines'], p: 1, u: 'ml', r: 'boi', kc: 85 },  /* 07/12/2026 : séparé de l'alcool */
  herbes_seches: { n: 'Herbes de Provence', e: '🌿', g: 'epicerie', k: ['herbes de provence', 'origan', 'herbes sechees', 'laurier', 'thym seche', 'romarin seche'], t: ['en:dried-herbs'], p: 1, u: 'g', r: 'epis', kc: 270 },
  vanille:       { n: 'Vanille',            e: '🌼', g: 'epicerie', k: ['vanille', 'extrait de vanille', 'arome vanille', 'gousse de vanille', 'gousses de vanille', 'vanille liquide', 'poudre de vanille'], t: ['en:vanilla'], p: 1, u: 'p', pu: 3, r: 'epsu', kc: 0 },
  /* 16/12/2026 : Maïzena = fécule de maïs (même produit) */
  maizena:       { n: 'Maïzena / fécule de maïs', e: '🌽', g: 'epicerie', k: ['maizena', 'fecule', 'fecule de mais', 'amidon de mais', 'farine de mais fine', 'maizena fleur de mais', 'fleur de mais'], t: ['en:starches', 'en:corn-starches'], p: 1, u: 'g', r: 'epsu', kc: 360 },
  gelatine:      { n: 'Gélatine / agar-agar', e: '🍮', g: 'epicerie', k: ['gelatine', 'agar', 'gelee au madere', 'gelee au porto'], t: ['en:gelatins'], p: 1, u: 'g', pu: 2, r: 'epsu', kc: 340 },
  alcool:        { n: 'Alcool (rhum, cognac…)', e: '🥃', g: 'epicerie', k: ['rhum', 'cognac', 'porto', 'kirsch', 'amaretto', 'vermouth', 'calvados', 'armagnac', 'whisky', 'grand marnier', 'cointreau', 'biere', 'madere', 'marsala'], t: ['en:rums', 'en:cognacs'], p: 1, u: 'ml', r: 'boi', kc: 230 },
  eau_fleur:     { n: 'Eau de fleur d’oranger', e: '🌸', g: 'epicerie', k: ['fleur d oranger', 'eau de rose'], t: [], p: 1, u: 'ml', r: 'epsu', kc: 0 },
  miel:          { n: 'Miel',               e: '🍯', g: 'sucre',    k: ['miel'], t: ['en:honeys'], p: 1, u: 'g', r: 'epsu', kc: 320, d: 1.4 }
};

/* « Mes recettes » : d'où Friscan lit tes recettes (les mêmes adresses que dans ton site Mes recettes) */
const MES_RECETTES = {
  site: '../recettes/', /* 11/12/2026 : le Livre de ce site (l'ancien site « recettes » est figé et n'a pas les nouvelles images) */
  csv: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQMnEn2pPvoE5A4ISSaLKhvtIB5kH5AnrJkHClyA79NkJQy2AUOuJSXCxmsK3lQ-DcfoITMzv_t22SV/pub?gid=943090944&single=true&output=csv',
  fiches: 'https://script.google.com/macros/s/AKfycbwht5jYQBk8aX5eHREIhutLfSy5UwE3DSldTOZB9F7zEH-mqDCRFkUMiGYOXb1ftsZV/exec',
  /* script qui reçoit les commentaires (le même que Mes recettes) ; vide = formulaire masqué */
  comment: 'https://script.google.com/macros/s/AKfycbziHIdVkqXG_zVHB9_NZ1TnZlt2RoneqWL1JRqambljlUHGbO2pBuutN1DU5qUwGqh2/exec',
  /* script des statistiques (le même que Mes recettes) ; vide = aucun suivi */
  stats: 'https://script.google.com/macros/s/AKfycbwbubCebmWiFyaQbT0CgBXd83glv9_hEHc5u9IYhfpECA1Swl5hDSUq8yxCs4Sr_hPjCw/exec'
};
/* Couleurs des catégories de « Mes recettes » */
const MINE_COLORS = {
  'Apéritif': ['#bfe8ee', '#8fd3dd'], 'Entrée': ['#ffd9c7', '#ffb899'], 'Plat': ['#d9d0f5', '#b9a8ee'],
  'Plat unique': ['#fff1b8', '#f8d96b'], 'Plat unique Végétarien': ['#cdeccb', '#9fd89a'], 'Accompagnement': ['#ffd0e0', '#f6a6c3'],
  'Préparation salée': ['#c9e1fb', '#9cc6f2'], 'Dessert': ['#ffe0b3', '#fbc16b'], 'Préparation sucrée': ['#d6f0e6', '#8fd6bd'], 'Biscuits': ['#e9d6f2', '#d0a9e6']
};

/* Équivalences : si la recette demande X, ces produits font aussi l'affaire */
const SUBST = {
  fromage_rape: ['fromage', 'parmesan', 'raclette'],
  fromage: ['fromage_rape', 'raclette', 'parmesan', 'mozzarella', 'chevre', 'feta', 'bleu'],
  parmesan: ['fromage_rape'],
  pain: ['pain_mie'],
  pain_mie: ['pain'],
  poulet: ['dinde'],
  saumon_fume: ['truite_fumee'],
  saumon: ['poisson_blanc'],
  /* 15/12/2026 : une recette qui demande « du poisson blanc », « des herbes fraîches » ou « des fruits rouges » accepte chacun d'eux */
  poisson_blanc: ['cabillaud', 'dorade', 'bar', 'sole'],
  herbes: ['basilic', 'persil', 'coriandre', 'ciboulette', 'menthe', 'aneth'],
  fruits_rouges: ['fraise', 'framboise', 'myrtille', 'cerise'],
  lait: ['lait_vegetal'],
  fromage_frais: ['ricotta', 'mascarpone'],
  creme: ['creme_liquide', 'creme_liquide_legere', 'creme_epaisse', 'creme_epaisse_legere', 'mascarpone'],  /* 16/12/2026 : « crème » tout court accepte chaque sorte */
  jambon: ['saucisson'],
  steak_hache: ['boeuf'],
  saucisse: ['boudin'],
  pates: ['raviolis'],
  sauce_tomate: ['tomate'],
  sel: ['sel_poivre'],
  poivre: ['sel_poivre'],
  sel_poivre: ['sel', 'poivre']
};

/* 10/12/2026 : l'eau du robinet est toujours là. Une ligne de recette qui ne parle que d'eau (« 50 cl d'eau tiède »,
   « 1 filet d'eau froide salée ») n'est jamais à acheter, ni à ranger, ni comptée comme manquante.
   Restent de vrais produits : eau de fleur d'oranger, de rose, eau-de-vie, eau gazeuse/pétillante, eau de coco,
   et toute ligne qui cite autre chose (« 1 cube de bouillon dans 50 cl d'eau »).
   30/12/2026 (demande d'Olivier) : même règle pour les glaçons et la glace pilée (« 2 à 3 glaçons ») ;
   la glace en dessert, le sucre glace et les glaçons d'autre chose (bouillon…) restent des produits. */
function estEau(t) {
  const n = ' ' + String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/œ/g, 'oe')
    .replace(/\b(glacons?|(cubes?|pains?) de glace|glace (pilee|concassee|en cubes?))\b/g, ' eau ')
    .replace(/(\d)([a-z])/g, '$1 $2')  /* 19/12/2026 : « 250g », « 60ml » collés */
    .replace(/(cuill?eres?|c)\s*(a|de)\s*(cafe|the|soupe|s|c)\b/g, ' ').replace(/[^a-z0-9]+/g, ' ') + ' ';
  if (!/ eau /.test(n) || /eau (de )?(vie|fleur|rose|coco|mer)|fleur d oranger|gazeuse|petillante/.test(n)) return false;
  const reste = n.replace(/ (\d+|[a-z]|cl|ml|dl|l|g|gr|kg|litres?|de|du|des|la|le|les|un|une|eau|eaux|froide|chaude|tiede|bouillante|glacee|glacees?|fraiche|salee|temperee|ambiante|temperature|robinet|filtree|minerale|plate|cuisson|pour|peu|filet|verres?|bols?|tasses?|cs|cc|cas|cac|environ|ou|plus|et|si|besoin|necessaire|selon|a|au|volume|quantite|suffisante|qs|tres|bien|soupe|cafe|the|demi|approximativement|approx|peu|pres|quelques|poignees?|petite?s?|grande?s?|gros|grosses?|servir|service)(?= )/g, ' ').trim();
  return !reste;
}

/* Placard coché par défaut au premier lancement */
const PLACARD_DEFAUT = ['sel', 'poivre', 'huile', 'oignon', 'ail', 'farine', 'sucre', 'epices'];

/* Ajouts rapides (produits souvent sans code-barres) */
const RAPIDES = ['tomate', 'courgette', 'aubergine', 'pdt', 'carotte', 'champignon', 'poivron', 'brocoli', 'poireau', 'haricots_verts', 'butternut', 'avocat', 'citron', 'salade', 'concombre', 'herbes', 'pomme', 'banane', 'orange', 'fruits_rouges', 'oeuf', 'pain'];

/* Couleurs par catégorie (reprises de « Mes recettes ») */
const CATS = {
  'Apéritif':          ['#bfe8ee', '#8fd3dd'],
  'Entrée':            ['#ffd9c7', '#ffb899'],
  'Plat':              ['#d9d0f5', '#b9a8ee'],
  'Plat végétarien':   ['#cdeccb', '#9fd89a'],
  'Dessert':           ['#ffe0b3', '#fbc16b']
};

/* ing : [ingrédient, quantité, optionnel?, libellé affiché (facultatif)] */
/* 11/12/2026 : plus de recettes codées ici. Toutes les recettes viennent du Livre (Sheet « Liste de recettes » + fiches Google Docs),
   lues par livre.js. Les 66 anciennes « recettes intégrées » sont devenues des fiches du Livre (8 doublons remplacés par la fiche
   existante). RECETTES reste vide pour les pages qui la testent encore ; RECETTES_ANCIENNES relie un ancien id à sa fiche (slug). */
const RECETTES = [];
const RECETTES_ANCIENNES = {
  'omelette-fromage': 'omelette-au-fromage',
  'carbonara': 'pates-carbonara',
  'croque-monsieur': 'croque-monsieur',
  'tarte-fine-tomate': 'tarte-a-la-tomate-et-a-la-moutarde',
  'salade-pates-thon': 'salade-de-pates-au-thon',
  'riz-saute': 'riz-saute-aux-ufs',
  'wraps-poulet-avocat': 'wraps-poulet-avocat',
  'quesadillas': 'quesadillas-au-fromage',
  'pates-saumon': 'pates-au-saumon-fume',
  'pates-pesto': 'pates-au-pesto',
  'pates-tomate': 'pates-sauce-tomate-a-l-ail',
  'oeufs-brouilles-champignons': 'ufs-brouilles-aux-champignons',
  'shakshuka': 'shakshuka',
  'courgettes-feta': 'poelee-de-courgettes-a-la-feta',
  'salade-grecque': 'salade-grecque-a-la-feta',
  'poulet-curry-coco': 'poulet-curry-coco',
  'chili-express': 'chili-con-carne-express',
  'pdt-lardons': 'pommes-de-terre-sautees-aux-lardons',
  'veloute-courgette': 'veloute-de-courgette-au-fromage-frais',
  'tartines-tomate-mozza': 'tartines-tomate-mozza',
  'caprese': 'salade-caprese',
  'houmous': 'houmous-citron-et-epices',
  'dal-coco': 'dhal-de-lentilles-corail-cremeux-et-riz-basmati',
  'nouilles-poulet': 'nouilles-sautees-au-poulet',
  'saumon-citron-riz': 'saumon-poele-au-citron',
  'feuilletes-jambon': 'feuilletes-jambon-fromage',
  'wraps-saumon': 'roules-saumon-fromage-frais',
  'salade-riz': 'salade-de-riz',
  'avocat-surimi': 'avocats-au-surimi',
  'omelette-epinards-chevre': 'omelette-epinards-chevre',
  'pates-chorizo': 'pates-chorizo-poivron',
  'saucisses-pdt': 'saucisses-fumees-et-pommes-de-terre-rissolees',
  'pain-perdu': 'pain-perdu',
  'mug-cake': 'gateau-au-chocolat-minute-micro-ondes',
  'yaourt-pomme': 'yaourt-pomme-cannelle',
  'banane-chocolat': 'bananes-poelees-au-chocolat-fondu',
  'pancakes': 'pancakes-americains-ultra-fluffy-au-sirop-d-erable',
  'aubergines-roties': 'aubergines-roties-au-yaourt',
  'ratatouille-express': 'poelee-facon-ratatouille-et-feta',
  'pates-aubergine': 'pates-a-l-aubergine-alla-norma',
  'brocoli-ail-soja': 'brocoli-saute-a-l-ail-sauce-soja',
  'gnocchis-poeles': 'gnocchis-poeles-au-parmesan',
  'crevettes-ail': 'crevettes-a-l-ail-et-au-persil',
  'poisson-citron': 'poisson-blanc-au-citron',
  'moules-marinieres': 'moules-marinieres',
  'veloute-potiron': 'soupe-de-butternut-creme-de-coco-et-curry',
  'poireaux-vinaigrette': 'poireaux-vinaigrette',
  'haricots-verts-ail': 'haricots-verts-a-l-ail',
  'steak-haricots': 'steak-poele-et-haricots-verts',
  'porc-moutarde': 'cotes-de-porc-a-la-moutarde',
  'tofu-saute': 'tofu-saute-aux-legumes',
  'salade-endives': 'endives-aux-noix-et-au-roquefort',
  'salade-quinoa': 'salade-de-quinoa',
  'pizza-tortilla': 'pizza-express-sur-tortilla',
  'pizza-maison': 'pizza-maison',
  'tartine-avocat-oeuf': 'tartine-avocat-et-uf',
  'tartine-sardines': 'tartines-de-sardines',
  'raviolis-creme': 'raviolis-creme-et-herbes',
  'patate-douce-puree': 'puree-de-patate-douce',
  'porridge': 'porridge-aux-fruits',
  'salade-fruits': 'salade-de-fruits',
  'tiramisu-express': 'tiramisu-express-en-verrine',
  'smoothie': 'smoothie-banane-fruits-rouges',
  'poires-chocolat': 'poires-au-chocolat',
  'chou-fleur-roti': 'chou-fleur-roti-aux-epices',
  'croque-raclette': 'croques-raclette-jambon'
};

/* 12/12/2026 : reconnaissance rapide d'un texte -> ingrédient, partagée par toutes les pages.
   Même règle qu'avant (mot-clé au début d'un mot, le plus tôt dans le texte, puis le plus long ;
   un mot-clé terminé par une espace doit être un mot entier), mais les mots-clés sont normalisés
   une seule fois et rangés par leurs 2 premières lettres : on ne teste que ceux qui peuvent
   commencer à chaque mot du texte. Résultats mémorisés. sansAnciens : ignore les ingrédients « old ». */
const devineIng = (() => {
  const nz = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/œ/g, 'oe').replace(/[^a-z0-9]+/g, ' ').trim();
  const idx = [null, null], memo = [new Map(), new Map()];
  function index(so) {
    const b = new Map(); let n = 0;
    for (const id of Object.keys(ING)) { if (so && ING[id].old) continue;
      for (const k of ING[id].k) { const c = nz(k); if (!c) continue; const pat = ' ' + c + (k.slice(-1) === ' ' ? ' ' : '');
        const key = pat.substr(1, 2); if (!b.has(key)) b.set(key, []); b.get(key).push([id, pat, n++]); } }
    return b;
  }
  return function (t, sansAnciens) {
    const so = sansAnciens ? 1 : 0, txt = ' ' + nz(t).replace(/\b(?:c|cuil[a-z]*) a cafe\b/g, ' ').replace(/ +/g, ' ').trim() + ' ';   /* « 1 cuillère à café de cumin » n'est pas du café (23/12/2026) */
    const m = memo[so]; if (m.has(txt)) return m.get(txt);
    const b = idx[so] || (idx[so] = index(so));
    let best = null;
    if (estEau(t)) { m.set(txt, null); return null; }   /* 30/12/2026 : « eau glacée » ou « glace pilée » n'est pas de la glace */
    for (let i = 0; i < txt.length - 1 && !best; i++) {
      if (txt[i] !== ' ') continue;
      let bl = 0, bn = 1e9;
      for (const key of [txt.substr(i + 1, 2), txt.substr(i + 1, 1)]) {
        const L = b.get(key); if (!L) continue;
        for (const [id, pat, n] of L) if ((pat.length > bl || (pat.length === bl && n < bn)) && txt.startsWith(pat, i)) { best = id; bl = pat.length; bn = n; }
      }
    }
    m.set(txt, best); return best;
  };
})();
