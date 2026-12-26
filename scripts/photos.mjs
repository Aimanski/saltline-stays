// Turns the originals in photos/<home>/ into web-sized copies in public/photos/ and lists them in lib/photos.json.
// The copies carry no camera data, so a phone photo can't reveal where it was taken.
import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = fileURLToPath(new URL("..", import.meta.url));
const slugs = [...(await readFile(join(root, "lib/properties.ts"), "utf8")).matchAll(/slug: "([a-z0-9-]+)"/g)].map((m) => m[1]);
slugs.unshift("opening"); // the photo at the top of the home page
const byName = new Intl.Collator("en", { numeric: true }).compare;
const credits = JSON.parse(await readFile(join(root, "photos/credits.json"), "utf8").catch(() => "{}"));
const result = {};
const problems = [];

for (const slug of slugs) {
  const from = join(root, "photos", slug);
  const to = join(root, "public/photos", slug);
  await mkdir(from, { recursive: true });
  await rm(to, { recursive: true, force: true });
  const files = (await readdir(from, { withFileTypes: true })).filter((f) => f.isFile() && !f.name.startsWith(".") && !/^(thumbs\.db|desktop\.ini)$/i.test(f.name)).map((f) => f.name).sort(byName);
  for (const file of files) {
    if (!/\.(jpe?g|png|webp|avif)$/i.test(file)) { problems.push(`${slug}/${file}: use JPG, PNG, WebP or AVIF`); continue; }
    try {
      // rotate() applies the camera's orientation before that data is dropped.
      const { data, info } = await sharp(await readFile(join(from, file))).rotate().resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true }).webp({ quality: 82 }).toBuffer({ resolveWithObject: true });
      const name = `${createHash("sha256").update(data).digest("hex").slice(0, 12)}.webp`;
      await mkdir(to, { recursive: true });
      await writeFile(join(to, name), data);
      const words = file.replace(/\.[^.]+$/, "").replace(/^\d+[\s._-]*/, "").replace(/[_-]+/g, " ").trim();
      const caption = /[a-z]{3}/i.test(words) && !/^(img|dsc|dscn|pxl|photo|image|screenshot|whatsapp)\b/i.test(words) ? words[0].toUpperCase() + words.slice(1) : "";
      (result[slug] ??= []).push({ src: `/photos/${slug}/${name}`, width: info.width, height: info.height, caption, ...credits[`${slug}/${file}`] });
    } catch { problems.push(`${slug}/${file}: couldn't read this image`); }
  }
  console.log(`${slug}: ${result[slug]?.length ?? 0} photos`);
}
await writeFile(join(root, "lib/photos.json"), JSON.stringify(result, null, 2) + "\n");
if (problems.length) { console.error(`\nSkipped:\n${problems.join("\n")}`); process.exitCode = 1; }
