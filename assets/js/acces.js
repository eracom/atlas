/*
 * Atlas – accès réservé (cadenas)
 *
 * Ajoute en haut à droite de la page un bouton « cadenas ». Un clic ouvre une
 * fenêtre modale où l'on saisit un code d'accès ; s'il est valide, le paramètre
 * ?vue=<code> est ajouté à l'adresse et la page est rechargée. Le script
 * existant (_includes/js-access.html) affiche alors les éléments réservés.
 *
 * Les codes viennent de la configuration du site (access_profs, access_admin dans
 * _config.yml), que js-access.html copie dans les variables access_profs et
 * access_admin. Sans ces variables, aucun bouton n'est ajouté.
 *
 * Attention : ce n'est pas une protection. Les codes se trouvent dans le code de
 * la page ; le cadenas ne sert qu'à éviter de modifier l'adresse à la main.
 *
 * Styles : assets/css/style.css, section « Accès réservé (cadenas) ».
 * Chargement : depuis _includes/js-access.html.
 */
(function () {
  var admin = (typeof access_admin !== 'undefined' && access_admin) || '';
  var profs = (typeof access_profs !== 'undefined' && access_profs) || '';
  if (!admin && !profs) { return; }

  var courant = new URLSearchParams(window.location.search).get('vue');
  var role = null;
  if (courant && courant === admin) { role = 'admin'; }
  else if (courant && courant === profs) { role = 'profs'; }

  var LIBELLES = { admin: 'Vue administrateur', profs: 'Vue enseignant·e' };
  var SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" ' +
    'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  var ICONE_FERME = SVG + '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
  var ICONE_OUVERT = SVG + '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.5-1.5"/></svg>';

  // Bouton
  var bouton = document.createElement('button');
  bouton.type = 'button';
  bouton.className = 'acces-bouton' + (role ? ' acces-actif' : '');
  bouton.innerHTML = role ? ICONE_OUVERT : ICONE_FERME;
  bouton.setAttribute('aria-label', role ? LIBELLES[role] + ' : options d\'accès' : 'Accès réservé');
  bouton.title = role ? LIBELLES[role] : 'Accès réservé';

  // Fenêtre modale
  var dialog = document.createElement('dialog');
  dialog.className = 'acces-dialog';
  dialog.setAttribute('aria-labelledby', 'acces-titre');
  dialog.innerHTML =
    '<form class="acces-form" novalidate>' +
    '<h2 id="acces-titre">Accès réservé</h2>' +
    (role ? '<p class="acces-etat">' + LIBELLES[role] + ' active.</p>' : '') +
    '<label for="acces-code">Code d\'accès</label>' +
    '<input id="acces-code" name="code" type="password" autocomplete="off" autocapitalize="off" spellcheck="false">' +
    '<p class="acces-erreur" role="alert" hidden>Code incorrect.</p>' +
    '<div class="acces-actions">' +
    (role ? '<button type="button" class="acces-quitter">Quitter cette vue</button>' : '') +
    '<button type="button" class="acces-annuler">Annuler</button>' +
    '<button type="submit" class="acces-valider">Valider</button>' +
    '</div>' +
    '</form>';

  var form = dialog.querySelector('form');
  var champ = dialog.querySelector('#acces-code');
  var erreur = dialog.querySelector('.acces-erreur');

  function allerVers(code) {
    var url = new URL(window.location.href);
    if (code) { url.searchParams.set('vue', code); }
    else { url.searchParams.delete('vue'); }
    window.location.assign(url.toString());
  }

  bouton.addEventListener('click', function () {
    champ.value = '';
    erreur.hidden = true;
    dialog.showModal();
    champ.focus();
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var code = champ.value.trim();
    if (code && (code === admin || code === profs)) {
      allerVers(code);
    } else {
      erreur.hidden = false;
      champ.select();
    }
  });

  champ.addEventListener('input', function () { erreur.hidden = true; });
  dialog.querySelector('.acces-annuler').addEventListener('click', function () { dialog.close(); });

  var quitter = dialog.querySelector('.acces-quitter');
  if (quitter) { quitter.addEventListener('click', function () { allerVers(null); }); }

  // Clic sur le fond (hors du formulaire) : fermer
  dialog.addEventListener('click', function (e) { if (e.target === dialog) { dialog.close(); } });

  document.body.appendChild(bouton);
  document.body.appendChild(dialog);
})();
