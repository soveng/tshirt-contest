import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";
import { afterAll, beforeAll, expect, test } from "vitest";
import { extractImages } from "../src/core/media";
import type { Snapshot } from "../src/core/snapshot";

const output = mkdtempSync(join(tmpdir(), "contest-meta-"));
const siteUrl = "https://tshirt.soveng.com";

beforeAll(() => {
  const env = { ...process.env };
  delete env.VITE_SITE_URL;
  env.NODE_ENV = "production";
  execFileSync(process.execPath, ["node_modules/vite/bin/vite.js", "build", "--outDir", output, "--emptyOutDir"], { env });
}, 30_000);

afterAll(() => rmSync(output, { recursive: true, force: true }));

test("sharing the root shows the current contest on the public domain", () => {
  const html = readFileSync(join(output, "index.html"), "utf8");
  expect(html).toContain("Dress the Mesh");
  expect(html).toContain("SEC-09");
  expect(html).not.toContain("SEC-08");
  expect(html).toContain(`content="${siteUrl}/og/sec-09.png"`);
  expect(html).toContain(`rel="canonical" href="${siteUrl}/sec-09"`);
  expect(html).toContain("Jan 7, 2027");
});

test.each(["sec-08", "sec-09"])("sharing %s gets its own static HTML and preview image", async (id) => {
  const html = readFileSync(join(output, id, "index.html"), "utf8");
  expect(html).toContain(id.toUpperCase());
  expect(html).toContain(`content="${siteUrl}/og/${id}.png"`);
  expect(html).toContain(`rel="canonical" href="${siteUrl}/${id}"`);
  expect(html).toMatch(/src="\/assets\/[^"]+\.js"/);
  const image = await sharp(join(output, "og", `${id}.png`)).metadata();
  expect([image.width, image.height]).toEqual([1200, 630]);
});

test.each(["judges", "results"])("legacy /%s keeps its archived contest preview", (page) => {
  const html = readFileSync(join(output, page, "index.html"), "utf8");
  expect(html).toContain('property="og:title" content="SEC-08 · T-shirt design contest"');
  expect(html).toContain('property="og:image" content="https://tshirt.soveng.com/og/sec-08.png"');
  expect(html).toContain("final judge ratings and results");
});

test.each(["sec-08", "sec-09"])("%s uses its own contest artwork", async (id) => {
  const crop = { left: 0, top: 0, width: 600, height: 630 };
  const fit = id === "sec-08" ? { fit: "contain" as const, position: "left", background: "#080808" } : {};
  const extension = id === "sec-08" ? "webp" : "png";
  const expected = await sharp(`scripts/og-artwork/${id}.${extension}`).resize(1200, 630, fit).extract(crop).removeAlpha().raw().toBuffer();
  const actual = await sharp(join(output, "og", `${id}.png`)).extract(crop).removeAlpha().raw().toBuffer();
  expect(actual.equals(expected)).toBe(true);
});

test("SEC-08 shows podium winners in rank order with the first winner's back image", async () => {
  const snapshot: Snapshot = JSON.parse(readFileSync("public/data/sec-08.json", "utf8"));
  const winners = [
    "50cb2eed59b6fecf0c315cdff4ce62503b4ece87a8e7da6e49b088ebfcd18b33",
    "21968e1ad6b923244053da5411309a5344d4688b7f4025e38f2db691c86f73ef",
    "36b6bec55616e503c5d87c93ee24e07437e6c5cdb564d6e092312728ffa2d127",
  ];
  for (const [index, id] of winners.entries()) {
    const entry = snapshot.entries.find((event) => event.id === id)!;
    const image = index === 0
      ? "/media/4a788c98b31eece0028ce95cea7dc2a3c387e88636c3e3cdf0e8d82f9cb109da-thumb.webp"
      : snapshot.media[extractImages(entry)[0]].thumb;
    const expected = await sharp(join("public", image)).resize(144, 150, { fit: "contain", background: "#111" })
      .removeAlpha().raw().toBuffer();
    const actual = await sharp(join(output, "og/sec-08.png"))
      .extract({ left: 680 + index * 166, top: 414, width: 144, height: 150 }).removeAlpha().raw().toBuffer();
    expect(actual.equals(expected)).toBe(true);
  }
});
