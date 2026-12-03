# IROKO · site vitrine

Site responsive en HTML, CSS et JavaScript natifs. Il n’y a pas de dépendance à installer.

## Installation et lancement

Nécessite Node.js 20 ou plus récent.

```powershell
npm run dev
```

Ouvrir ensuite [http://localhost:4173](http://localhost:4173). Pour choisir un autre port sous PowerShell : `$env:PORT=5173; npm run dev`.

## Structure

- `index.html` : page, SEO, navigation, formulaire et sections.
- `styles.css` : design tokens et règles responsive mobile-first.
- `app.js` : navigation, filtres, recherche, fenêtre de détail, validation et rendu des données.
- `data/team.json` et `data/projects.json` : contenus à renseigner.
- `Images/` : originaux de marque conservés ; icônes et aperçu social dérivés.
- `scripts/generate-assets.ps1` : génère le favicon, l’icône Apple et l’image Open Graph avec Windows et .NET.
- `scripts/check-data.mjs` : vérifie la cohérence des données.

## Équipe et réalisations

Pour ajouter un membre, ajouter un objet à `data/team.json` : `initials`, `name`, `role` et `bio`. L’affichage actuel utilise un monogramme de remplacement ; il faudra fournir un vrai portrait et adapter son champ au modèle retenu avant d’ajouter des photos.

Pour ajouter une réalisation, ajouter un objet à `data/projects.json` avec un `id` unique, un titre, un client, une catégorie (`Application`, `Site web`, `Architecture` ou `Consulting`), une description, le contexte, la solution, le résultat, des tags, un visuel et une teinte. Les exemples livrés sont fictifs et signalés dans chaque détail. Au-delà de six résultats, « Voir plus » affiche la suite.

## Palette

Les variables CSS sont regroupées au début de `styles.css` dans `:root` : `--navy`, `--green`, `--green-light`, `--gray-light`, `--gold` et leurs variantes. Garder le doré pour les accents et sur les fonds bleu nuit, et le vert pour les actions principales.

## Avant mise en ligne

Remplacer les profils provisoires de l’équipe et les exemples de projets, ainsi que l’hôte `iroko.example` dans `robots.txt` et `sitemap.xml`. Le formulaire prépare un courriel vers `irokongo@gmail.com` et laisse l’envoi à l’application de messagerie du visiteur. Le site s’appuie sur DM Sans via Google Fonts avec des polices système en repli.

## Contrôle

```powershell
npm run check
```