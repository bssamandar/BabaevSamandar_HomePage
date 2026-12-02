// Converts photos to WebP, resizes them and removes camera/GPS metadata (EXIF).
// Usage: npm run optimize-photos -- <input-folder> <year> <event-slug>
// Example: npm run optimize-photos -- ~/Pictures/seminar 2026 research-seminar
// Output: public/photos/<year>/<event-slug>/photo-01.webp, ... (first image also saved as cover.webp)
// It also prints a ready-to-paste "images" list for the event JSON file.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const [input, year, slug] = process.argv.slice(2);
if (!input || !year || !slug) {
  console.error("Usage: npm run optimize-photos -- <input-folder> <year> <event-slug>");
  process.exit(1);
}
const out = path.join("public/photos", year, slug);
fs.mkdirSync(out, { recursive: true });
const files = fs
  .readdirSync(input)
  .filter((f) => /\.(jpe?g|png|webp|avif|tiff?|heic)$/i.test(f))
  .sort();
const images = [];
for (const [i, f] of files.entries()) {
  const name = `photo-${String(i + 1).padStart(2, "0")}.webp`;
  // sharp drops all metadata unless .withMetadata() is called; .rotate() applies EXIF orientation first.
  const info = await sharp(path.join(input, f))
    .rotate()
    .resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile(path.join(out, name));
  if (i === 0)
    await sharp(path.join(input, f))
      .rotate()
      .resize({ width: 1200, height: 800, fit: "cover" })
      .webp({ quality: 80 })
      .toFile(path.join(out, "cover.webp"));
  images.push({
    src: `/photos/${year}/${slug}/${name}`,
    alt: { en: "", uz: "", ru: "" },
    caption: { en: "", uz: "", ru: "" },
    width: info.width,
    height: info.height,
  });
  console.log(`✓ ${f} -> ${name} (${info.width}×${info.height})`);
}
console.log(
  `\nCover: /photos/${year}/${slug}/cover.webp\n"images": ${JSON.stringify(images, null, 2)}`,
);
