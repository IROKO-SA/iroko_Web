# IROKO · site vitrine

Site statique HTML/CSS/JavaScript natifs, sans framework, dépendance npm ou commande de build. Netlify publie directement le dossier `public/`.

## Démarrer en local

Prérequis : Node.js 20 ou plus récent.

```powershell
npm run dev
```

Ouvrir http://localhost:4173. Le serveur lit `public/` et accepte localement le POST du formulaire pour vérifier le parcours ; sa réponse locale indique explicitement qu’elle ne délivre pas de vrai message.

## Commandes

```powershell
npm run dev
npm run check
npm run check:launch
npm run set-domain -- https://mon-domaine.tld
npm run sync-members
```

`check` valide syntaxe, pages, ressources locales, SEO/JSON-LD, formulaire, CSP, sitemap et contrastes texte WCAG AA. `check:launch` retourne un code non nul tant que le domaine ou les champs légaux sont incomplets. Les contenus provisoires de l’équipe, des projets et les liens sociaux sont des avertissements non bloquants.

Pour choisir le port local sous PowerShell : `$env:PORT=5173; npm run dev`.

## Arborescence

```text
public/                 Contenu publié par Netlify
  index.html             Page principale
  mentions-legales.html  Mentions légales FR
  legal-notice.html      Legal notice EN
  politique-confidentialite.html  Confidentialité FR
  privacy-policy.html    Privacy policy EN
  404.html               Page introuvable
  app.js, legal.js       Interactions navigateur
  footer-year.js         Année dynamique du copyright
  styles.css             Tokens et styles responsives
  site-config.js         Configuration publique générée
  data/                  Équipe, overrides photo, projets
  Images/                Assets d’origine conservés et dérivés
  fonts/                 DM Sans latin/latin-ext WOFF2 et licence OFL
  _headers               Headers Netlify et règles de cache
  robots.txt, sitemap.xml, site.webmanifest
scripts/                 Contrôle, génération de domaine et assets
server.mjs               Serveur local uniquement
site.config.json         Domaine, nom, e-mail et langue de référence
netlify.toml             Publication Netlify (public, sans build)
```

`data/team.json` et `data/projects.json` contiennent les fiches provisoires. Les portraits sont reliés sans modifier ces fichiers via `public/data/team-overrides.json`. Pour ajouter un membre, placer son image nommée `Prénom NOM.jpeg` dans `public/Images/Membres/`, puis lancer `npm run sync-members` : le nom complet est lu du fichier et associé à la première fiche provisoire libre. `npm run check` signale tout portrait non synchronisé. Les bios et rôles restent à compléter manuellement dans l’override. Les réalisations sont filtrables par catégorie ; au-delà de six résultats, « Voir plus » affiche la suite.

Les polices DM Sans sont auto-hébergées sous licence SIL Open Font License dans `public/fonts/`. Aucun service tiers n’est appelé au chargement ; l’ouverture volontaire du lien de secours Gmail quitte évidemment le site.

Le hero utilise une entrée légère du texte et du visuel arbre, puis une animation lente des anneaux circuit. Les textes des membres apparaissent en séquence ; leurs portraits réagissent au survol et au focus clavier. `prefers-reduced-motion` désactive les mouvements pour les visiteurs qui le demandent.

## Domaine et SEO

Le domaine par défaut est `https://iroko.example` dans `site.config.json`. Le nom de domaine définitif n’est pas encore choisi. Une fois choisi, exécuter :

```powershell
npm run set-domain -- https://mon-domaine.tld
```

Le script synchronise les canoniques, `og:url`, images OG/Twitter, `hreflang`, données structurées Organization, `robots.txt`, les cinq URL du sitemap, `site.config.json` et `public/site-config.js`. Il est idempotent et indique chaque fichier modifié. Fournir l’origine HTTPS seule, sans chemin ni slash final obligatoire.

## Netlify Forms

Le formulaire s’appelle `contact`, inclut un honeypot, un champ `form-name`, une case de consentement et un envoi JavaScript URL-encoded vers `/`. En cas de succès, Netlify conserve la soumission ; en cas d’échec réseau, le visiteur peut ouvrir Gmail avec destinataire, sujet et message préremplis. L’adresse de secours provient de `site.config.json`.

Après le premier déploiement :

1. Dans les réglages du site Netlify, ouvrir **Forms** et activer la détection des formulaires si elle n’est pas déjà active.
2. Redéployer le site pour que Netlify détecte le formulaire HTML `contact`.
3. Vérifier la liste des formulaires détectés et effectuer une soumission de test sur l’URL publique.
4. Dans **Forms → Form notifications**, ajouter une notification e-mail à `irokongo@gmail.com` et vérifier l’e-mail de test ainsi que le traitement antispam.
5. Tester le lien Gmail de secours en cas d’indisponibilité du POST.

Le serveur local répond 200 à un POST pour tester les états de l’interface ; seul Netlify Forms reçoit et conserve les vrais messages en production. Les notifications ne sont pas activées par ce code : elles se configurent dans l’interface Netlify.

## Déploiement Netlify

1. Compléter le domaine et les informations légales (voir ci-dessous), puis lancer `npm run check` et contrôler le rendu local sur mobile et bureau.
2. Pousser le dépôt sur Git et l’importer dans Netlify avec **Add new site → Import an existing project**.
3. Dans les paramètres de build : **base directory** = racine du dépôt, **build command** = vide, **publish directory** = `public`.
4. Déployer. Netlify sert les fichiers statiques ; ne pas lancer `npm run dev` en production.
5. Ajouter le domaine personnalisé dans Netlify, suivre les valeurs DNS affichées pour ce site et attendre l’activation HTTPS.
6. Après activation du formulaire et de ses notifications, vérifier le formulaire, les routes légales, le sitemap, les images de partage et l’absence de requête externe inattendue.
7. Lancer Lighthouse en mobile depuis Chrome DevTools (Lighthouse → Mobile → Generate report) sur l’URL déployée. Le score n’a pas été mesuré dans l’environnement de développement actuel.

En CLI, après avoir installé Lighthouse et rendu Chrome accessible dans le PATH :

```powershell
lighthouse https://votre-domaine.tld --form-factor=mobile --only-categories=performance,accessibility,best-practices,seo --output=html --output-path=./lighthouse-mobile.html --chrome-flags="--headless=new"
```

`netlify.toml` pointe déjà vers `public` et ne définit aucune commande de build. `public/_headers` définit la CSP stricte et les headers de sécurité/caching. Les CSP sont à tester après le premier déploiement et après toute intégration externe ultérieure.

## Informations à fournir avant publication

Remplacer les placeholders surlignés entre doubles crochets dans les deux pages FR et leurs traductions EN, puis faire valider les modèles par un juriste :

- `[[RAISON_SOCIALE]]`, `[[FORME_JURIDIQUE]]`, `[[ADRESSE]]` ;
- `[[RCCM]]`, `[[ID_NAT]]`, `[[NIF]]`, `[[CAPITAL_SOCIAL]]` ;
- `[[RESPONSABLE_PUBLICATION]]`, `[[DROIT_APPLICABLE]]`, `[[JURIDICTION_COMPETENTE]]` ;
- `[[DUREE_CONSERVATION]]`, `[[AUTORITE_PROTECTION_DONNEES]]`.

Le domaine définitif reste à choisir. L’adresse `irokongo@gmail.com` est confirmée et sert de contact et de destinataire recommandé pour les notifications Netlify. Compléter aussi les rôles/bios des sept membres, les projets fictifs et liens sociaux avant d’en faire une présentation publique. Les politiques du fournisseur, transferts et durée des journaux doivent être vérifiés au regard du compte Netlify réellement utilisé.

## GitHub et publication

Le dépôt est hébergé sur GitHub, mais l’URL GitHub Pages standard `https://iroko-sa.github.io/iroko_Web/` renvoie actuellement « Site not found » et aucun workflow Pages n’est présent. La configuration livrée cible Netlify (`public/`) ; Netlify Forms ne traite pas les soumissions sur GitHub Pages. Sur une page GitHub statique, le POST échouera et le visiteur pourra utiliser le lien Gmail de secours. Pour activer un site GitHub Pages, il faudra publier explicitement le contenu de `public/` et vérifier la base URL du dépôt ainsi que le formulaire.
