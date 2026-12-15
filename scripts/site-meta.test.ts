import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";
import { afterAll, beforeAll, expect, test } from "vitest";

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
