# Site BYS – By Your Side

## Ouvrir le site

Double-cliquer sur `index.html` : le site s'ouvre dans le navigateur, sans installation.
(Le formulaire de contact ne fonctionne qu'une fois le site en ligne sur Netlify.)

## Organisation des fichiers

| Fichier | Contenu |
|---|---|
| `index.html` | Accueil : Vitrine, Le problème, La réponse, Deux métiers, Pourquoi BYS, Aperçu tarifaire |
| `forfaits.html` | Forfaits : Ouverture, En un coup d’œil, L’audit complet, Le détail, Lire le prix, Engagement, Hors périmètre |
| `a-propos.html` | À propos : Portrait, Parcours, Vous vous reconnaissez ?, Ma méthode, Engagements, Citation, Saint-Brieuc |
| `faq.html` | FAQ : 10 questions + « Une autre question ? » |
| `contact.html` | Contact : Ouverture, formulaire, coordonnées directes et « Et ensuite ? » — page d'arrivée de tous les boutons « Prenons rendez-vous » |
| `mentions-legales.html`, `cgv.html` | Mentions légales et conditions générales de vente |
| `assets/css/style.css` | Couleurs, typographie et mise en page (palette de la charte en haut du fichier) |
| `assets/js/main.js` | Fil d'Ariane, menu mobile, apparitions au défilement, envoi du formulaire de contact |
| `assets/img/` | Logos, monogramme, favicon et photos du site |
| `netlify/functions/contact.mjs` | Enregistre chaque demande du formulaire dans le tableau Notion « Prospects & clients » |
| `netlify.toml` | Réglages de publication Netlify |
| `emails/accueil-formulaire.html` | Modèle de l'e-mail d'accueil envoyé par Make (document interne, non publié sur le site) |
| `CONTENU-SITE.md` | Tous les textes validés, page par page |

## Remplacer une image

Toutes les images sont dans `assets/img/`. Dans les fichiers HTML, chaque emplacement est signalé par un commentaire `<!-- IMAGE : ... -->`, suivi d'un bloc comme :

```html
<div class="emplacement-image" data-libelle="Image · Restauration">
  <img src="assets/img/metier-restauration.webp" alt="Terrasse de restaurant dressée face à la mer au coucher du soleil">
</div>
```

1. Déposer la nouvelle photo dans `assets/img/` (idéalement en largeur 2000 px maximum).
2. Remplacer le nom du fichier dans `src="..."` et adapter la description dans `alt="..."`.

Emplacements : fond de l'Accueil et de Contact, Restauration, Hôtellerie, fond des Forfaits, fond de la FAQ, portrait (À propos), carte de Saint-Brieuc.

Le portrait de la page À propos est `assets/img/portrait-camille.webp` : pour le changer, remplacer ce fichier par une photo carrée du même nom, ou modifier `src="..."` dans `a-propos.html`.

## Modifier le téléphone ou l'e-mail

Rechercher `06 25 94 89 68` (et `+33625948968` pour les liens d'appel) ainsi que `contact@bys-admin.fr` dans tous les fichiers HTML, et l’e-mail dans le bloc `CONTACT` en haut de `assets/js/main.js` (message affiché si l’envoi du formulaire échoue).

## Ajouter une section au fil d'Ariane

Toute section portant l'attribut `data-fil="Nom affiché"` apparaît automatiquement dans le fil d'Ariane latéral (et dans le bandeau fin sur mobile).

## Publier une modification

Le site est relié à GitHub et publié par Netlify. Une fois les modifications enregistrées (commit), lancer dans Terminal :

```
cd "/Users/camille/CAMILLE - PROJETS/CLAUDE CODE/SITE INTERNET BYS - V3" && git push
```

Netlify met le site à jour en une ou deux minutes.
