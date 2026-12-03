import { readFile, readdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const publicRoot = resolve(projectRoot, "public");
const configPath = resolve(projectRoot, "site.config.json");
const requestedUrl = process.argv[2];

if (!requestedUrl) {
  console.error("Usage: npm run set-domain -- https://mon-domaine.tld");
  process.exit(1);
}

let parsedUrl;
try {
  parsedUrl = new URL(requestedUrl);
} catch {
  console.error("The domain must be a complete HTTPS URL, for example https://mon-domaine.tld");
  process.exit(1);
}
if (parsedUrl.protocol !== "https:" || parsedUrl.username || parsedUrl.password || parsedUrl.pathname !== "/" || parsedUrl.search || parsedUrl.hash) {
  console.error("Use the HTTPS origin only, without credentials, path, query, or fragment.");
  process.exit(1);
}
const siteUrl = parsedUrl.origin;
const config = JSON.parse(await readFile(configPath, "utf8"));
const changedFiles = [];

async function updateFile(filePath, transform) {
  const original = await readFile(filePath, "utf8");
  const updated = transform(original);
  if (updated !== original) {
    await writeFile(filePath, updated, "utf8");
    changedFiles.push(filePath.slice(projectRoot.length + 1).replaceAll("\\", "/"));
  }
}

const htmlFiles = (await readdir(publicRoot, { withFileTypes: true }))
  .filter((entry) => entry.isFile() && entry.name.endsWith(".html") && entry.name !== "404.html")
  .map((entry) => resolve(publicRoot, entry.name));

for (const htmlPath of htmlFiles) {
  await updateFile(htmlPath, (html) => {
    let next = html;
    next = next.replace(/(<link\s+rel="canonical"\s+href=")([^"]*)(">)/g, (_, start, current, end) => `${start}${siteUrl}${new URL(current).pathname}${end}`);
    next = next.replace(/(<meta\s+property="og:url"\s+content=")([^"]*)(">)/g, (_, start, current, end) => `${start}${siteUrl}${new URL(current).pathname}${end}`);
    next = next.replace(/(<meta\s+property="og:image"\s+content=")[^"]*(">)/g, `$1${siteUrl}/Images/og-iroko.jpg$2`);
    next = next.replace(/(<meta\s+name="twitter:image"\s+content=")[^"]*(">)/g, `$1${siteUrl}/Images/og-iroko.jpg$2`);
    next = next.replace(/(href=")https:\/\/[^/" ]+(\/Images\/og-iroko\.jpg")/g, `$1${siteUrl}$2`);
    next = next.replace(/(<link\s+rel="alternate"\s+hreflang="[^"]+"\s+href=")[^"]*(">)/g, (match, start, end) => {
      const pagePath = new URL(match.match(/href="([^"]+)/)?.[1] || `${siteUrl}/`).pathname;
      return `${start}${siteUrl}${pagePath}${end}`;
    });
    next = next.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g, (match, json) => {
      let data;
      try {
        data = JSON.parse(json);
      } catch {
        return match;
      }
      if (data["@type"] !== "Organization") return match;
      data.url = `${siteUrl}/`;
      data.logo = `${siteUrl}/Images/logo1.png`;
      return `<script type="application/ld+json">\n${JSON.stringify(data, null, 2)}\n    </script>`;
    });
    return next;
  });
}

await updateFile(resolve(publicRoot, "robots.txt"), (robots) => robots.replace(/^Sitemap:\s*.*$/m, `Sitemap: ${siteUrl}/sitemap.xml`));
const sitemapRoutes = ["/", "/mentions-legales.html", "/legal-notice.html", "/politique-confidentialite.html", "/privacy-policy.html"];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapRoutes.map((route) => `  <url>\n    <loc>${siteUrl}${route}</loc>\n  </url>`).join("\n")}\n</urlset>\n`;
await updateFile(resolve(publicRoot, "sitemap.xml"), () => sitemap);
config.siteUrl = siteUrl;
await updateFile(configPath, () => `${JSON.stringify(config, null, 2)}\n`);
await updateFile(resolve(publicRoot, "site-config.js"), () => `export const siteConfig = Object.freeze(${JSON.stringify({
  siteUrl: config.siteUrl,
  siteName: config.siteName,
  contactEmail: config.contactEmail,
  defaultLang: config.defaultLang,
}, null, 2)});\n`);

if (changedFiles.length) {
  console.log(`Updated domain to ${siteUrl}:`);
  for (const file of changedFiles) console.log(`- ${file}`);
} else {
  console.log(`Domain is already set to ${siteUrl}; no files changed.`);
}
