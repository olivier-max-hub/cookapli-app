/* Cookapli — choisir une photo sur l'appareil et la réduire (21/12/2026). Rien n'est envoyé : tout se passe sur le téléphone.
   CookPhoto.choisir({carre: 256}) ou CookPhoto.choisir({max: 640}) → Promise<data:image/jpeg>  ; sans réponse si l'utilisateur ferme la fenêtre. */
(function () {
  function reduire(fichier, o) {
    return new Promise(function (ok, ko) {
      var u = URL.createObjectURL(fichier), im = new Image();
      im.onerror = function () { URL.revokeObjectURL(u); ko(new Error('image illisible')); };
      im.onload = function () {
        try {
          var w = im.naturalWidth, h = im.naturalHeight, c = document.createElement('canvas'), x;
          if (!w || !h) throw new Error('image vide');
          if (o.carre) {
            var s = Math.min(w, h); c.width = c.height = o.carre; x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, o.carre, o.carre);
            x.drawImage(im, (w - s) / 2, (h - s) / 2, s, s, 0, 0, o.carre, o.carre);
          } else {
            var k = Math.min(1, (o.max || 640) / Math.max(w, h)); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
            x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
          }
          URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', 0.75));
        } catch (e) { URL.revokeObjectURL(u); ko(e); }
      };
      im.src = u;
    });
  }
  function choisir(o) {
    return new Promise(function (ok, ko) {
      var v = document.getElementById('ckPhoto'), i = document.createElement('input'); if (v) v.remove(); i.id = 'ckPhoto'; i.type = 'file'; i.accept = 'image/*'; i.style.display = 'none'; document.body.appendChild(i);
      i.addEventListener('change', function () { var f = i.files && i.files[0]; i.remove(); if (!f) { ok(null); return; } reduire(f, o || {}).then(ok, ko); });
      i.click();
    });
  }
  window.CookPhoto = { choisir: choisir, reduire: reduire };
})();
