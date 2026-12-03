# Rapport de préparation à la mise en ligne · IROKO

**Mise à jour :** 3 décembre 2026  
**État :** site statique prêt techniquement pour Netlify, mais publication bloquée volontairement tant que le domaine et les informations juridiques restent provisoires.

## Synthèse

Le site reste en HTML, CSS et JavaScript natifs, sans dépendance de build. Le contenu publiable est regroupé dans `public/`; Netlify doit publier ce dossier directement. Les origins d’images fournies n’ont pas été retouchées. L’adresse de contact configurée est `irokongo@gmail.com`.

Les principales fonctions incluent la page d’accueil responsive, services, méthode, équipe, réalisations filtrables, détails de projet, menu mobile accessible, formulaire Netlify, pages juridiques FR/EN, page 404, SEO, WOFF2 locaux et headers de sécurité. Le hero a une entrée animée et des anneaux circuit lents ; les textes et portraits de l’équipe ont des transitions discrètes. Le mouvement réduit est respecté.

## Fichiers et organisation

- `public/index.html`, `styles.css`, `app.js` : page principale et composants.
- `public/data/team.json`, `projects.json` : contenus provisoires d’origine, déplacés à l’identique.
- `public/data/team-overrides.json` : association des photos et noms aux fiches provisoires sans modifier `team.json`.
- `public/Images/` : logos, arbre et dérivés inchangés, plus le portrait fourni de David.
- `public/fonts/` : DM Sans latin et latin-étendu WOFF2, licence SIL OFL.
- `public/mentions-legales.html`, `legal-notice.html`, `politique-confidentialite.html`, `privacy-policy.html` : modèles bilingues à compléter et faire valider.
- `public/404.html`, `_headers`, `footer-year.js`, `robots.txt`, `sitemap.xml`, `site.webmanifest`, `site-config.js`.
- `scripts/set-domain.mjs`, `sync-members.mjs`, `check.mjs`, `check-launch.mjs`, `check-data.mjs` : génération et validations.
- `server.mjs` : serveur local uniquement ; `netlify.toml` configure le dossier publié `public` sans build.
- `site.config.json` : source de `siteUrl`, `siteName`, `contactEmail` et `defaultLang`.

## Image et équipe

Les six assets présents avant déplacement (`logo1.png`, `logo2.png`, `Arbre iroko.jpeg`, favicon, Apple touch icon et OG) ont été comparés par hash Git avant/après ; leur contenu est identique. Les portraits de David (960 × 1280), Gheaven (720 × 1080) et Roland (584 × 1280) sont associés aux trois premières fiches par leurs noms de fichier dans `team-overrides.json`, sans modifier `team.json`. Les cadres équipe sont carrés, et le cadrage vertical est ajusté par membre pour garder le sujet centré et éviter que l’image empiète sur le texte. `npm run sync-members` repère et associe les prochaines photos du dossier aux fiches provisoires libres ; `npm run check` signale celles qui ne sont pas encore synchronisées. Les bios et rôles restent à confirmer. Les quatre autres fiches sont encore provisoires.

L’arbre a un ratio de cadre 16:9 sur bureau/tablette et un recadrage carré réduit sur téléphone. Il n’est plus étiré. Les projets fictifs et leurs illustrations sont conservés sans modification.

## Formulaire

Le formulaire HTML est détectable par Netlify (`name=contact`, POST, `data-netlify`, honeypot, `form-name`, consentement requis). Le JavaScript envoie les champs en `application/x-www-form-urlencoded` vers la constante `FORM_ENDPOINT` (`/`), désactive le bouton durant l’envoi et annonce les états en `aria-live`. En échec réseau, un lien ouvre Gmail avec destinataire, sujet et message préremplis, avec un lien e-mail secondaire.

Le serveur local répond 200 et ajoute `X-Local-Form-Test: true` pour un essai d’interface ; il n’envoie ni ne conserve un vrai message. Sur Netlify, le formulaire sera stocké par Netlify Forms. **La détection du formulaire et les notifications e-mail doivent encore être activées dans l’interface Netlify après le premier déploiement.**

## Sécurité, SEO et accessibilité

`netlify.toml` et `public/_headers` définissent CSP sans domaines tiers, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy` et règles de cache. Le chargement de DM Sans est local : aucun appel Google Fonts. Le contrôle navigateur n’a constaté aucune requête réseau externe au chargement ; l’ouverture de Gmail n’arrive qu’après interaction volontaire sur le lien de secours.

Chaque page principale et légale a sa langue, un seul H1, canonical, Open Graph et Twitter ; les pages FR/EN sont liées par `hreflang`. Le sitemap contient la page d’accueil et les quatre pages légales. Le domaine reste centralisé dans `site.config.json` et est propagé par `npm run set-domain -- https://mon-domaine.tld` (script testé sur domaine temporaire, puis configuration restaurée). Les contrastes de texte utilisés sont vérifiés par `npm run check`; acier secondaire assombri et focus clavier visibles ont été ajustés.

## Résultats de validation

- `npm run check` : réussi ; syntaxe des modules, cinq pages, ressources locales, balises et JSON-LD, sitemap, Netlify Forms, CSP, assets WOFF2, override portrait, footers bilingues et paires texte/fond testées.
- `npm run check:launch` : échec attendu avec cinq blocages ; le script retourne un code non nul tant que `iroko.example` et les placeholders légaux sont présents.
- Avertissements de lancement : `team.json`, `projects.json` et liens sociaux restent non bloquants.
- Le POST local du formulaire répond HTTP 200 avec marqueur de test.
- Le navigateur confirme le portrait de David, le ratio d’arbre desktop/mobile, le secours Gmail prérempli, les quatre pages légales bilingues, les 4 liens légaux dans chaque footer et zéro ressource tierce. Aucun débordement horizontal constaté sur les largeurs contrôlées de 360 à 1440 px.
- Les trois icônes sociales sont définies et visibles sur chacune des quatre pages légales. « Retour en haut » a été testé depuis le bas de la page et ramène à `scrollY = 0`.
- Route locale inconnue configurée pour renvoyer le HTML `public/404.html` avec HTTP 404.
- Le compte Git de ce dépôt est épinglé à `devbrck-create`; l’accès à `origin` est confirmé.
- L’URL GitHub Pages standard `https://iroko-sa.github.io/iroko_Web/` répond « Site not found » ; aucun workflow Pages n’existe. Le dépôt est sur GitHub, mais GitHub Pages n’est pas publié à cette URL.

**Lighthouse : non mesuré.** Chrome/Lighthouse CLI n’était pas disponible dans l’environnement local. Après déploiement, ouvrir Chrome DevTools → Lighthouse → Mobile → Performance, Accessibility, Best Practices et SEO → Generate report. En CLI, après installation globale de Lighthouse et Chrome disponible :

```powershell
lighthouse https://votre-domaine.tld --form-factor=mobile --only-categories=performance,accessibility,best-practices,seo --output=html --output-path=./lighthouse-mobile.html --chrome-flags="--headless=new"
```

## Bloquants et éléments à fournir

1. Domaine HTTPS définitif, puis exécuter `npm run set-domain -- https://mon-domaine.tld`.
2. Informations société : `[[RAISON_SOCIALE]]`, `[[FORME_JURIDIQUE]]`, `[[ADRESSE]]`, `[[RCCM]]`, `[[ID_NAT]]`, `[[NIF]]`, `[[CAPITAL_SOCIAL]]`, `[[RESPONSABLE_PUBLICATION]]`, `[[DROIT_APPLICABLE]]`, `[[JURIDICTION_COMPETENTE]]`.
3. Confidentialité : `[[DUREE_CONSERVATION]]`, `[[AUTORITE_PROTECTION_DONNEES]]`; faire relire les deux modèles juridiques par un juriste.
4. L’adresse de contact `irokongo@gmail.com` est confirmée ; configurer Netlify Forms pour notifier cette adresse après activation.
5. Activer Forms et la notification e-mail dans l’interface Netlify après le premier déploiement ; soumettre un formulaire de test.
6. Remplacer rôles/bios provisoires, projets fictifs et liens sociaux avant communication publique.

Le rapport plus détaillé sur la structure et les étapes Netlify est également disponible dans `README.md`.
