// Generates neutral placeholder images used only by draft (sample) photo events.
// Usage: node scripts/make-sample-photos.mjs
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const events = {
  "2025/sample-research-seminar": ["#1e3a5f", "#5b7fa6"],
  "2024/sample-conference-visit": ["#2f4858", "#86a3b8"],
};
for (const [dir, [a, b]] of Object.entries(events)) {
  const out = path.join("public/photos/_samples", dir);
  fs.mkdirSync(out, { recursive: true });
  const names = ["cover", "photo-01", "photo-02", "photo-03"];
  for (const [i, name] of names.entries()) {
    const w = i === 2 ? 900 : 1200;
    const h = i === 2 ? 1200 : 800;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
      <rect width="100%" height="100%" fill="url(#g)"/>
      <text x="50%" y="50%" text-anchor="middle" font-family="Georgia, serif" font-size="56" fill="#fff" opacity="0.9">Sample photo ${i}</text>
    </svg>`;
    await sharp(Buffer.from(svg))
      .webp({ quality: 70 })
      .toFile(path.join(out, `${name}.webp`));
  }
}
console.log("Sample photos written to public/photos/_samples/");
