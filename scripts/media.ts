// Stores web-sized copies of a contest's entry images: npm run media -- <contest id>
import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";

import type { MediaEntry, MediaMap } from "../src/core/media";
import { emptySnapshot, mergeSnapshot, unstoredImages } from "../src/core/snapshot";
import { contestFromArgs, readSnapshot, ROOT, writeSnapshot } from "./archive";

// Originals stay outside the repo until they are uploaded to Blossom.
const ORIGINALS_DIR = process.env.MEDIA_ORIGINALS_DIR ?? `${ROOT}../tshirt-contest-archive/originals`;
const MEDIA_DIR = `${ROOT}public/media`;
const FULL = { width: 1600, quality: 80 };
const THUMB = { width: 640, quality: 75 };

async function download(url: string): Promise<Buffer> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

function webp(bytes: Buffer, size: { width: number; quality: number }, path: string) {
  return sharp(bytes)
    .rotate()
    .resize({ width: size.width, withoutEnlargement: true })
    .webp({ quality: size.quality })
    .toFile(path);
}

async function store(url: string): Promise<MediaEntry> {
  const bytes = await download(url);
  const sha256 = createHash("sha256").update(bytes).digest("hex");
  await writeFile(`${ORIGINALS_DIR}/${sha256}`, bytes);
  const full = await webp(bytes, FULL, `${MEDIA_DIR}/${sha256}.webp`);
  await webp(bytes, THUMB, `${MEDIA_DIR}/${sha256}-thumb.webp`);
  return {
    sha256,
    full: `/media/${sha256}.webp`,
    thumb: `/media/${sha256}-thumb.webp`,
    width: full.width,
    height: full.height,
  };
}

const contest = contestFromArgs();
const snapshot = await readSnapshot(contest.id);
await mkdir(ORIGINALS_DIR, { recursive: true });
await mkdir(MEDIA_DIR, { recursive: true });

const media: MediaMap = {};
for (const url of unstoredImages(snapshot)) {
  try {
    media[url] = await store(url);
  } catch (error) {
    console.error(`skipped ${url}: ${error}`);
  }
}

const next = mergeSnapshot(snapshot, { ...emptySnapshot(contest.id), media });
await writeSnapshot(next);
console.log(`${contest.id}: ${Object.keys(media).length} images stored, ${unstoredImages(next).length} without a copy`);
