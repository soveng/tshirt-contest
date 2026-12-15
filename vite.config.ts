import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { defineConfig, loadEnv } from "vite";
import type { Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { DEFAULT_SITE_URL, renderPageMeta } from "./scripts/site-meta";
import { CONTESTS, currentContest, getContest, LEGACY_CONTEST_ID } from "./src/contests";

const LEGACY_PAGES = ["judges", "results"];

function contestForPath(path: string) {
  const id = path.split("/")[1].split("?")[0];
  return getContest(LEGACY_PAGES.includes(id) ? LEGACY_CONTEST_ID : id) ?? currentContest();
}

function siteMetaPlugin(siteUrl: string): Plugin {
  const normalized = siteUrl.replace(/\/$/, "");
  let outputDir = "";

  return {
    name: "site-meta",
    configResolved(config) {
      outputDir = resolve(config.root, config.build.outDir);
    },
    transformIndexHtml(html, context) {
      return renderPageMeta(html, contestForPath(context.originalUrl ?? context.path), normalized);
    },
    async writeBundle() {
      const html = await readFile(join(outputDir, "index.html"), "utf8");
      for (const id of [...CONTESTS.map((contest) => contest.id), ...LEGACY_PAGES]) {
        const directory = join(outputDir, id);
        await mkdir(directory, { recursive: true });
        await writeFile(join(directory, "index.html"), renderPageMeta(html, contestForPath(`/${id}`), normalized));
      }
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const siteUrl = env.VITE_SITE_URL || DEFAULT_SITE_URL;

  return {
    plugins: [react(), siteMetaPlugin(siteUrl)],
  };
});
