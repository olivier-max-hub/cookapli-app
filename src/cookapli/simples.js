/* Poelita — photos des accompagnements simples du Batch (24/12/2026) : riz, pâtes, pommes de terre vapeur, salade verte.
   Ce ne sont pas des recettes du Livre : le planificateur les garde comme plats perso et les reconnaît à leur nom.
   Images créées par IA (fournies par Olivier) : toujours affichées avec l'étiquette « image IA? ». */
(function () {
  var src = document.currentScript ? document.currentScript.src : location.href;
  var PHOTOS = { 'Riz': 'riz', 'Pâtes': 'pates', 'Pommes de terre vapeur': 'pommes-de-terre', 'Salade verte': 'salade-verte' };
  window.CookSimples = {
    /* adresse de la photo, ou '' si ce nom n'est pas un accompagnement simple */
    photo: function (nom) { nom = String(nom || '').trim(); return Object.prototype.hasOwnProperty.call(PHOTOS, nom) ? new URL('simples/' + PHOTOS[nom] + '.webp', src).href : ''; }
  };
})();
