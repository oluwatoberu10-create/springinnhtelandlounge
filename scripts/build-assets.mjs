// Builds the site's media from the hotel's own Instagram posts and reels (in _ig-raw/).
// Reel stills are cropped from the top 800px of each 720x1280 frame, above the burned-in captions.
// Run: node scripts/build-assets.mjs
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, existsSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const RAW = "_ig-raw";
const OUT = "public/assets/hotel";
const TMP = ".asset-tmp";
const reel = {
  stay: `${RAW}/DR3wqDfDKtE_vid0.mp4`, // "Do you need a weekend to just breathe?"
  tour: `${RAW}/DSKCobYDAlV_vid0.mp4`, // hotel walkthrough
  solo: `${RAW}/DScNPH3DGXw_vid0.mp4`, // solo date
  xmas: `${RAW}/DSt8bYDglem_vid0.mp4`, // Christmas stay
};
const ff = (args) => execFileSync("ffmpeg", ["-v", "error", "-y", ...args], { stdio: "inherit" });

// [folder, name, reel, second]
const stills = [
  ["rooms", "black-gold-red", reel.stay, 5.5],
  ["rooms", "black-gold-red-front", reel.tour, 12.5],
  ["rooms", "black-gold-wardrobe", reel.solo, 9.5],
  ["rooms", "black-gold-angle", reel.xmas, 34.5],
  ["rooms", "black-gold-side", reel.xmas, 36.5],
  ["rooms", "gold-throw", reel.xmas, 29.5],
  ["rooms", "gold-throw-detail", reel.tour, 10.5],
  ["rooms", "walnut-suite", reel.tour, 36.5],
  ["rooms", "walnut-headboard", reel.solo, 15.5],
  ["rooms", "walnut-detail", reel.xmas, 2.5],
  ["rooms", "desk-mirror", reel.xmas, 15.5],
  ["rooms", "dresser", reel.solo, 14.5],
  ["rooms", "room-tv", reel.xmas, 22.5],
  ["rooms", "bathroom", reel.tour, 31.5],
  ["rooms", "bathroom-shower", reel.xmas, 20.5],
  ["rooms", "room-203", reel.solo, 7.5],
  ["rooms", "tea-tray", reel.stay, 19.5],
  ["facilities", "garden-lounge", reel.tour, 18.5],
  ["facilities", "garden-lounge-wide", reel.solo, 24.5],
  ["facilities", "pool-table", reel.xmas, 24.5],
  ["facilities", "vip-lounge", reel.tour, 15.5],
  ["facilities", "vip-lounge-wide", reel.stay, 13.5],
  ["facilities", "vip-lounge-seats", reel.tour, 29.5],
  ["facilities", "plated-meal", reel.solo, 19.5],
  ["facilities", "plated-meal-served", reel.tour, 23.5],
  ["facilities", "mocktail", reel.xmas, 13.5],
  ["facilities", "dining-room", reel.stay, 14.5],
  ["facilities", "dining-served", reel.tour, 21.5],
  ["facilities", "reception", reel.tour, 26.5],
  ["facilities", "reception-desk", reel.xmas, 7.5],
  ["gallery", "corridor", reel.tour, 1.5],
  ["gallery", "corridor-warm", reel.xmas, 10.5],
  ["gallery", "staircase", reel.solo, 4.5],
  ["gallery", "chandelier", reel.stay, 36.5],
  ["gallery", "crest-wall", reel.tour, 24.5],
  ["gallery", "lounge-art", reel.tour, 33.5],
  ["gallery", "entrance", reel.tour, 38.5],
  ["gallery", "exterior-sky", reel.xmas, 26.5],
  ["gallery", "exterior-up", reel.xmas, 39.5],
  ["gallery", "lobby-gold-chairs", reel.tour, 35.5],
];

// [folder, name, source, crop?{left,top,width,height}]
const photos = [
  ["facilities", "dining-hall", `${RAW}/DR_u0pUjL4I_img0.webp`],
  ["facilities", "dining-hall-2", `${RAW}/DR_u0pUjL4I_img1.webp`],
  ["gallery", "lobby-lounge", `${RAW}/DSjr0mjgkOi_img0.webp`],
  ["gallery", "lobby-gold", `${RAW}/DSjr0mjgkOi_img1.webp`],
  ["hero", "exterior", `${RAW}/DSSEAIYjPLF_img0.webp`],
];

// Hero film: calm, caption-free moments. [reel, start, duration]
const film = [
  [reel.tour, 1.0, 2.6], // corridor
  [reel.stay, 4.6, 2.6], // room
  [reel.tour, 17.6, 2.6], // garden lounge
  [reel.solo, 14.8, 2.4], // walnut headboard
  [reel.tour, 14.6, 2.6], // VIP lounge
  [reel.stay, 35.6, 2.4], // chandelier
  [reel.xmas, 25.8, 2.8], // exterior
];

for (const d of ["rooms", "facilities", "gallery", "hero", "videos", "logo"]) mkdirSync(path.join(OUT, d), { recursive: true });
rmSync(TMP, { recursive: true, force: true });
mkdirSync(TMP);

for (const [folder, name, src, t] of stills) {
  const png = path.join(TMP, `${name}.png`);
  ff(["-ss", String(t), "-i", src, "-frames:v", "1", "-vf", "crop=640:800:40:0", png]);
  await sharp(png).webp({ quality: 82 }).toFile(path.join(OUT, folder, `${name}.webp`));
}

for (const [folder, name, src] of photos) {
  await sharp(src).webp({ quality: 84 }).toFile(path.join(OUT, folder, `${name}.webp`));
}

// Logo: the profile crest (150px source, only ever shown small).
await sharp(`${RAW}/profile.jpg`).resize(300, 300, { kernel: "lanczos3" }).webp({ quality: 90 }).toFile(path.join(OUT, "logo", "crest.webp"));
await sharp(`${RAW}/profile.jpg`).resize(32, 32).png().toFile("public/favicon.png");
await sharp(`${RAW}/profile.jpg`).resize(180, 180).png().toFile("public/apple-touch-icon.png");

// Hero film, 640x800, silent, web-optimised.
const parts = [];
film.forEach(([src, s, d], i) => {
  const p = path.join(TMP, `part${i}.mp4`);
  ff(["-ss", String(s), "-t", String(d), "-i", src, "-an", "-vf", "crop=640:800:40:0,fps=30,format=yuv420p", "-c:v", "libx264", "-crf", "20", "-preset", "medium", p]);
  parts.push(p);
});
const inputs = parts.flatMap((p) => ["-i", p]);
let chain = "";
let last = "[0:v]";
let offset = 0;
for (let i = 1; i < parts.length; i++) {
  offset += film[i - 1][2] - 0.6;
  const outLabel = i === parts.length - 1 ? "[v]" : `[x${i}]`;
  chain += `${last}[${i}:v]xfade=transition=fade:duration=0.6:offset=${offset.toFixed(2)}${outLabel};`;
  last = outLabel;
}
ff([...inputs, "-filter_complex", chain.slice(0, -1), "-map", "[v]", "-c:v", "libx264", "-crf", "27", "-preset", "slow", "-profile:v", "high", "-pix_fmt", "yuv420p", "-movflags", "+faststart", path.join(OUT, "videos", "hero-film.mp4")]);
ff(["-ss", "0.5", "-i", path.join(OUT, "videos", "hero-film.mp4"), "-frames:v", "1", path.join(TMP, "poster.png")]);
await sharp(path.join(TMP, "poster.png")).webp({ quality: 80 }).toFile(path.join(OUT, "videos", "hero-film-poster.webp"));

// Full reels for the gallery's video previews: re-encoded smaller, captions kept (they are the hotel's own).
const posterAt = { stay: 5.5, tour: 16.5, solo: 24.5, xmas: 3.5 };
for (const [key, src] of Object.entries(reel)) {
  ff(["-i", src, "-an", "-vf", "scale=540:-2", "-c:v", "libx264", "-crf", "28", "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", path.join(OUT, "videos", `reel-${key}.mp4`)]);
  ff(["-ss", String(posterAt[key]), "-i", src, "-frames:v", "1", "-vf", "scale=540:-2", path.join(TMP, `reel-${key}.png`)]);
  await sharp(path.join(TMP, `reel-${key}.png`)).webp({ quality: 78 }).toFile(path.join(OUT, "videos", `reel-${key}-poster.webp`));
}

// Social share image from the exterior photograph.
await sharp(`${RAW}/DSSEAIYjPLF_img0.webp`).resize(1200, 630, { fit: "cover", position: "centre" }).jpeg({ quality: 82 }).toFile("public/og-image.jpg");

rmSync(TMP, { recursive: true, force: true });
if (!existsSync(path.join(OUT, "videos", "hero-film.mp4"))) throw new Error("hero film missing");
console.log("assets built");
