import { mkdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { CONTESTS } from "../src/contests";
import { SERIES_NAME } from "../src/contests/shared";
import { listSubmissions } from "../src/core/entries";
import { extractImages } from "../src/core/media";
import { rankSubmissions, scoreSubmissions } from "../src/core/ratings";
import { validEvents, type Snapshot } from "../src/core/snapshot";
import { ROOT } from "./archive";
import { DEFAULT_SITE_URL, escapeMarkup } from "./site-meta";

const FONTS = join(ROOT, "scripts/fonts");
const OUTPUT = join(ROOT, "public/og");
const css = await readFile(join(ROOT, "src/index.css"), "utf8");
const COLORS = Object.fromEntries([...css.matchAll(/--color-([\w-]+):\s*(#[\da-f]+);/g)].map((match) => [match[1], match[2]]));
const brandmark = await sharp(join(ROOT, "public/brandmark.svg")).resize(44, 51).tint(COLORS.bone).png().toBuffer();

await mkdir(OUTPUT, { recursive: true });
for (const contest of CONTESTS) {
  const artwork = sharp(join(ROOT, contest.previewArtwork));
  const { width, height } = await artwork.metadata();
  const fit = width < height ? { fit: "contain" as const, position: "left", background: COLORS.ink } : {};
  const background = await artwork.resize(1200, 630, fit).png().toBuffer();
  const snapshot: Snapshot = JSON.parse(await readFile(join(ROOT, "public/data", `${contest.id}.json`), "utf8"));
  const entries = validEvents(snapshot.entries);
  const featured = contest.resultsPublished
    ? rankSubmissions(listSubmissions(entries, snapshot.deletions, contest), scoreSubmissions(validEvents(snapshot.ratings), contest))
      .map(({ submission }) => submission.event)
    : entries;
  const previews = await Promise.all(featured.slice(0, 3).map(async (event, index) => ({
    input: await sharp(join(ROOT, "public", snapshot.media[contest.previewImages?.[event.id] ?? extractImages(event)[0]].thumb))
      .resize(144, 150, { fit: "contain", background: COLORS.panel }).png().toBuffer(),
    top: 414, left: 680 + index * 166,
  })));
  const labels = [
    { text: "SOVEREIGN\nENGINEERING", font: "DM Mono", size: 16, color: COLORS.bone, top: 46, left: 744 },
    { text: `${contest.edition} / ${SERIES_NAME.toUpperCase()}`, font: "DM Mono", size: 18, color: COLORS.red, top: 130, left: 680 },
    { text: contest.name.replace(" ", "\n"), font: "EB Garamond", size: 100, color: COLORS.bone, top: 183, left: 674, height: 165 },
    { text: contest.resultsPublished ? "WINNERS" : "ENTRY GALLERY", font: "DM Mono", size: 23, color: COLORS.red, top: 371, left: 680 },
    { text: `#${contest.hashtag} · ${new URL(DEFAULT_SITE_URL).hostname}`, font: "DM Mono", size: 16, color: COLORS.dim, top: 588, left: 680 },
  ];
  const textLayers = await Promise.all(labels.map(async ({ text, font, size, color, top, left, height }) => ({
    input: await sharp({ text: {
      text: `<span foreground="${color}">${escapeMarkup(text)}</span>`,
      font: `${font} ${size}`, fontfile: join(FONTS, font === "DM Mono" ? "DMMono-Regular.ttf" : "EBGaramond.ttf"),
      width: 480, height, rgba: true,
    } }).png().toBuffer(), top, left,
  })));
  const path = join(OUTPUT, `${contest.id}.png`);
  await sharp(background)
    .composite([{ input: brandmark, top: 40, left: 680 }, ...textLayers, ...previews])
    .png().toFile(path);
  console.log(`Wrote ${path}`);
}
