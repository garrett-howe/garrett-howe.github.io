import { cpSync, existsSync, readdirSync, rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const siteSrcDir = dirname(fileURLToPath(import.meta.url));
const distDir = resolve(siteSrcDir, "../dist");
const repoRoot = resolve(siteSrcDir, "../..");

const KEEP = new Set([
  ".git",
  ".gitignore",
  "README.md",
  "clairehoweevents",
  "site-src",
  "uploads",
  "urbangate.html",
]);

if (!existsSync(distDir)) {
  throw new Error("Missing site-src/dist. Run the Vite build first.");
}

for (const entry of readdirSync(repoRoot)) {
  if (KEEP.has(entry)) {
    continue;
  }
  rmSync(resolve(repoRoot, entry), { recursive: true, force: true });
}

for (const entry of readdirSync(distDir)) {
  cpSync(resolve(distDir, entry), resolve(repoRoot, entry), { recursive: true });
}

console.log("Published site-src/dist to the repository root.");
