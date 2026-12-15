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
const brandmark = await sharp(join(ROOT, "public/brandmark.svg")).resize(64, 74).tint(COLORS.bone).png().toBuffer();

await mkdir(OUTPUT, { recursive: true });
for (const contest of CONTESTS) {
  const footer = contest.resultsPublished ? "Final results · archived designs" : `Entry deadline · ${deadlineDay(contest.closesAt)}`;
  const labels = [
    { text: "SOVEREIGN\nENGINEERING", font: "DM Mono", size: 18, color: COLORS.bone, top: 61, left: 152 },
    { text: `${contest.edition} / ${SERIES_NAME.toUpperCase()}`, font: "DM Mono", size: 23, color: COLORS.red, top: 202, left: 64 },
    { text: contest.name, font: "EB Garamond", size: 94, color: COLORS.bone, top: 260, left: 59 },
    { text: `#${contest.hashtag} · ${footer}`, font: "DM Mono", size: 22, color: COLORS.dim, top: 401, left: 64 },
    { text: new URL(DEFAULT_SITE_URL).hostname, font: "DM Mono", size: 20, color: COLORS.dim, top: 549, left: 64 },
  ];
  const textLayers = await Promise.all(labels.map(async ({ text, font, size, color, top, left }) => ({
    input: await sharp({ text: {
      text: `<span foreground="${color}">${escapeMarkup(text)}</span>`,
      font: `${font} ${size}`, fontfile: join(FONTS, font === "DM Mono" ? "DMMono-Regular.ttf" : "EBGaramond.ttf"),
      width: 1072, rgba: true,
    } }).png().toBuffer(), top, left,
  })));
  const decoration = Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
    <rect width="1200" height="8" fill="${COLORS.red}"/>
    <path d="M64 502H1136" stroke="${COLORS.line}"/>
  </svg>`);
  const path = join(OUTPUT, `${contest.id}.png`);
  await sharp({ create: { width: 1200, height: 630, channels: 3, background: COLORS.ink } })
    .composite([{ input: decoration }, { input: brandmark, top: 56, left: 64 }, ...textLayers])
    .png().toFile(path);
  console.log(`Wrote ${path}`);
}
