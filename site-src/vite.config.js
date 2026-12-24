import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const rootDir = dirname(fileURLToPath(import.meta.url));

const SPA_ROUTES = [
  "lending",
  "investing",
  "running",
  "media",
  "more",
  "goals",
  "saveknoxmuni",
  "familypromise",
];

function rewriteCleanUrls(req, _res, next) {
  const rawUrl = req.url || "/";
  const [pathname, search = ""] = rawUrl.split("?");
  const suffix = search ? `?${search}` : "";
  const trimmed = pathname.replace(/\/+$/, "") || "/";
  const segment = trimmed === "/" ? "" : trimmed.replace(/^\//, "");

  if (SPA_ROUTES.includes(segment)) {
    req.url = `/index.html${suffix}`;
  }

  next();
}

function githubPagesOutput() {
  return {
    name: "github-pages-output",
    configureServer(server) {
      server.middlewares.use(rewriteCleanUrls);
    },
    configurePreviewServer(server) {
      server.middlewares.use(rewriteCleanUrls);
    },
    closeBundle() {
      const distDir = resolve(rootDir, "dist");
      const indexHtml = readFileSync(resolve(distDir, "index.html"));

      for (const route of SPA_ROUTES) {
        const routeDir = resolve(distDir, route);
        mkdirSync(routeDir, { recursive: true });
        writeFileSync(resolve(routeDir, "index.html"), indexHtml);
      }

      const public404 = resolve(rootDir, "public/404.html");
      cpSync(public404, resolve(distDir, "404.html"));
    },
  };
}

export default defineConfig({
  appType: "mpa",
  plugins: [githubPagesOutput()],
  server: {
    host: "0.0.0.0",
    port: 5173,
    strictPort: true,
  },
  preview: {
    host: "0.0.0.0",
    port: 4173,
    strictPort: true,
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(rootDir, "index.html"),
        urbangate: resolve(rootDir, "urbangate/index.html"),
        whatablessing: resolve(rootDir, "whatablessing/index.html"),
        athletes: resolve(rootDir, "whatablessing/athletes/index.html"),
        shop: resolve(rootDir, "shop/index.html"),
      },
    },
  },
});
