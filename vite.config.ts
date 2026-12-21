import { fileURLToPath } from "node:url";

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
    base: "./",
    root: ".",

    plugins: [react(), tailwindcss()],
    resolve: {
        alias: {
            "fixed-len-array": fileURLToPath(
                new URL("./src/backend/modules/fixed-len-array/src/index.ts", import.meta.url),
            ),
            "wasp-lib": fileURLToPath(
                new URL("./src/backend/modules/wasp-lib/src/index.ts", import.meta.url),
            ),
        },
        // Enable native path resolution from tsconfig.json
        tsconfigPaths: true,
    },
    
    build: {
        target: "esnext",
        outDir: "dist",
        emptyOutDir: true,
        // sourcemap: true, // optional: helps debugging
        minify: "esbuild",
        chunkSizeWarningLimit: 2000,
        rollupOptions: {
            treeshake: true,
            external: [],
            output: {
                // This will name the JS entry file like: index.js or result.js
                entryFileNames: "js/[name].js",
                chunkFileNames: "js/[name].js",
                assetFileNames: "assets/[name].[ext]",
            },
        },
    },
});
