// Vite builds the browser app into dist/, which wrangler.jsonc serves as static assets.
// Tailwind runs as a PostCSS plugin. The "@" alias maps to the repo root so
// components can import "@/services/documents" etc. (mirrored in tsconfig paths).
import {defineConfig} from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/postcss";
import {fileURLToPath} from "node:url";
export default defineConfig({plugins:[react()],css:{postcss:{plugins:[tailwind()]}},resolve:{alias:{"@":fileURLToPath(new URL(".",import.meta.url))}}});
