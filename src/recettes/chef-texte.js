/* Mes recettes — texte lu par Chef Louise et Chef Gabriel (10/12/2026).
   Sorti tel quel de index.html pour que le Livre, le Batch cooking et generer-voix.html
   produisent exactement les mêmes phrases : les voix sont retrouvées par le texte exact (audio/index.json). */
function noLinks(t){
  var x0=String(t).replace(/cuisine oph[eé]lie|popote et potager/gi,"");
  if(x0!==String(t)){var w0=x0.replace(/[:;,\-–()]/g," ").split(/\s+/).filter(Boolean);return w0.length<=6?"":x0.replace(/\s{2,}/g," ").replace(/(?:[\s,;:\-–]+(?:de|du|des|par|chez|sur|via|voir|ici|et|à retrouver|à voir|à lire|à consulter))*[\s:;,\-–]*$/i,"").trim()}
  var x=String(t).replace(/(?:\b(?:sur|via|ici)\s+)?\(?\b(?:https?:\/\/|www\.)[^\s)]+\)?/gi,"").replace(/(?:\b(?:sur|via|ici)\s+)?\b(?:youtube\.com|youtu\.be|dailymotion\.com|instagram\.com|facebook\.com|tiktok\.com)\S*/gi,"").replace(/\s{2,}/g," ").trim();
  var n=String(t).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9 ]+/g," ").replace(/\s+/g," ").trim();
  var o=String(t).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
  if(/^(sources?|references?|credits?)\b(?! de chaleur)[^:]{0,20}:/.test(o)||/^(sources?|references?|credits?)$/.test(n))return"";
  if(/^(inspire(?:e)? (?:de|par)|d apres|adapte(?:e)? (?:de|d)|merci a)\b/.test(n)&&n.split(" ").length<=12)return"";
  if(/^(youtube|video|videos|lien|liens)$/.test(n)||/^(reference|references|source|sources|lien|liens|video|videos|voir) (youtube|video|videos|lien|ici|web|internet|en ligne)$/.test(n))return"";
  if(x===String(t).trim())return t;
  var w=x.replace(/[:;,\-–()]/g," ").split(/\s+/).filter(Boolean);
  return w.length<=6?"":x.replace(/[\s:;,\-–]+$/,"")
}
/* nettoyage des fiches : noms de personnes, sites, sources, origine */
/* Nettoyage des fiches : noms de personnes, sites, sources, origine d'une recette */
/* Nettoyage des fiches : noms de personnes, sites, sources, origine d'une recette */
var REFS_RE = /(?:oph[eé]lie|popott?e(?: et potager)?|(?:laurent )?mariotte|julie andrieu|cooking with morgane|ca drache en nord|la cuisine de thomas|harmonie ?cuisine|c\. felder|marmiton|you ?tube|[a-z0-9-]+\.(?:com|net|fr|org|be|ch|io|info|eu)\b)/gi;
function mots_(s) { return String(s).replace(/[:;,\-–()"«»]/g, ' ').split(/\s+/).filter(Boolean); }
function nrm_(s) { return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').replace(/\b(?:et|and)\b/g, ' ').replace(/\s+/g, ' ').trim(); }

function nettoyerLigne_(t, nom) {
  var s = String(t).trim();
  if (/^ins[eé]rez votre texte/i.test(s)) return '';
  if (/^(?:son |l[’']?)?origine\b/i.test(s)) return '';
  var phrases = s.split(/(?<=[.!?])\s+/), i0 = -1;
  for (var i = 0; i < phrases.length; i++) {
    if (/(?:^|[\s,;(])(?:[àa] l[’']origine|originaire|doit son nom)(?![a-zà-ÿ])/i.test(phrases[i])) { i0 = i; break; }
  }
  if (i0 === 0) return '';
  if (i0 > 0) s = phrases.slice(0, i0).join(' ').trim();
  s = s.replace(/\s*\((?:internet|[eé]cole h[oô]teli[eè]re|source[^)]*|d[’']apr[eè]s[^)]*)\)/gi, '');   // « Version 2 (Internet) » -> « Version 2 »
  var avant = s;
  s = s.replace(REFS_RE, '').replace(/\(\s*\)/g, '').replace(/\s{2,}/g, ' ').trim();
  if (s !== avant) {
    if (mots_(s).length <= 6) return '';
    s = s.replace(/(?:[\s,;:\-–]+(?:de|du|des|par|chez|sur|via|voir|ici|et|à retrouver|à voir|à lire|à consulter|sur le site|recette))*[\s:;,\-–"«»]*$/i, '').trim();
  }
  if (nom) {
    var n = nrm_(s), nn = nrm_(nom);
    // ligne qui reprend simplement le titre de la recette (ou un morceau de ce titre) : nom de la page d'origine
    if (n && !/:\s*$/.test(s) && mots_(s).length <= 8 && nn.indexOf(n) >= 0 && (n.split(' ').length >= 2 || n.length >= 8)) return '';
  }
  return s;
}
function net(t,nom){var u=noLinks(t);return u?nettoyerLigne_(u,nom).replace(/Cookapli/g,"Poelita"):""} /* 23/12/2026 : ancien nom encore présent dans des fiches */
/* Vouvoiement -> tutoiement dans le texte lu par les chefs (impératif « -ez », votre/vos/vous) */
var TU_IRREG = {pouvez:"peux",voulez:"veux",devez:"dois",savez:"sais",avez:"as",faites:"fais",dites:"dis",mettez:"mets",battez:"bats",prenez:"prends",
  attendez:"attends",rendez:"rends",servez:"sers",partez:"pars",sortez:"sors",teignez:"teins",joignez:"joins",éteignez:"éteins",tenez:"tiens",venez:"viens",
  suivez:"suis",vivez:"vis",descendez:"descends",entendez:"entends",répondez:"réponds",perdez:"perds",étendez:"étends",mordez:"mords",
  vendez:"vends",écrivez:"écris",lisez:"lis",buvez:"bois",croyez:"crois",voyez:"vois",allez:"vas",reprenez:"reprends",surveillez:"surveille",pelez:"pèle",jetez:"jette",rejetez:"rejette",appelez:"appelle",achetez:"achète",levez:"lève",soulevez:"soulève",prélevez:"prélève",gelez:"gèle",congelez:"congèle",ficelez:"ficelle",feuilletez:"feuillette",cuisez:"cuis",réduisez:"réduis",conduisez:"conduis"};
var TU_NOT = /^(chez|assez|nez|rez|lez|prêtez)$/i;
var TU_FEM = /^(pâte|préparation|farine|recette|cuisine|crème|sauce|casserole|poêle|plaque|tarte|viande|soupe|purée|pomme|tomate|courgette|carotte|salade|assiette|cuillère|fourchette|mousse|glace|garniture|marinade|machine|meringue|pavlova|génoise|brioche|poche|feuille|cuisson|farce|ganache|chantilly|vanille|levure|poire|banane|fraise|crêpe|galette|quiche|terrine|friteuse|sauteuse|bassine|cocotte|passoire|spatule|balance|température|forme|tourte|couche|boule|pâtisserie|décoration|présentation|macaronnade)/i;
function tuVerbe(w, apresVous) {
  var lw = w.toLowerCase(), r;
  if (TU_NOT.test(lw)) return null;
  if (Object.prototype.hasOwnProperty.call(TU_IRREG, lw)) r = TU_IRREG[lw];
  else if (/(garn|rempl|fin|chois|réun|ramoll|durc|épaiss|blanch|sais|pétr|roug|gross|nourr|mûr|assoupl|raffermi|jaun|brun|grand|réfléch|obé|polis)issez$/.test(lw)) r = lw.slice(0, -3);   // garnissez -> garnis
  else if (/(ouvrez|couvrez|offrez|ouvriez)$/.test(lw)) r = lw.slice(0, -2) + "e";
  else if (/ez$/.test(lw) && lw.length > 4) r = lw.slice(0, -1) + (apresVous ? "s" : "");  // ajoutez -> ajoute ; vous aimez -> tu aimes
  else return null;
  r = r.replace(/é([^aeiouyéèêàâîïôûù])e$/, "è$1e");
  if (!apresVous && /ez$/.test(lw) && !Object.prototype.hasOwnProperty.call(TU_IRREG, lw) && !/issez$/.test(lw) && r.slice(-1) !== "e") r = r;
  return w.charAt(0) === w.charAt(0).toUpperCase() && w.charAt(0) !== w.charAt(0).toLowerCase() ? r.charAt(0).toUpperCase() + r.slice(1) : r;
}
function tuForm(texte) {
  var s = String(texte);
  // « vous + verbe » (avec ou sans négation) : présent à la 2e personne du singulier
  s = s.replace(/\b(si |que |quand |lorsque |comme |et |ou )?(vous) (n[’']|ne )?([a-zà-ÿ]+ez|êtes|allez)\b/gi, function (a, pre, vous, neg, v) {
    var t = /^êtes$/i.test(v) ? "es" : tuVerbe(v, true); if (!t) return a;
    if (neg && /^n[’']$/i.test(neg) && !/^[aeiouyhéèêâîôû]/i.test(t)) neg = "ne ";
    return (pre || "") + (vous === "Vous" ? "Tu" : "tu") + " " + (neg || "") + t; });
  s = s.replace(/\bpour les ([a-zà-ÿ]+)ez-les\b/gi, function (a, b) { return "pour les " + b + "er"; });   // faute des documents : « pour les laissez-les »
  s = s.replace(/\bFaites\b/g, "Fais").replace(/\bfaites\b/g, "fais").replace(/\bDites\b/g, "Dis").replace(/\bdites\b/g, "dis");
  // « verbe-ez-pronom » : impératif
  s = s.replace(/\b([A-Za-zÀ-ÿ]{3,}ez)-(le|la|les|y|en|lui|moi|nous)\b/g, function (a, v, p) {
    var t = tuVerbe(v, false); if (!t) return a; if ((p === "y" || p === "en") && !/s$/.test(t) && /e$/.test(t)) t += "s"; return t + "-" + p; });
  s = s.replace(/\b([A-Za-zÀ-ÿ]+)ez-vous\b/g, function (a, b) { var t = tuVerbe(b + "ez", false); return t ? t + "-toi" : a; });
  // impératif seul
  s = s.replace(/\b([A-Za-zÀ-ÿ]{3,}(?:ez|ites))\b/g, function (a, v) { if (/^vous$/i.test(v)) return a; var t = tuVerbe(v, false); return t || a; });
  // possessifs
  s = s.replace(/\b(votre|Votre) ([A-Za-zÀ-ÿ’']+)/g, function (a, p, nom) {
    var maj = p === "Votre"; var fem = TU_FEM.test(nom) && !/^[aeiouyhéèêâîôû]/i.test(nom);
    var r = fem ? "ta" : "ton"; return (maj ? r.charAt(0).toUpperCase() + r.slice(1) : r) + " " + nom; });
  s = s.replace(/\bvos\b/g, "tes").replace(/\bVos\b/g, "Tes");
  s = s.replace(/\bà vous\b/g, "à toi");
  return s;
}
/* texte transmis au chef : exactement ce qui est affiché sur la page (sans noms, sources, sous-titres ni lignes de temps) */
/* 09/12/2026 : certaines fiches marquent des ingrédients comme titres (gras dans le Doc) — un vrai titre finit par « : »
   ou ne commence pas par une quantité (même règle que les calories) */
function ingTitre(it){if(!it.l)return false;var t=net(it.t,"");return /:\s*$/.test(t)||!/^\s*(?:\d|[½¼¾⅓⅔]|une?\s|environ\s)/i.test(t)}
function chefRecette(r,f){
  var R={name:r.name,slug:r.slug,cat:r.cat,type:r.type,img:r.img&&typeof imgUrl==="function"?imgUrl(r.img):"",ingredients:[],steps:[],notes:[]}; /* img : photo en haut du lecteur du chef (09/12/2026) */
  (f.ing||[]).forEach(function(it){if(ingTitre(it))return;var t=net(it.t,"");if(t)R.ingredients.push(tuForm(t))});
  (f.steps||[]).forEach(function(x){if(x.l)return;var t=net(x.t,r.name);if(t)R.steps.push(tuForm(t))});
  (f.notes||[]).forEach(function(x){if(typeof x==="string")x={t:x};var t=net(x.t,r.name);if(t&&!/^temps\b/i.test(t))R.notes.push(tuForm(t))});
  return R}
