import { mkdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { deadlineDay } from "../src/components/format";
import { CONTESTS } from "../src/contests";
import { SERIES_NAME } from "../src/contests/shared";
import { DEFAULT_SITE_URL, escapeMarkup } from "./site-meta";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const FONTS = join(ROOT, "scripts/fonts");
const OUTPUT = join(ROOT, "public/og");
const css = await readFile(join(ROOT, "src/index.css"), "utf8");
const COLORS = Object.fromEntries([...css.matchAll(/--color-([\w-]+):\s*(#[\da-f]+);/g)].map((match) => [match[1], match[2]]));
const brandmark = await sharp(join(ROOT, "public/brandmark.svg")).resize(56, 65).tint(COLORS.bone).png().toBuffer();
const background = await sharp(join(ROOT, "scripts/og-shirt.png")).resize(1200, 630).toBuffer();

await mkdir(OUTPUT, { recursive: true });
for (const contest of CONTESTS) {
  const footer = contest.resultsPublished ? "Final results · archived designs" : `Entry deadline · ${deadlineDay(contest.closesAt)}`;
  const labels = [
    { text: "SOVEREIGN\nENGINEERING", font: "DM Mono", size: 17, color: COLORS.bone, top: 50, left: 128 },
    { text: `${contest.edition} / ${SERIES_NAME.toUpperCase()}`, font: "DM Mono", size: 21, color: COLORS.red, top: 148, left: 48 },
    { text: contest.name.replace(" ", "\n"), font: "EB Garamond", size: 126, color: COLORS.bone, top: 198, left: 42, height: 245 },
    { text: footer, font: "DM Mono", size: 20, color: COLORS.bone, top: 485, left: 48 },
    { text: `#${contest.hashtag} · ${new URL(DEFAULT_SITE_URL).hostname}`, font: "DM Mono", size: 18, color: COLORS.dim, top: 560, left: 48 },
  ];
  const textLayers = await Promise.all(labels.map(async ({ text, font, size, color, top, left, height }) => ({
    input: await sharp({ text: {
      text: `<span foreground="${color}">${escapeMarkup(text)}</span>`,
      font: `${font} ${size}`, fontfile: join(FONTS, font === "DM Mono" ? "DMMono-Regular.ttf" : "EBGaramond.ttf"),
      width: 600, height, rgba: true,
    } }).png().toBuffer(), top, left,
  })));
  const decoration = Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="shade">
      <stop offset="0%" stop-color="${COLORS.ink}"/>
      <stop offset="38%" stop-color="${COLORS.ink}" stop-opacity="0.98"/>
      <stop offset="73%" stop-color="${COLORS.ink}" stop-opacity="0"/>
    </linearGradient></defs>
    <rect width="1200" height="630" fill="url(#shade)"/>
  </svg>`);
  const path = join(OUTPUT, `${contest.id}.png`);
  await sharp(background)
    .composite([{ input: decoration }, { input: brandmark, top: 44, left: 48 }, ...textLayers])
    .png().toFile(path);
  console.log(`Wrote ${path}`);
}
