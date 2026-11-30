import { readdir, writeFile, access } from "node:fs/promises";

const BASE_URL = "https://blog.irkham.my.id";
const HALAMAN_STATIS = ["index.html", "profil.html"];
const BUKAN_ARTIKEL = new Set(["template-artikel.html", "index.html", "profil.html"]);

const ada = async (f) => access(f).then(() => true, () => false);
const escapeXml = (str) =>
  str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

const urls = ["/"];

for (const f of HALAMAN_STATIS) {
  if (f !== "index.html" && (await ada(f))) urls.push("/" + f);
}

const artikelHtml = (await readdir("artikel"))
  .filter((f) => f.endsWith(".md"))
  .map((f) => f.replace(/\.md$/, ".html"))
  .filter((f) => !BUKAN_ARTIKEL.has(f));

for (const f of artikelHtml) {
  if (await ada(f)) urls.push("/" + f);
}

const isi = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map((u) => `  <url>\n    <loc>${escapeXml(BASE_URL + encodeURI(u))}</loc>\n  </url>`)
  .join("\n")}
</urlset>
`;

await writeFile("peta-situs.xml", isi);
console.log(`peta-situs.xml dibuat dengan ${urls.length} URL`);
