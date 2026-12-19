/* FeschLab3D · compteur de visites de feschlab3d.com
   Une seule requête par page vue, vers GoatCounter : statistiques sans cookie, hébergées dans l’Union européenne
   (voir les mentions légales). Seuls partent l’adresse de la page sans ses paramètres, son titre, le site d’où
   vient le visiteur (réduit à son nom de domaine) et la largeur de l’écran.
   Rien n’est compté :
   - si le navigateur envoie le signal Global Privacy Control ou Do Not Track ;
   - si le visiteur a refusé sur la page des mentions légales. Son choix est gardé dans le stockage local sous
     la clé « skipgc », celle du script officiel de GoatCounter : un refus vaut ainsi pour tout feschlab3d.com ;
   - hors de feschlab3d.com (fichier ouvert sur l’ordinateur, aperçu local), dans un cadre, ou pour un navigateur
     piloté par un programme.
   Les textes du bouton de refus sont dans la page (attributs data-*), pas ici.
   Une page qui change de contenu sans se recharger (le lecteur des animations, par exemple) peut compter une vue
   de plus, avec les mêmes règles : window.compteurFeschLab3D('/animations/sn2', 'SN2'). */
(function () {
  'use strict';

  var ADRESSE = 'https://feschlab3d.goatcounter.com/count';
  var DOMAINE = 'feschlab3d.com';
  var CLE = 'skipgc';
  var script = document.currentScript;

  var signal = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1' ||
    window.doNotTrack === '1' || navigator.msDoNotTrack === '1';

  function refuse() {
    try { return localStorage.getItem(CLE) === 't'; } catch (e) { return false; }
  }

  function retenir(refus) {
    try {
      if (refus) localStorage.setItem(CLE, 't'); else localStorage.removeItem(CLE);
      return refuse() === refus;
    } catch (e) { return false; }
  }

  function envoyer(url) {
    if (window.fetch) {
      fetch(url, { mode: 'no-cors', credentials: 'omit', cache: 'no-store' }).catch(function () {});
    } else {
      envoyer.image = new Image();
      envoyer.image.src = url;
    }
  }

  // chemin et titre : seulement pour une vue de plus dans la même page (le référent n’est alors pas renvoyé).
  function compter(chemin, titre) {
    if (signal || refuse() || location.hostname !== DOMAINE || navigator.webdriver) return;
    try { if (window.top !== window.self) return; } catch (e) { return; }

    var prefixe = (script && script.getAttribute('data-prefixe')) || '';
    var page = chemin || prefixe + location.pathname;
    var origine = '';
    if (!chemin && document.referrer) {
      try {
        var r = new URL(document.referrer);
        if (r.hostname !== location.hostname) origine = r.protocol + '//' + r.host;
      } catch (e) {}
    }
    var q = '?p=' + encodeURIComponent(page) + '&t=' + encodeURIComponent(titre || document.title);
    if (origine) q += '&r=' + encodeURIComponent(origine);
    q += '&s=' + (window.screen ? screen.width : 0) + '&rnd=' + Math.random().toString(36).slice(2, 7);
    envoyer(ADRESSE + q);
  }

  // Une page ouverte en arrière-plan ou préchargée n’est comptée que lorsqu’on la regarde.
  function quandVisible(f) {
    if (document.prerendering) {
      document.addEventListener('prerenderingchange', function () { quandVisible(f); }, { once: true });
    } else if (document.visibilityState === 'hidden') {
      var attendre = function () {
        if (document.visibilityState !== 'visible') return;
        document.removeEventListener('visibilitychange', attendre);
        f();
      };
      document.addEventListener('visibilitychange', attendre);
    } else {
      f();
    }
  }

  // Bouton de refus (mentions légales).
  function choix() {
    var zone = document.querySelector('[data-compteur]');
    if (!zone) return;
    var bouton = zone.querySelector('button');
    var etat = zone.querySelector('[data-compteur-etat]');
    var erreur = false;

    function montrer() {
      var refus = refuse();
      bouton.hidden = signal;
      bouton.textContent = bouton.getAttribute(refus ? 'data-accepter' : 'data-refuser');
      etat.textContent = etat.getAttribute(erreur ? 'data-erreur' : signal ? 'data-signal' : refus ? 'data-refus' : 'data-compte');
    }

    bouton.addEventListener('click', function () {
      erreur = !retenir(!refuse());
      montrer();
    });
    montrer();
    zone.hidden = false;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', choix);
  } else {
    choix();
  }
  window.compteurFeschLab3D = function (chemin, titre) {
    quandVisible(function () { compter(chemin ? String(chemin) : '', titre ? String(titre) : ''); });
  };
  quandVisible(function () { compter(); });
})();
