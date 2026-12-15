# Site BYS – By Your Side

## Ouvrir le site

Double-cliquer sur `index.html` : le site s'ouvre dans le navigateur, sans installation.

## Organisation des fichiers

| Fichier | Contenu |
|---|---|
| `index.html` | Accueil : Vitrine, Le problème, La réponse, Deux métiers, Pourquoi BYS, Aperçu tarifaire |
| `forfaits.html` | Forfaits : Ouverture, En un coup d’œil, L’audit complet, Le détail, Lire le prix, Engagement, Hors périmètre |
| `a-propos.html` | À propos : Portrait, Parcours, Vous vous reconnaissez ?, Ma méthode, Engagements, Citation, Saint-Brieuc |
| `faq.html` | FAQ : 10 questions + « Une autre question ? » |
| `assets/css/style.css` | Couleurs, typographie et mise en page (palette de la charte en haut du fichier) |
| `assets/js/main.js` | Fil d'Ariane, menu mobile, fenêtre « Prenons rendez-vous » (téléphone et e-mail en haut du fichier) |
| `assets/img/` | Logos, monogramme, favicon — et vos futures photos |
| `CONTENU-SITE.md` | Tous les textes validés, page par page |

## Ajouter une image

1. Déposer la photo dans `assets/img/` (ex. `salle-restaurant.jpg`, idéalement en largeur 2000 px maximum).
2. Dans le fichier HTML, chercher le commentaire `<!-- IMAGE : ... -->`. Juste en dessous se trouve un bloc vide :

   ```html
   <div class="emplacement-image" data-libelle="Image · Restauration"></div>
   ```

3. Placer la balise image à l'intérieur :

   ```html
   <div class="emplacement-image" data-libelle="Image · Restauration">
     <img src="assets/img/salle-restaurant.jpg" alt="Salle de restaurant dressée">
   </div>
   ```

Le cadre en pointillés disparaît automatiquement et la photo remplit l'espace.

Emplacements prévus : fond de l'Accueil, Restauration, Hôtellerie, fond des Forfaits, fond de la FAQ, Saint-Brieuc.

## Ajouter le portrait (page À propos)

Dans `a-propos.html`, remplacer :

```html
<img class="monogramme" src="assets/img/monogramme-bys-negatif.png" alt="Monogramme BYS (portrait à venir)" width="720" height="296">
```

par :

```html
<img src="assets/img/portrait-camille.jpg" alt="Camille, fondatrice de BYS">
```

Format conseillé : vertical (4/5).

## Modifier le téléphone ou l'e-mail

- Fenêtre « Prenons rendez-vous » : en haut de `assets/js/main.js` (bloc `CONTACT`).
- Pied de page et FAQ : rechercher `06 25 94 89 68` et `contact@bys-admin.fr` dans les fichiers HTML.

## Ajouter une section au fil d'Ariane

Toute section portant l'attribut `data-fil="Nom affiché"` apparaît automatiquement dans le fil d'Ariane latéral (et dans le bandeau fin sur mobile).
