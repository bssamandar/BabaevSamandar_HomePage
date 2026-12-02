// Crawls the static export in out/ and checks that every internal link, image and file exists.
// Usage: npm run build && npm run check-links
import fs from "node:fs";
import path from "node:path";

const OUT = "out";
const base = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/$/, "");
if (!fs.existsSync(OUT)) {
  console.error("out/ not found. Run `npm run build` first.");
  process.exit(1);
}
const htmlFiles = [];
const walk = (dir) => {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) walk(p);
    else if (f.name.endsWith(".html")) htmlFiles.push(p);
  }
};
walk(OUT);

const exists = (url) => {
  let p = decodeURIComponent(url.split(/[?#]/)[0]);
  if (base) {
    if (!p.startsWith(base + "/") && p !== base) return false;
    p = p.slice(base.length) || "/";
  }
  const target = path.join(OUT, p);
  return fs.existsSync(target) && fs.statSync(target).isFile()
    ? true
    : fs.existsSync(path.join(target, "index.html")) || fs.existsSync(`${target}.html`);
};

const broken = [];
let checked = 0;
for (const file of htmlFiles) {
  // Preconnect/dns-prefetch hints point at an origin, not a file.
  const html = fs
    .readFileSync(file, "utf8")
    .replace(/<link[^>]+rel="(?:preconnect|dns-prefetch)"[^>]*>/g, "");
  const urls = [...html.matchAll(/\s(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
  for (const srcset of html.matchAll(/\ssrcSet="([^"]+)"/gi))
    urls.push(...srcset[1].split(",").map((s) => s.trim().split(" ")[0]));
  for (const url of urls) {
    if (!url.startsWith("/") || url.startsWith("//")) continue;
    checked++;
    if (!exists(url.replace(/&amp;/g, "&"))) broken.push(`${file}: ${url}`);
  }
}
if (broken.length) {
  console.error([...new Set(broken)].join("\n"));
  console.error(`\n${broken.length} broken internal link(s) in ${htmlFiles.length} pages.`);
  process.exit(1);
}
console.log(
  `Links OK: ${checked} internal links/assets checked across ${htmlFiles.length} pages${base ? ` (base path ${base})` : ""}.`,
);
