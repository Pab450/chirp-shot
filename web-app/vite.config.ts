/// <reference types="vitest/config" />
import react from "@vitejs/plugin-react";
import { defineConfig, searchForWorkspaceRoot } from "vite";

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  // `--mode demo` builds the static demo served by GitHub Pages under /chirp-shot/.
  base: mode === "demo" ? "/chirp-shot/" : "/",
  build: { outDir: mode === "demo" ? "dist-demo" : "dist" },
  plugins: [react()],
  server: {
    // The docs pages are bundled from ../docs, outside this folder.
    fs: { allow: [searchForWorkspaceRoot(process.cwd()), "../docs"] },
  },
  test: {
    include: ["test/**/*.test.{ts,tsx}"],
    environment: "node",
    restoreMocks: true,
  },
}));
