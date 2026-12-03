import { readFile, stat } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const publicRoot = resolve(root, "public");
const config = JSON.parse(await readFile(resolve(root, "site.config.json"), "utf8"));
const pageNames = ["index.html", "mentions-legales.html", "legal-notice.html", "politique-confidentialite.html", "privacy-policy.html"];
const requiredFiles = [
  "404.html", "_headers", "app.js", "footer-year.js", "legal.js", "site-config.js", "styles.css", "robots.txt", "sitemap.xml", "site.webmanifest",
  "data/team.json", "data/projects.json", "Images/logo1.png", "Images/Arbre iroko.jpeg", "Images/favicon.ico", "Images/apple-touch-icon.png", "Images/og-iroko.jpg",
  "data/team-overrides.json", "Images/Membres/David HERI BARACK.jpeg",
  "fonts/dm-sans-latin.woff2", "fonts/dm-sans-latin-ext.woff2", "fonts/OFL.txt",
  ...pageNames,
];
const failures = [];

function check(condition, message) {
  if (!condition) failures.push(message);
}

for (const path of ["server.mjs", "scripts/set-domain.mjs", "scripts/sync-members.mjs", "scripts/check-data.mjs", "scripts/check-launch.mjs", "public/app.js", "public/footer-year.js", "public/legal.js", "public/site-config.js"]) {
  const result = spawnSync(process.execPath, ["--check", resolve(root, path)], { encoding: "utf8" });
  check(result.status === 0, `JavaScript syntax failed: ${path}${result.stderr ? ` (${result.stderr.trim()})` : ""}`);
}
const dataCheck = spawnSync(process.execPath, [resolve(root, "scripts/check-data.mjs")], { encoding: "utf8" });
check(dataCheck.status === 0, `Team/project data validation failed${dataCheck.stderr ? ` (${dataCheck.stderr.trim()})` : ""}`);

for (const path of requiredFiles) {
  try {
    await stat(resolve(publicRoot, path));
  } catch {
    failures.push(`Required published file is missing: public/${path}`);
  }
}

const css = await readFile(resolve(publicRoot, "styles.css"), "utf8");
check(!/fonts\.googleapis\.com|fonts\.gstatic\.com|@import\s+url\s*\(/i.test(css), "CSS still loads external styles or fonts");
check(!/url\(\s*["']?https?:/i.test(css), "CSS still loads an external URL");
check(/font-display:\s*swap/.test(css), "Local fonts must use font-display: swap");
check(/font-weight:\s*400\s+700/.test(css), "DM Sans should be declared as a variable font");
check(!/style\s*=/.test(css), "Unexpected style attribute token in CSS");

const externalResourcePattern = /<(?:script|img|iframe|source|video|audio)\b[^>]*\bsrc=["'](https?:\/\/[^"']+)["']|<link\b(?=[^>]*\brel=["'](?:stylesheet|icon|manifest|preload)["'])[^>]*\bhref=["'](https?:\/\/[^"']+)["']/gi;
for (const pageName of pageNames) {
  const html = await readFile(resolve(publicRoot, pageName), "utf8");
  const language = html.match(/<html\s+lang="([^"]+)"/i)?.[1];
  const h1Count = [...html.matchAll(/<h1\b/gi)].length;
  check(Boolean(language), `${pageName} has no document language`);
  check(h1Count === 1, `${pageName} must contain exactly one H1 (found ${h1Count})`);
  for (const meta of ["canonical", "og:url", "og:title", "og:description", "og:image", "twitter:card", "twitter:title", "twitter:description", "twitter:image"]) {
    const present = meta === "canonical"
      ? /<link\s+rel="canonical"/i.test(html)
      : new RegExp(`<meta\\s+(?:property|name)="${meta.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`, "i").test(html);
    check(present, `${pageName} is missing ${meta}`);
  }
  check(!/fonts\.googleapis\.com|fonts\.gstatic\.com/i.test(html), `${pageName} references Google Fonts`);
  check(!/\sstyle\s*=/i.test(html), `${pageName} contains an inline style blocked by the CSP`);
  check(/<footer\b[\s\S]*?href="\/mentions-legales\.html"/.test(html), `${pageName} footer is missing the French legal notice link`);
  check(/<footer\b[\s\S]*?href="\/legal-notice\.html"/.test(html), `${pageName} footer is missing the English legal notice link`);
  check(/<footer\b[\s\S]*?href="\/politique-confidentialite\.html"/.test(html), `${pageName} footer is missing the French privacy policy link`);
  check(/<footer\b[\s\S]*?href="\/privacy-policy\.html"/.test(html), `${pageName} footer is missing the English privacy policy link`);
  for (const image of html.matchAll(/<img\b([^>]*)>/gi)) check(/\balt="/.test(image[1]), `${pageName} contains an image without alt text`);
  check(!/<script\b(?![^>]*\bsrc=)(?![^>]*type="application\/ld\+json")[^>]*>/i.test(html), `${pageName} contains inline executable JavaScript`);
  for (const match of html.matchAll(externalResourcePattern)) {
    failures.push(`${pageName} loads a third-party resource: ${match[1] || match[2]}`);
  }
  const canonical = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i)?.[1];
  const ogUrl = html.match(/<meta\s+property="og:url"\s+content="([^"]+)"/i)?.[1];
  if (canonical) check(new URL(canonical).origin === config.siteUrl, `${pageName} canonical origin does not match site.config.json`);
  if (ogUrl) check(new URL(ogUrl).origin === config.siteUrl, `${pageName} og:url origin does not match site.config.json`);
  if (["mentions-legales.html", "legal-notice.html", "politique-confidentialite.html", "privacy-policy.html"].includes(pageName)) {
    const alternates = [...html.matchAll(/<link\s+rel="alternate"\s+hreflang="([^"]+)"\s+href="([^"]+)"/gi)];
    const alternateLangs = alternates.map(([, lang]) => lang);
    check(alternateLangs.includes("fr") && alternateLangs.includes("en"), `${pageName} must link to both French and English versions`);
    for (const [, , href] of alternates) check(new URL(href).origin === config.siteUrl, `${pageName} hreflang origin does not match site.config.json`);
  }
  for (const iconId of ["icon-linkedin", "icon-facebook", "icon-x"]) {
    check(html.includes(`<symbol id="${iconId}"`), `${pageName} is missing the ${iconId} SVG symbol`);
    check(html.includes(`<use href="#${iconId}">`), `${pageName} footer is missing the ${iconId} icon reference`);
  }

  const resourceTags = [...html.matchAll(/<(?:script|img|iframe|source|video|audio)\b[^>]*\bsrc="([^"]+)"|<link\b(?=[^>]*\brel="(?:stylesheet|icon|manifest|preload)")[^>]*\bhref="([^"]+)"/gi)];
  for (const [, src, href] of resourceTags) {
    const url = src || href;
    if (!url || url.startsWith("data:")) continue;
    const pathname = decodeURIComponent(url.startsWith("/") ? url.slice(1) : url);
    try {
      await stat(resolve(publicRoot, pathname));
    } catch {
      failures.push(`${pageName} references a missing local resource: ${url}`);
    }
  }

  for (const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      const structuredData = JSON.parse(match[1]);
      if (structuredData["@type"] === "Organization") {
        check(structuredData.name === config.siteName, `${pageName} Organization schema name does not match config`);
        check(structuredData.url === `${config.siteUrl}/`, `${pageName} Organization schema URL does not match config`);
      }
    } catch {
      failures.push(`${pageName} contains invalid JSON-LD`);
    }
  }
}

const sitemap = await readFile(resolve(publicRoot, "sitemap.xml"), "utf8");
check(sitemap.includes("<urlset") && sitemap.includes("</urlset>"), "Sitemap XML root element is missing");
for (const route of ["/", "/mentions-legales.html", "/legal-notice.html", "/politique-confidentialite.html", "/privacy-policy.html"]) {
  check(sitemap.includes(`<loc>${config.siteUrl}${route}</loc>`), `Sitemap does not contain ${route}`);
}
const robots = await readFile(resolve(publicRoot, "robots.txt"), "utf8");
check(robots.includes(`Sitemap: ${config.siteUrl}/sitemap.xml`), "robots.txt sitemap URL does not match site.config.json");

const latinFont = await readFile(resolve(publicRoot, "fonts/dm-sans-latin.woff2"));
const extendedFont = await readFile(resolve(publicRoot, "fonts/dm-sans-latin-ext.woff2"));
check(latinFont.subarray(0, 4).toString("ascii") === "wOF2", "DM Sans latin file is not WOFF2");
check(extendedFont.subarray(0, 4).toString("ascii") === "wOF2", "DM Sans latin-ext file is not WOFF2");
const teamOverrides = JSON.parse(await readFile(resolve(publicRoot, "data/team-overrides.json"), "utf8"));
const david = teamOverrides["Membre de l’équipe 1"];
check(david?.name === "David HERI BARACK", "David's team-photo override is missing the full name");
check(david?.photo === "/Images/Membres/David%20HERI%20BARACK.jpeg", "David's team-photo override is missing the local portrait");

const home = await readFile(resolve(publicRoot, "index.html"), "utf8");
for (const attribute of ['name="contact"', 'method="POST"', 'data-netlify="true"', 'netlify-honeypot="bot-field"', 'name="form-name"', 'name="bot-field"', 'name="consent"', 'required']) {
  check(home.includes(attribute), `Netlify contact form is missing ${attribute}`);
}
for (const field of ["name", "email", "message"]) {
  check(home.includes(`name="${field}"`) && home.includes(`aria-describedby="${field}-error"`) && home.includes(`id="${field}-error"`), `Contact field ${field} must have an accessible error description`);
}
check(home.includes('for="consent"') && home.includes('aria-describedby="consent-error"') && home.includes('id="consent-error"'), "Contact consent checkbox must have a label and accessible error message");
check(home.includes('id="form-feedback" role="status" aria-live="polite"'), "Form status must be announced to assistive technology");
check(home.includes('class="back-to-top" href="#accueil"'), "Homepage must expose its return-to-top link");
const appScript = await readFile(resolve(publicRoot, "app.js"), "utf8");
check(appScript.includes('document.querySelector(".back-to-top")') && appScript.includes("window.scrollTo({"), "Return-to-top action must scroll directly to the page origin");
check(!/\.style\./.test(appScript), "JavaScript must not inject inline styles blocked by the CSP");
check(css.includes(":focus-visible"), "Visible keyboard focus styles are required");
check(css.includes("@media (prefers-reduced-motion: reduce)"), "Animations must respect prefers-reduced-motion");
check(css.includes("@keyframes hero-art-enter") && css.includes("@keyframes member-copy-enter"), "Hero and team animations must be defined in the stylesheet");
check(/const FORM_ENDPOINT\s*=\s*["']\/["']/.test(appScript), "Form endpoint must be controlled by one constant in app.js");

const netlify = await readFile(resolve(root, "netlify.toml"), "utf8");
const headers = await readFile(resolve(publicRoot, "_headers"), "utf8");
const notFound = await readFile(resolve(publicRoot, "404.html"), "utf8");
for (const path of ["/mentions-legales.html", "/legal-notice.html", "/politique-confidentialite.html", "/privacy-policy.html"]) {
  check(notFound.includes(`href="${path}"`), `404.html is missing the legal link ${path}`);
}
for (const directive of ["X-Content-Type-Options", "Referrer-Policy", "X-Frame-Options", "Permissions-Policy", "Content-Security-Policy"]) {
  check(netlify.includes(directive) && headers.includes(directive), `Security header ${directive} must exist in Netlify configuration and _headers`);
}
check(/publish\s*=\s*["']public["']/.test(netlify), "Netlify publish directory must be public");
check(!/^\s*command\s*=/m.test(netlify), "Static Netlify deployment must not run a build command");
check(headers.includes("style-src 'self'") && headers.includes("font-src 'self'"), "CSP must restrict styles and fonts to self");
check(headers.includes("form-action 'self'") && headers.includes("frame-ancestors 'none'"), "CSP must restrict form destinations and framing");
check(!/https?:\/\/(?!iroko\.example)/i.test(css), "CSS contains an unexpected external network URL");

const colors = {
  navy: "#081b4b", greenDark: "#167335", steel: "#5f6a7d", steelDark: "#4f5b6e", goldDark: "#80621f",
  goldLight: "#e3c77a", greenLight: "#e8f7ef", greenWash: "#f3fbf5", grayLight: "#f5f7fa", white: "#ffffff", body: "#28354c", greenHover: "#105b2a",
};
function luminance(hex) {
  const values = hex.match(/[a-f\d]{2}/gi).map((part) => parseInt(part, 16) / 255).map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  return 0.2126 * values[0] + 0.7152 * values[1] + 0.0722 * values[2];
}
function contrast(foreground, background) {
  const values = [luminance(colors[foreground]), luminance(colors[background])].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}
for (const [foreground, background] of [
  ["navy", "white"], ["navy", "greenLight"], ["body", "white"], ["body", "grayLight"], ["steel", "white"], ["steel", "greenLight"], ["steel", "greenWash"], ["steel", "grayLight"], ["steelDark", "white"],
  ["greenDark", "white"], ["greenDark", "greenLight"], ["white", "greenDark"], ["white", "greenHover"], ["white", "navy"], ["goldLight", "navy"],
  ["goldDark", "white"], ["goldDark", "greenLight"], ["navy", "goldLight"],
]) {
  const ratio = contrast(foreground, background);
  check(ratio >= 4.5, `WCAG AA text contrast failed for ${foreground} on ${background}: ${ratio.toFixed(2)}:1`);
}

if (failures.length) {
  console.error(`Check failed (${failures.length} issue${failures.length === 1 ? "" : "s"}):`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log(`Checks passed: ${pageNames.length} pages, local assets, Netlify form, SEO, CSP and WCAG AA text pairs.`);
}