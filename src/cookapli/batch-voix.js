/* Cookapli — phrases fixes lues par Louise et Gabriel pendant la séance du Batch cooking (10/12/2026).
   Aucune partie variable : le nom du plat, la température, le nombre de boîtes et les quantités restent à l'écran.
   generer-voix.html (dossier recettes) enregistre ces phrases, et le « jour même » de chaque plat (batch.json, champ fin).
   Changer une phrase ici = la réenregistrer avec generer-voix.html : en attendant, le chef se tait sur cette phrase. */
window.BATCH_VOIX = {
  debut: "On prépare la cuisine. Sors tous les ingrédients, tes boîtes de conservation et tes ustensiles.",
  four: "Préchauffe le four, à la température indiquée à l’écran.",
  miseEnPlace: "Place à la mise en place. Lave, épluche et coupe tous les légumes de la liste, puis range-les par plat.",
  premier: "On commence par le premier plat. Les quantités à l’écran sont calculées pour toi.",
  suivant: "On passe au plat suivant. Les quantités à l’écran sont calculées pour toi.",
  dernier: "Dernier plat ! Les quantités à l’écran sont calculées pour toi.",
  sansFiche: "Les étapes de ce plat sont sur sa fiche. Ouvre-la, puis reviens ici.",
  jourMeme: "À garder pour le jour même :",
  astuce: "Pendant cette cuisson, lance le minuteur et avance sur le plat suivant : il te préviendra.",
  range: "On range. Laisse refroidir, ferme les boîtes, note le nom du plat et la date, puis range-les comme indiqué à l’écran.",
  bravo: "Bravo, ta semaine est prête ! Pense à sortir les boîtes du congélateur la veille.",
  minuteur: "Ton minuteur est terminé !"
};
