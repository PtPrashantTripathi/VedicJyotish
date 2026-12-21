import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { mock } from "node:test";
import { createServer } from "vite";

export async function loadEphemeris(suite) {
    const vite = await createServer({
        cacheDir: `node_modules/.vite-${suite}-test`,
        server: { middlewareMode: true, hmr: false, ws: false, watch: null },
        optimizeDeps: { noDiscovery: true },
    });
    const { default: SwissEPH } = await vite.ssrLoadModule(
        "/src/backend/modules/sweph-wasm/src/index.ts"
    );

    globalThis.swe = await SwissEPH.init(
        resolve("src/backend/modules/sweph-wasm/src/wasm/swisseph.wasm")
    );

    const localFiles = mock.method(
        globalThis,
        "fetch",
        async path => new Response(await readFile(path))
    );
    try {
        await swe.swe_set_ephe_path("public/assets/ephe", [
            "sepl_18.se1",
            "semo_18.se1",
        ]);
    } finally {
        localFiles.mock.restore();
    }

    return {
        loadService: name =>
            vite.ssrLoadModule("/src/backend/services/" + name + ".ts"),
        close: () => vite.close(),
    };
}
