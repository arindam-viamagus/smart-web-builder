// Prepares pictures and videos for the site, whatever format they arrive in.
//   npm run media:add -- <file or https link> --name blog/new-home [--credit <page link>] [--lossless] [--no-sound]
//     picture -> public/images/<name>.webp
//     video   -> public/videos/<name>.webm and public/images/<name>-poster.webp
//     --credit records a stock photo's source in docs/photo-credits.md
//     --lossless keeps logos and drawings sharp
//   npm run media:share
//     makes the missing 1200x630 JPG sharing picture for every page's photo
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { parseArgs } from "node:util";
import sharp from "sharp";
import { pageSchema } from "../lib/blocks/schemas.ts";
import { DEFAULT_SHARE_IMAGE, pagePhoto, SHARE_SIZE, shareImagePath } from "../lib/media.ts";

const root = path.resolve(import.meta.dirname, "..");
const VIDEO = /\.(webm|mp4|m4v|mov|avi|mkv|ogv)$/i;
const MAX_BYTES = 300 * 1024 * 1024;

function fail(message: string): never {
  console.error(`✗ ${message}`);
  process.exit(1);
}

const publicFile = (p: string) => path.join(root, "public", p);
const kb = (file: string) => `${Math.round(statSync(file).size / 1024)} KB`;

/** Where a new file goes. Browsers keep old pictures for a month, so names are never reused. */
function target(p: string): string {
  const file = publicFile(p);
  if (existsSync(file)) fail(`public${p} already exists. Choose another --name.`);
  mkdirSync(path.dirname(file), { recursive: true });
  return file;
}

async function download(link: string, dir: string): Promise<string> {
  const res = await fetch(link, { signal: AbortSignal.timeout(300_000) });
  if (!res.ok) fail(`The link answered ${res.status}. Ask for the file itself.`);
  const type = res.headers.get("content-type") ?? "";
  const urlExt = path.extname(new URL(res.url).pathname);
  const isVideo = type.startsWith("video/") || (!type.startsWith("image/") && VIDEO.test(urlExt));
  if (!isVideo && !type.startsWith("image/")) fail(`The link opens a page (${type || "unknown type"}), not a picture or video. Use the direct link to the file.`);
  if (Number(res.headers.get("content-length") ?? 0) > MAX_BYTES) fail("The file is larger than 300 MB.");
  const ext = isVideo ? (VIDEO.test(urlExt) ? urlExt : type.includes("webm") ? ".webm" : ".mp4") : /hei[cf]/.test(type) ? ".heic" : ".img";
  const file = path.join(dir, `download${ext}`);
  writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  return file;
}

async function addPicture(source: string, name: string, dir: string, lossless = false): Promise<string> {
  let input = source;
  if (/\.hei[cf]$/i.test(source)) {
    if (process.platform !== "darwin") fail("iPhone HEIC photos can only be converted on a Mac. Ask for a JPG.");
    input = path.join(dir, "photo.png");
    execFileSync("sips", ["-s", "format", "png", source, "--out", input], { stdio: "ignore" });
  }
  const out = `/images/${name}.webp`;
  const file = target(out);
  // Turned the right way up, at most 2000px wide, and without location or camera details.
  const image = sharp(input, { animated: true }).autoOrient().resize({ width: 2000, withoutEnlargement: true });
  await image.webp(lossless ? { lossless: true } : { quality: 80 }).toFile(file);
  const { width = 0, height = 0, pageHeight } = await sharp(file).metadata();
  console.log(`✓ ${out} (${width}x${pageHeight ?? height}, ${kb(file)})`);
  if (width < SHARE_SIZE.width) console.warn(`! Only ${width}px wide. A cover picture should be at least ${SHARE_SIZE.width}px.`);
  return out;
}

async function addVideo(source: string, name: string, sound: boolean, dir: string) {
  const ffmpeg = (...args: string[]) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args], { stdio: ["ignore", "inherit", "inherit"] });
  try {
    execFileSync("ffmpeg", ["-version"], { stdio: "ignore" });
  } catch {
    fail("Converting video needs ffmpeg, which isn't on this computer (on a Mac: brew install ffmpeg).");
  }
  const out = `/videos/${name}.webm`;
  const file = target(out);
  const poster = path.join(dir, "poster.png");
  ffmpeg("-i", source, "-vf", "thumbnail", "-frames:v", "1", poster);
  if (/\.webm$/i.test(source) && sound) copyFileSync(source, file);
  else {
    ffmpeg("-i", source, "-map_metadata", "-1", "-vf", "scale=trunc(min(1280\\,iw)/2)*2:-2", "-c:v", "libvpx-vp9", "-crf", "34", "-b:v", "0", "-row-mt", "1", "-pix_fmt", "yuv420p", ...(sound ? ["-c:a", "libopus", "-b:a", "96k"] : ["-an"]), file);
  }
  console.log(`✓ ${out} (${kb(file)})`);
  if (statSync(file).size > 25 * 1024 * 1024) console.warn("! Larger than 25 MB, which is slow on phones. Use a shorter clip.");
  await addPicture(poster, `${name}-poster`, dir);
}

function addCredit(file: string, source: string) {
  const doc = path.join(root, "docs/photo-credits.md");
  const lines = readFileSync(doc, "utf8").split("\n");
  const last = lines.findLastIndex((l) => l.startsWith("|"));
  lines.splice(last + 1, 0, `| \`${file.replace(/^\/images\//, "")}\` | ${source} |`);
  writeFileSync(doc, lines.join("\n"));
}

function pageFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    return e.isDirectory() ? pageFiles(full) : e.name.endsWith(".json") ? [full] : [];
  });
}

async function makeShareImages() {
  let made = 0;
  for (const page of pageFiles(path.join(root, "content/pages"))) {
    const parsed = pageSchema.safeParse(JSON.parse(readFileSync(page, "utf8")));
    if (!parsed.success) fail(`${path.relative(root, page)} breaks the block rules. Run npm run check:blocks.`);
    const photo = pagePhoto(parsed.data);
    if (!photo) continue;
    const out = shareImagePath(photo.src);
    if (existsSync(publicFile(out))) continue;
    if (!existsSync(publicFile(photo.src))) fail(`${path.relative(root, page)} uses ${photo.src}, which doesn't exist.`);
    await sharp(publicFile(photo.src)).resize({ ...SHARE_SIZE, fit: "cover", position: "attention" }).flatten({ background: "white" }).jpeg({ quality: 82, mozjpeg: true }).toFile(target(out));
    console.log(`✓ ${out} (${kb(publicFile(out))})`);
    made++;
  }
  console.log(made ? `${made} sharing pictures made` : `Every page has its sharing picture (or uses ${DEFAULT_SHARE_IMAGE})`);
}

const [command, ...rest] = process.argv.slice(2);
if (command === "share") {
  await makeShareImages();
} else if (command === "add") {
  const { values, positionals } = parseArgs({
    args: rest,
    allowPositionals: true,
    options: { name: { type: "string" }, credit: { type: "string" }, lossless: { type: "boolean", default: false }, "no-sound": { type: "boolean", default: false } },
  });
  const [source] = positionals;
  const { name, credit } = values;
  if (!source || !name) fail("Usage: npm run media:add -- <file or https link> --name blog/new-home");
  if (!/^[a-z0-9-]+(\/[a-z0-9-]+)*$/.test(name)) fail("--name uses small letters, numbers and dashes, e.g. blog/new-home");
  if (credit && !/^https:\/\/[^\s|]+$/.test(credit)) fail("--credit is the https link of the photo's page");
  const dir = mkdtempSync(path.join(tmpdir(), "media-"));
  try {
    if (/^http:/i.test(source)) fail("Use an https link.");
    const file = /^https:/i.test(source) ? await download(source, dir) : path.resolve(source);
    if (!existsSync(file)) fail(`${source} doesn't exist.`);
    if (VIDEO.test(file)) await addVideo(file, name, !values["no-sound"], dir);
    else {
      const out = await addPicture(file, name, dir, values.lossless);
      if (credit) addCredit(out, credit);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
} else fail("Use npm run media:add or npm run media:share");
