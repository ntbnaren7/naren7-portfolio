import { fileURLToPath, URL } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import { pageEntries, pageHead } from "./page-head";

const root = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  plugins: [tailwindcss(), pageHead()],
  build: {
    rollupOptions: {
      // Every HTML shell, found on disk: a new blog post's
      // blogs/<slug>/index.html is built without listing it here.
      input: pageEntries(root).map((page) => root + page),
    },
  },
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
});
