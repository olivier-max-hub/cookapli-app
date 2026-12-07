/* Cookapli app (Android) : relie le code du site aux fonctions natives du téléphone.
   Dans la WebView Android, la reconnaissance vocale et la synthèse vocale du navigateur ne marchent pas.
   Ce fichier recrée window.SpeechRecognition et window.speechSynthesis à partir des plugins natifs
   (@capacitor-community/speech-recognition et text-to-speech), pour que voix.js et chef-video.js marchent sans changement.
   Ajouté en tête de chaque page par scripts/assembler.ps1 : ce fichier n'existe que dans l'appli, pas sur le site. */
(function () {
  'use strict';
  var w = window;
  function cap() { return w.Capacitor; }
  function natif(plugin, methode, options) {
    var c = cap();
    if (!c || !c.nativePromise) return Promise.reject(new Error('Capacitor absent'));
    return c.nativePromise(plugin, methode, options || {});
  }
  function ecouter(plugin, evenement, fn) {
    var c = cap();
    if (c && c.nativeCallback) c.nativeCallback(plugin, 'addListener', { eventName: evenement }, fn);
  }
  function appeler(f, e) { try { if (typeof f === 'function') f(e); } catch (x) { console.error(x); } }

  /* ---------- reconnaissance vocale (micro) ---------- */
  function Reco() {
    this.lang = 'fr-FR'; this.interimResults = false; this.maxAlternatives = 1; this.continuous = false;
    this.onresult = this.onerror = this.onend = this.onstart = null;
    this._fini = true; this._annule = false;
  }
  Reco.prototype._fin = function () { if (this._fini) return; this._fini = true; clearTimeout(this._securite); appeler(this.onend, { type: 'end' }); };
  Reco.prototype._erreur = function (code) { appeler(this.onerror, { type: 'error', error: code }); this._fin(); };
  Reco.prototype.start = function () {
    if (!cap()) throw new Error('Micro indisponible');
    var self = this; self._fini = false; self._annule = false;
    natif('SpeechRecognition', 'requestPermissions').then(function (p) {
      if (!p || p.speechRecognition !== 'granted') { self._erreur('not-allowed'); return; }
      if (self._annule) { self._fin(); return; }
      appeler(self.onstart, { type: 'start' });
      /* sécurité : dans une cuisine bruyante, le téléphone peut écouter sans fin ; on arrête au bout de 15 s */
      self._securite = setTimeout(function () { self.stop(); }, 15000);
      return natif('SpeechRecognition', 'start', { language: self.lang, maxResults: self.maxAlternatives || 1, partialResults: false, popup: false })
        .then(function (r) {
          var m = (r && r.matches) || [];
          if (m.length && !self._annule) {
            var res = [{ transcript: m[0], confidence: 1 }]; res.isFinal = true;
            appeler(self.onresult, { type: 'result', resultIndex: 0, results: [res] });
          }
          self._fin();
        }, function (e) {
          var msg = String((e && e.message) || e || '');
          if (/permission/i.test(msg)) self._erreur('not-allowed');
          else if (/no match|no speech/i.test(msg)) self._erreur('no-speech');
          else if (/network/i.test(msg)) self._erreur('network');
          else self._erreur('aborted');
        });
    }, function () { self._erreur('not-allowed'); });
  };
  Reco.prototype.stop = function () { natif('SpeechRecognition', 'stop').catch(function () {}); };
  Reco.prototype.abort = function () { this._annule = true; this.stop(); };
  w.SpeechRecognition = w.webkitSpeechRecognition = Reco;

  /* ---------- synthèse vocale (réponses parlées, voix de l'appareil) ---------- */
  function Phrase(text) {
    this.text = String(text == null ? '' : text); this.lang = 'fr-FR'; this.voice = null;
    this.rate = 1; this.pitch = 1; this.volume = 1;
    this.onstart = this.onend = this.onerror = this.onboundary = this.onpause = this.onresume = null;
  }
  w.SpeechSynthesisUtterance = Phrase;

  var enCours = null, numero = 0;
  var synth = {
    speaking: false, paused: false, pending: false, onvoiceschanged: null,
    _ecouteurs: [],
    addEventListener: function (type, fn) { if (type === 'voiceschanged') this._ecouteurs.push(fn); },
    removeEventListener: function (type, fn) { this._ecouteurs = this._ecouteurs.filter(function (f) { return f !== fn; }); },
    getVoices: function () { return []; },  /* « Automatique » : la voix française par défaut du téléphone */
    speak: function (u) {
      if (!(u instanceof Phrase)) return;
      var n = ++numero; enCours = u; synth.speaking = true; synth.paused = false;
      appeler(u.onstart, { type: 'start', utterance: u });
      natif('TextToSpeech', 'speak', { text: u.text, lang: (u.voice && u.voice.lang) || u.lang || 'fr-FR', rate: u.rate || 1, pitch: u.pitch || 1, volume: u.volume == null ? 1 : u.volume, queueStrategy: 0 })
        .then(function () {
          if (n !== numero) return;
          enCours = null; synth.speaking = false;
          appeler(u.onend, { type: 'end', utterance: u });
        }, function () {
          if (n !== numero) return;
          enCours = null; synth.speaking = false;
          appeler(u.onerror, { type: 'error', error: 'synthesis-failed', utterance: u });
        });
    },
    cancel: function () {
      numero++; enCours = null; synth.speaking = false; synth.paused = false;
      natif('TextToSpeech', 'stop').catch(function () {});
    },
    /* pas de vraie pause sur Android : chef-video.js voit que la voix parle encore et relance la phrase à la reprise */
    pause: function () {},
    resume: function () {}
  };
  ecouter('TextToSpeech', 'onRangeStart', function (d) {
    if (enCours && d && typeof d.start === 'number') appeler(enCours.onboundary, { type: 'boundary', name: 'word', charIndex: d.start, utterance: enCours });
  });
  try { Object.defineProperty(w, 'speechSynthesis', { value: synth, configurable: true, writable: true }); } catch (e) { w.speechSynthesis = synth; }

  document.documentElement.classList.add('appli-native');
})();
