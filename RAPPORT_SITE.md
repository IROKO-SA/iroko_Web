# Rapport du site vitrine IROKO

**Date du rapport :** 3 décembre 2026  
**État :** site fonctionnel en local ; préparation de contenus et configuration de domaine encore nécessaires avant publication.

## 1. Résumé

IROKO est une page vitrine responsive en français, réalisée en HTML, CSS et JavaScript natifs. Elle présente les services, la méthode de travail, l’équipe, des exemples de réalisations et un formulaire de contact. Le site se lance localement avec `npm run dev`, sans installation de dépendances. Les sections équipe et réalisations sont alimentées par des fichiers JSON pour être modifiées sans réécrire leurs composants.

Adresse de contact intégrée : [irokongo@gmail.com](mailto:irokongo@gmail.com). Le formulaire valide les champs et prépare un courriel dans l’application de messagerie de l’utilisateur ; il n’envoie pas lui-même les données à un serveur.

## 2. Structure du projet

- `index.html` : contenu sémantique de la page, navigation, formulaire, métadonnées sociales et données structurées `Organization`.
- `styles.css` : design tokens, composants, états interactifs et règles responsive mobile-first.
- `app.js` : affichage de l’équipe et du portfolio, filtres, recherche, bouton de pagination, dialogue de projet, menu mobile et validation du formulaire.
- `data/team.json` : sept fiches de membres provisoires.
- `data/projects.json` : huit exemples de réalisations fictifs couvrant quatre catégories.
- `Images/` : images d’origine et dérivés pour les icônes de navigateur et le partage social.
- `scripts/generate-assets.ps1` : génération locale des dérivés graphiques sous Windows avec .NET.
- `scripts/check-data.mjs` : vérification des données d’équipe et de réalisations.
- `server.mjs` : petit serveur local sans dépendance de développement.
- `site.webmanifest`, `robots.txt`, `sitemap.xml` : métadonnées destinées au navigateur et aux moteurs de recherche.
- `README.md` : instructions synthétiques de démarrage et d’édition.

## 3. Design et fonctionnalités

La palette est centralisée au début de `styles.css` : bleu nuit `#081B4B`, vert `#22A447`, vert clair `#E8F7EF`, gris clair `#F5F7FA`, acier et accents dorés. DM Sans est chargé depuis Google Fonts avec des polices système en repli.

Le site comprend :

- Un en-tête sticky, une navigation desktop et un menu latéral mobile qui glisse depuis la gauche, avec panneau blanc opaque, `aria-expanded`, fermeture avec Échap et retour du focus au bouton.
- Un hero avec les deux slogans, les appels à l’action et l’image de l’arbre.
- Quatre cartes de services et quatre étapes de méthode.
- Une équipe de sept fiches, dans une grille qui se réorganise selon la largeur.
- Un portfolio filtrable et recherchable. Six projets s’affichent initialement ; « Voir plus » donne accès aux suivants. Chaque carte ouvre un dialogue de détail.
- Un bandeau d’appel à l’action, un contact et un footer avec l’année courante.
- Une validation accessible du formulaire, avec erreurs associées aux champs et préparation d’un lien `mailto:`.
- Le respect de `prefers-reduced-motion`, des états focus visibles, des descriptions d’images, une navigation clavier et des cibles tactiles vérifiées à 44 px.

## 4. Images fournies

Les trois originaux fournis dans `Images/` ont été conservés sans modification :

- `logo1.png` : 2172 × 724 px, PNG avec transparence, version couleur.
- `logo2.png` : 2172 × 724 px, PNG avec transparence, seconde variante du logo.
- `Arbre iroko.jpeg` : 1280 × 720 px, JPEG sans canal alpha, fond blanc.

L’arbre est utilisé dans le hero. Sur mobile, il est affiché dans un cadre carré recadré (`object-fit: cover`) et réduit pour éviter son étirement visuel. Les dérivés générés sont `favicon.ico` (64 × 64), `apple-touch-icon.png` (180 × 180) et `og-iroko.jpg` (1200 × 630). Le script de génération ne remplace aucun des trois originaux.

Aucune maquette distincte, photo de membre ou capture de projet n’était présente dans le workspace lors de la réalisation.

## 5. Contenus à renseigner avant le lancement public

Les contenus ci-dessous sont intentionnellement provisoires ; aucun nom, client ou résultat n’a été inventé comme donnée réelle.

- **Équipe :** remplacer les sept noms génériques, rôles à confirmer, bios et monogrammes par les informations validées. Ajouter les portraits autorisés lorsque disponibles.
- **Portfolio :** remplacer les huit projets fictifs, les noms de clients, descriptions, technologies et détails de contexte/solution/résultat par des réalisations autorisées. Remplacer les visuels illustratifs par des captures optimisées.
- **Coordonnées :** l’adresse `irokongo@gmail.com` est intégrée. Aucun numéro de téléphone ni lien social réel n’a été fourni ; les réseaux du footer restent des liens placeholders.
- **Domaine :** remplacer toutes les occurrences de `iroko.example` dans `index.html`, `robots.txt` et `sitemap.xml` par le domaine public définitif.
- **Métadonnées :** contrôler le titre, la description, l’image Open Graph et le logo après le choix du domaine. Une URL canonique peut aussi être ajoutée dans `index.html` une fois l’URL de production connue.
- **Formulaire :** aujourd’hui, le bouton prépare un message dans le logiciel de messagerie du visiteur. Pour réceptionner un formulaire sans application e-mail locale, connecter un service de formulaire ou un endpoint backend, puis tester sa politique de confidentialité et ses protections anti-abus.
- **Typographie :** DM Sans est chargé depuis Google Fonts ; prévoir une police locale ou vérifier les obligations et performances réseau si le site doit fonctionner sans requête tierce.

## 6. Vérifications réalisées

- `npm run check` : réussi. Syntaxe de `app.js` et `server.mjs`, cohérence des données, sept fiches équipe, huit réalisations et identifiants de projet uniques vérifiés.
- Diagnostics éditeur/Pylance : aucun problème signalé dans les fichiers contrôlés.
- Navigation du site ouverte dans un navigateur local ; images du hero et logos chargés.
- Largeurs contrôlées : 360, 390, 480, 768, 1024 et 1440 px. Aucun débordement horizontal constaté.
- Menu mobile : panneau opaque, entrée depuis la gauche, fermeture par Échap, focus rendu au bouton.
- Portfolio : filtres, recherche, affichage de la suite et dialogue de détails exercés.
- Formulaire : erreurs de champs vides, validation et préparation du message vérifiées.
- Routes HTTP vérifiées localement : page, JSON, favicon, icône Apple, Open Graph, `robots.txt` et sitemap répondent ; une ressource absente retourne 404.
- L’aperçu Open Graph et l’icône Apple ont été examinés visuellement.

**Lighthouse :** aucun score n’est indiqué. Lighthouse/Chrome n’était pas disponible dans l’environnement de validation, donc les seuils de performance, accessibilité, bonnes pratiques et SEO ne sont pas certifiés. Après mise en ligne, lancer Lighthouse en mode mobile et corriger les alertes observées. Vérifier également les contrastes réels avec un outil WCAG et effectuer une passe clavier/lecteur d’écran avant diffusion.

## 7. Mise en ligne recommandée : Netlify (site statique)

Le site ne nécessite ni compilation ni serveur applicatif en production. Une plateforme d’hébergement statique convient ; Netlify est utilisé ici comme procédure concrète. Les alternatives sont Cloudflare Pages ou un hébergement web statique classique, avec le même principe : publier le contenu du dépôt à sa racine.

### 7.1 Préparer les contenus et le domaine

1. Remplacer les placeholders d’équipe et de projets dans `data/team.json` et `data/projects.json`.
2. Vérifier les liens de réseaux, les coordonnées et le comportement attendu du formulaire. Si l’envoi doit être direct, connecter et tester le service de réception avant publication.
3. Choisir le domaine public, par exemple `www.votre-domaine.fr`, puis remplacer `https://iroko.example/` et `https://iroko.example/Images/logo1.png` dans le JSON-LD d’`index.html`.
4. Remplacer `https://iroko.example/sitemap.xml` dans `robots.txt` et l’URL dans `sitemap.xml`.
5. Recréer les dérivés si les assets de marque changent : dans PowerShell, exécuter `./scripts/generate-assets.ps1` depuis la racine du projet.
6. Lancer `npm run check`, puis prévisualiser le site localement avec `npm run dev` et contrôler les vues téléphone, tablette et bureau.

### 7.2 Publier le site sur Netlify

**Option A : déploiement depuis Git (recommandé pour les mises à jour)**

1. Créer un dépôt Git distant privé ou public et y pousser le projet, après avoir vérifié que les données et visuels provisoires ne doivent pas rester publics.
2. Dans Netlify, choisir **Add new site** puis **Import an existing project** et connecter le fournisseur Git.
3. Sélectionner le dépôt et configurer le projet à sa racine :
   - commande de build : laisser vide ;
   - répertoire de publication : `.` (la racine contenant `index.html`) ;
   - répertoire de base : racine du dépôt.
4. Lancer le déploiement. Netlify sert directement HTML, CSS, JS, JSON et images ; `npm run dev` et `server.mjs` ne sont pas utilisés en production.
5. À chaque modification poussée sur la branche configurée, Netlify reconstruit/publie automatiquement les fichiers statiques.

**Option B : dépôt manuel**

1. Ouvrir Netlify Drop et déposer le contenu du site destiné à la publication, en s’assurant que `index.html` est à la racine du dossier envoyé.
2. Attendre la fin du déploiement et ouvrir l’URL `*.netlify.app` fournie.
3. Ce mode est adapté à une première mise en ligne ponctuelle ; les mises à jour sont manuelles. Pour publier régulièrement, préférer l’intégration Git ci-dessus.

### 7.3 Configurer le domaine et vérifier la production

1. Dans les réglages du site Netlify, ajouter le domaine personnalisé et suivre les instructions DNS proposées par Netlify chez le fournisseur du domaine. Ne pas recopier des valeurs DNS génériques : utiliser les valeurs affichées pour ce site.
2. Choisir le domaine principal (`www` ou domaine nu), configurer la redirection de l’autre variante si souhaitée et attendre la propagation DNS ainsi que l’activation HTTPS automatique.
3. Vérifier l’URL publique en HTTPS : page d’accueil, logo, arbre, JSON d’équipe/projets, favicon, image Open Graph, navigation, filtres, dialogue et formulaire.
4. Contrôler `https://votre-domaine/robots.txt` et `https://votre-domaine/sitemap.xml`. Ils doivent nommer le vrai domaine et le sitemap doit être accessible.
5. Partager l’URL Open Graph avec un inspecteur de carte sociale pour contrôler l’image et le titre. Soumettre ensuite le sitemap dans les outils pour webmasters utilisés par l’entreprise.
6. Lancer Lighthouse mobile sur l’URL de production. Conserver les rapports, traiter les problèmes majeurs puis revérifier après chaque correction.

### Alternative : Cloudflare Pages

Importer le même dépôt dans Cloudflare Pages, utiliser la racine du projet comme répertoire et ne définir aucune commande de build. Le répertoire publié est la racine contenant `index.html`. Configurer ensuite le domaine dans Pages et appliquer les vérifications HTTPS, sitemap, liens et formulaire de la section précédente.

### À ne pas faire

Ne pas déployer le site en demandant à Netlify ou Pages d’exécuter `npm run dev` comme commande de production : ce script démarre le serveur de développement local. Pour cette version sans backend, les fichiers statiques sont publiés directement. Un endpoint de formulaire nécessiterait une fonction serverless ou un service dédié.

## 8. Lancement local et commande de contrôle

Prérequis : Node.js 20 ou plus récent.

```powershell
npm run dev
```

Ouvrir `http://localhost:4173`. Pour changer le port sous PowerShell :

```powershell
$env:PORT=5173; npm run dev
```

Pour lancer les contrôles du projet :

```powershell
npm run check
```

## 9. Pistes d’amélioration

1. Remplacer les données provisoires et fournir les photos/captures optimisées avec leurs droits d’utilisation.
2. Décider si le formulaire doit simplement ouvrir l’application e-mail ou envoyer les demandes à un service ; dans le second cas, ajouter l’endpoint et les mentions de confidentialité nécessaires.
3. Remplacer les liens sociaux fictifs et renseigner les vraies coordonnées complémentaires.
4. Définir le domaine, actualiser les métadonnées et vérifier les liens de partage/social après publication.
5. Exécuter Lighthouse et un contrôle de contraste WCAG sur l’environnement définitif ; ces résultats n’ont pas été mesurés dans ce workspace.
