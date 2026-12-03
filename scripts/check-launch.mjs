import { readFile, readdir, stat } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const publicRoot = resolve(root, "public");
const config = JSON.parse(await readFile(resolve(root, "site.config.json"), "utf8"));
const errors = [];
const warnings = [];
const mustExist = [
  "404.html", "_headers", "index.html", "mentions-legales.html", "legal-notice.html", "politique-confidentialite.html", "privacy-policy.html",
  "app.js", "footer-year.js", "legal.js", "site-config.js", "styles.css", "site.webmanifest", "robots.txt", "sitemap.xml",
  "data/team.json", "data/projects.json", "Images/logo1.png", "Images/Arbre iroko.jpeg", "Images/favicon.ico", "Images/apple-touch-icon.png", "Images/og-iroko.jpg",
  "data/team-overrides.json", "Images/Membres/David HERI BARACK.jpeg",
  "fonts/dm-sans-latin.woff2", "fonts/dm-sans-latin-ext.woff2", "fonts/OFL.txt",
];

if (config.siteUrl === "https://iroko.example" || /iroko\.example/i.test(config.siteUrl)) errors.push("Domaine : remplacer iroko.example avec `npm run set-domain -- https://mon-domaine.tld`.");
if (!/^https:\/\/[a-z\d.-]+(?::\d+)?$/i.test(config.siteUrl)) errors.push(`Domaine invalide ou non HTTPS dans site.config.json : ${config.siteUrl}`);
for (const path of mustExist) {
  try {
    await stat(resolve(publicRoot, path));
  } catch {
    errors.push(`Fichier publié manquant : public/${path}`);
  }
}

const htmlNames = (await readdir(publicRoot)).filter((name) => name.endsWith(".html") && name !== "404.html");
const legalNames = ["mentions-legales.html", "legal-notice.html", "politique-confidentialite.html", "privacy-policy.html"];
for (const name of legalNames) {
  if (!htmlNames.includes(name)) continue;
  const html = await readFile(resolve(publicRoot, name), "utf8");
  const placeholders = [...new Set(html.match(/\[\[[A-Z0-9_]+\]\]/g) || [])];
  if (placeholders.length) errors.push(`${name} : placeholders juridiques à compléter (${placeholders.join(", ")}).`);
}

const sources = [];
for (const name of htmlNames) sources.push(await readFile(resolve(publicRoot, name), "utf8"));
sources.push(await readFile(resolve(publicRoot, "styles.css"), "utf8"));
if (sources.some((source) => /fonts\.googleapis\.com|fonts\.gstatic\.com/i.test(source))) {
  errors.push("Polices externes : supprimer les appels Google Fonts et conserver les fichiers locaux WOFF2.");
}
if (sources.some((source) => /(?:src|href)=["']https?:\/\/(?:fonts|cdn)\./i.test(source)) || /url\(\s*["']?https?:/i.test(sources.at(-1))) {
  errors.push("Ressource tierce chargée par le site ; les ressources utilisées au chargement doivent être auto-hébergées.");
}

for (const path of ["data/team.json", "data/projects.json"]) {
  try {
    const entries = JSON.parse(await readFile(resolve(publicRoot, path), "utf8"));
    if (entries.some((entry) => entry.placeholder)) warnings.push(`Contenus provisoires à remplacer : public/${path}.`);
  } catch {
    errors.push(`Données absentes ou JSON invalide : public/${path}.`);
  }
}
const home = await readFile(resolve(publicRoot, "index.html"), "utf8");
if (/class="footer-social"[\s\S]*?<a href="#contact"/i.test(home)) warnings.push("Les URL des réseaux sociaux du footer sont encore des liens placeholders.");

if (errors.length) {
  console.error(`Lancement bloqué : ${errors.length} point${errors.length === 1 ? "" : "s"} à résoudre.`);
  for (const error of errors) console.error(`[BLOQUANT] ${error}`);
} else {
  console.log("Aucun blocage automatique détecté pour la mise en ligne.");
}
for (const warning of warnings) console.warn(`[AVERTISSEMENT] ${warning}`);
if (errors.length) process.exitCode = 1;
