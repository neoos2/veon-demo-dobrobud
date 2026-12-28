// Prepares client photos for the homepage: crop, resize, WebP.
// Usage: node scripts/images.mjs <folder with downloaded originals>
// Originals: client photos listed in design/concept.md, section 8 «Фото».
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";

const src = process.argv[2];
if (!src) throw new Error("Pass the folder with original photos");
const out = new URL("../public/img/", import.meta.url).pathname;
await mkdir(out, { recursive: true });

/** name, source file, crop box (left, top, width, height) or null, output widths */
const jobs = [
  // hero, wide frame
  ["hero", "15650.jpg", { left: 0, top: 0, width: 2453, height: 1338 }, [768, 1280, 1920]],
  // hero, phone: vertical frame on the facade with the logo
  ["hero-m", "15650.jpg", { left: 1000, top: 40, width: 960, height: 1280 }, [480, 720, 960]],
  // projects
  ["obolonia", "bilogirska-18a1-cherga.JPG", { left: 0, top: 220, width: 1467, height: 1834 }, [560, 840, 1200]],
  ["klenovyi", "dscf6800.JPG", { left: 0, top: 120, width: 2600, height: 1733 }, [480, 720, 1080]],
  ["mykulynetska", "reklama-12.jpg", { left: 97, top: 0, width: 1076, height: 717 }, [480, 720, 1076]],
  // method
  ["frame", "img_3427.jpg", null, [600, 1000, 1600]],
  // directions: concrete plant
  ["concrete", "image004.jpg", null, [420, 647]],
  // about, strip of built houses (4:3)
  ["built-1", "chernivecka-51-zdanij-2010-0841.JPG", null, [470, 940]],
  ["built-2", "img_3452.JPG", null, [470, 940]],
  ["built-3", "76.JPG", { left: 302, top: 236, width: 1996, height: 1497 }, [470, 940]],
  ["built-4", "barvinskih-6.JPG", { left: 52, top: 0, width: 836, height: 627 }, [470, 836]],
];

for (const [name, file, box, widths] of jobs) {
  for (const w of widths) {
    let img = sharp(join(src, file)).rotate();
    if (box) img = img.extract(box);
    const info = await img
      .resize({ width: w, withoutEnlargement: true })
      .webp({ quality: 76 })
      .toFile(join(out, `${name}-${w}.webp`));
    console.log(`${name}-${w}.webp ${info.width}x${info.height} ${Math.round(info.size / 1024)} KB`);
  }
}

// logos at natural size (light background / dark background)
for (const [name, file] of [["logo", "logo-load.png"], ["logo-dark", "logo.png"]]) {
  const info = await sharp(join(src, file)).webp({ quality: 90 }).toFile(join(out, `${name}.webp`));
  await sharp(join(src, file)).png().toFile(join(out, `${name}.png`));
  console.log(`${name}.webp ${info.width}x${info.height} ${Math.round(info.size / 1024)} KB`);
}

// favicon: the tree-and-house mark from the logo
await sharp(join(src, "logo-load.png"))
  .extract({ left: 135, top: 0, width: 84, height: 84 })
  .resize(64, 64)
  .png()
  .toFile(join(out, "favicon.png"));
console.log("favicon.png");
