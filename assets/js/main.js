/* ==========================================================================
   BYS – By Your Side · Script commun
   - Bandeau : état au défilement + menu mobile
   - Fil d'Ariane latéral construit à partir des éléments [data-fil]
   - Fenêtre « Prenons rendez-vous » (téléphone + e-mail)
   - Apparitions douces au défilement
   ========================================================================== */

/* Coordonnées affichées dans la fenêtre « Prenons rendez-vous » */
const CONTACT = {
  telephoneAffiche: '06 25 94 89 68',
  telephoneLien: '+33625948968',
  email: 'contact@bys-admin.fr',
};

document.documentElement.classList.add('js');

/* ---------- Bandeau ---------- */
const entete = document.querySelector('.entete');
const burger = document.querySelector('.burger');
const nav = document.querySelector('.nav-principale');

function majEntete() {
  entete?.classList.toggle('est-defile', window.scrollY > 40);
}

burger?.addEventListener('click', () => {
  const ouvert = burger.getAttribute('aria-expanded') === 'true';
  burger.setAttribute('aria-expanded', String(!ouvert));
  nav.classList.toggle('est-ouverte', !ouvert);
});
nav?.querySelectorAll('a').forEach((a) =>
  a.addEventListener('click', () => {
    burger?.setAttribute('aria-expanded', 'false');
    nav.classList.remove('est-ouverte');
  })
);

/* ---------- Fil d'Ariane ---------- */
const etapes = [...document.querySelectorAll('[data-fil]')];
const liensFil = [];
let filMobileNum, filMobileLibelle, filMobileBarre, fil;

if (etapes.length) {
  fil = document.createElement('nav');
  fil.className = 'fil';
  fil.setAttribute('aria-label', 'Fil de lecture de la page');
  const liste = document.createElement('ol');

  etapes.forEach((cible, i) => {
    if (!cible.id) cible.id = 'etape-' + (i + 1);
    const num = String(i + 1).padStart(2, '0');
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.className = 'fil__lien';
    a.href = '#' + cible.id;
    a.innerHTML =
      `<span class="fil__losange" aria-hidden="true"></span>` +
      `<span class="fil__texte"><span class="fil__num">${num}</span>` +
      `<span class="fil__libelle">${cible.dataset.fil}</span></span>`;
    a.addEventListener('click', (e) => {
      e.preventDefault();
      if (cible.tagName === 'DETAILS') cible.open = true;
      cible.scrollIntoView({ behavior: 'smooth', block: 'start' });
      history.replaceState(null, '', '#' + cible.id);
    });
    li.appendChild(a);
    liste.appendChild(li);
    liensFil.push(a);
  });

  fil.appendChild(liste);
  document.body.appendChild(fil);

  // Version mobile : bandeau fin sous l'en-tête
  const mobile = document.createElement('div');
  mobile.className = 'fil-mobile';
  mobile.setAttribute('aria-hidden', 'true');
  mobile.innerHTML =
    '<span class="fil-mobile__num"></span><span class="fil-mobile__libelle"></span><span class="fil-mobile__barre"></span>';
  document.body.appendChild(mobile);
  filMobileNum = mobile.querySelector('.fil-mobile__num');
  filMobileLibelle = mobile.querySelector('.fil-mobile__libelle');
  filMobileBarre = mobile.querySelector('.fil-mobile__barre');
}

function majFil() {
  if (!etapes.length) return;
  const repere = window.innerHeight * 0.38;
  let actif = 0;
  etapes.forEach((el, i) => {
    if (el.getBoundingClientRect().top <= repere) actif = i;
  });
  // en bas de page, on active la dernière étape
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
    actif = etapes.length - 1;
  }

  liensFil.forEach((a, i) => {
    a.classList.toggle('est-actif', i === actif);
    a.classList.toggle('est-passe', i < actif);
    if (i === actif) a.setAttribute('aria-current', 'step');
    else a.removeAttribute('aria-current');
  });

  // couleur du fil selon le fond de la section sous le fil
  const milieu = window.innerHeight / 2;
  const sousLeFil = [...document.querySelectorAll('.section, .hero, .pied')].find((s) => {
    const r = s.getBoundingClientRect();
    return r.top <= milieu && r.bottom >= milieu;
  });
  const sombre = sousLeFil && sousLeFil.matches('.section--sombre, .hero, .pied');
  fil.classList.toggle('fil--sombre', !!sombre);

  filMobileNum.textContent = String(actif + 1).padStart(2, '0') + ' / ' + String(etapes.length).padStart(2, '0');
  filMobileLibelle.textContent = etapes[actif].dataset.fil;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  filMobileBarre.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
}

let enAttente = false;
function auDefilement() {
  if (enAttente) return;
  enAttente = true;
  requestAnimationFrame(() => {
    majEntete();
    majFil();
    enAttente = false;
  });
}
window.addEventListener('scroll', auDefilement, { passive: true });
window.addEventListener('resize', auDefilement);
majEntete();
majFil();

/* Ouvre la question de FAQ ciblée par l'adresse (#...) */
if (location.hash) {
  const cible = document.querySelector(location.hash);
  if (cible && cible.tagName === 'DETAILS') cible.open = true;
}

/* ---------- Fenêtre « Prenons rendez-vous » ---------- */
const icone = {
  tel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z"/></svg>',
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="1"/><path d="M3 7l9 6 9-6"/></svg>',
};

const rdv = document.createElement('dialog');
rdv.className = 'rdv';
rdv.setAttribute('aria-labelledby', 'rdv-titre');
rdv.innerHTML = `
  <div class="rdv__interieur">
    <button class="rdv__fermer" type="button" aria-label="Fermer">×</button>
    <img class="rdv__logo" src="assets/img/logo-bys.png" alt="BYS – By Your Side">
    <h2 id="rdv-titre">Prenons rendez-vous</h2>
    <p class="rdv__texte">Un premier échange gratuit pour faire connaissance et identifier ensemble ce qui vous pèse le plus.</p>
    <a class="carte-contact" href="tel:${CONTACT.telephoneLien}">
      <span class="picto" aria-hidden="true">${icone.tel}</span>
      <span><small>Téléphone</small><span>${CONTACT.telephoneAffiche}</span></span>
    </a>
    <a class="carte-contact" href="mailto:${CONTACT.email}">
      <span class="picto" aria-hidden="true">${icone.mail}</span>
      <span><small>E-mail</small><span>${CONTACT.email}</span></span>
    </a>
    <a class="bouton rdv__formulaire" href="contact.html">Écrire un message</a>
    <p class="rdv__lieu">Saint-Brieuc · Côtes-d’Armor · Bretagne</p>
  </div>`;
document.body.appendChild(rdv);

document.querySelectorAll('[data-rdv]').forEach((bouton) =>
  bouton.addEventListener('click', (e) => {
    if (typeof rdv.showModal !== 'function') return; // repli : lien vers le pied de page
    e.preventDefault();
    rdv.showModal();
  })
);
rdv.querySelector('.rdv__fermer').addEventListener('click', () => rdv.close());
rdv.addEventListener('click', (e) => {
  if (e.target === rdv) rdv.close(); // clic sur le fond
});

/* ---------- Apparitions au défilement ---------- */
const aReveler = document.querySelectorAll('.revele');
if ('IntersectionObserver' in window) {
  const obs = new IntersectionObserver(
    (entrees) =>
      entrees.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('est-visible');
          obs.unobserve(en.target);
        }
      }),
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
  );
  aReveler.forEach((el) => obs.observe(el));
} else {
  aReveler.forEach((el) => el.classList.add('est-visible'));
}

/* ---------- Formulaire de contact (contact.html) ---------- */
const formulaire = document.getElementById('formulaire-contact');
if (formulaire) {
  const message = formulaire.querySelector('.formulaire__message');
  const bouton = formulaire.querySelector('button[type="submit"]');

  const erreurs = {
    valueMissing: 'Ce champ est obligatoire.',
    typeMismatch: 'Adresse e-mail invalide.',
    patternMismatch: 'Numéro de téléphone invalide.',
  };

  function verifierChamp(champ) {
    const bloc = champ.closest('.champ, .champ-case');
    if (!bloc) return true;
    let texte = bloc.querySelector('.champ__erreur');
    const valide = champ.checkValidity();
    bloc.classList.toggle('est-invalide', !valide);
    champ.setAttribute('aria-invalid', String(!valide));
    if (valide) {
      texte?.remove();
      return true;
    }
    if (!texte) {
      texte = document.createElement('span');
      texte.className = 'champ__erreur';
      texte.id = champ.id + '-erreur';
      champ.setAttribute('aria-describedby', texte.id);
      bloc.appendChild(texte);
    }
    const cle = Object.keys(erreurs).find((k) => champ.validity[k]);
    texte.textContent = champ.type === 'checkbox'
      ? 'Merci de cocher cette case pour que je puisse vous recontacter.'
      : erreurs[cle] || 'Valeur invalide.';
    return false;
  }

  formulaire.querySelectorAll('input, textarea').forEach((champ) => {
    if (champ.name === 'site_web') return;
    champ.addEventListener('blur', () => champ.value && verifierChamp(champ));
    champ.addEventListener('change', () => verifierChamp(champ));
  });

  formulaire.addEventListener('submit', async (e) => {
    e.preventDefault();
    message.className = 'formulaire__message';
    message.textContent = '';

    const champs = [...formulaire.querySelectorAll('[required]')];
    const invalides = champs.filter((c) => !verifierChamp(c));
    if (invalides.length) {
      invalides[0].focus();
      return;
    }

    const donnees = Object.fromEntries(new FormData(formulaire));
    donnees.rgpd = formulaire.elements.rgpd.checked;

    bouton.disabled = true;
    try {
      const reponse = await fetch(formulaire.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(donnees),
      });
      if (!reponse.ok) throw new Error('Envoi refusé');
      formulaire.reset();
      message.classList.add('est-ok');
      message.textContent = 'Merci, votre demande est bien envoyée. Je vous recontacte très vite.';
    } catch {
      message.classList.add('est-erreur');
      message.innerHTML = 'L’envoi n’a pas fonctionné. Merci de réessayer, ou de m’écrire directement à <a href="mailto:' + CONTACT.email + '">' + CONTACT.email + '</a>.';
    } finally {
      bouton.disabled = false;
    }
  });
}
