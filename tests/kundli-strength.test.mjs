import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { mock, test } from "node:test";
import { DateTime } from "luxon";
import { createServer } from "vite";

const vite = await createServer({
    cacheDir: "node_modules/.vite-strength-test",
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
});
const { default: SwissEPH } = await vite.ssrLoadModule(
    "/src/backend/modules/sweph-wasm/src/index.ts"
);
const { Kundli } = await vite.ssrLoadModule("/src/backend/services/Kundli.ts");
const { getKundliStrength, aspectStrength } = await vite.ssrLoadModule(
    "/src/backend/services/KundliStrength.ts"
);

globalThis.swe = await SwissEPH.init(
    resolve("src/backend/modules/sweph-wasm/src/wasm/swisseph.wasm")
);
await vite.close();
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

// Use the J2000 epoch at the equator, with the actual Swiss Ephemeris module.
const chart = (date = DateTime.utc(2000, 1, 1, 12)) => Kundli(date, 0, 0);
const sum = obj => Object.values(obj).reduce((a, b) => a + b, 0);
const close = (actual, expected) =>
    assert.ok(
        Math.abs(actual - expected) < 1e-8,
        `${actual} differs from ${expected}`
    );

test("directional aspect strengths wrap through Aries and include special aspects", () => {
    assert.equal(aspectStrength("Sun", -180), 60);
    assert.equal(aspectStrength("Moon", 360 + 75), 30);
    assert.equal(aspectStrength("Venus", 330), 0);
    for (const [planet, arcs] of [
        ["Mars", [90, 210]],
        ["Jupiter", [120, 240]],
        ["Saturn", [60, 270]],
    ]) {
        for (const arc of arcs) assert.equal(aspectStrength(planet, arc), 60);
    }
    assert.equal(aspectStrength("Jupiter", 255), 45);
});

test("all six strengths and both sub-totals reconcile before rounding", () => {
    const { grahas } = getKundliStrength(chart());
    assert.deepEqual(
        grahas.map(g => g.required),
        [390, 360, 300, 420, 390, 330, 300]
    );
    assert.deepEqual(
        grahas.map(g => g.total.toFixed(2)),
        ["560.02", "354.75", "370.21", "517.06", "503.47", "367.77", "212.13"]
    );
    for (const g of grahas) {
        close(g.sthana, sum(g.position));
        close(g.kala, sum(g.temporal));
        close(
            g.total,
            g.sthana + g.dig + g.kala + g.cheshta + g.naisargika + g.drik
        );
        close(g.rupas * 60, g.total);
        close(g.ishta, (g.position.uchcha + g.cheshta) / 2);
        close(g.ishta + g.kashta, 60);
        assert.ok(g.ishta >= 0 && g.ishta <= 60);
        assert.equal(
            g.rank,
            1 +
                grahas.filter(
                    other => other.total / other.required > g.total / g.required
                ).length
        );
    }
    close(grahas[0].cheshta, grahas[0].temporal.ayana);
    close(grahas[1].cheshta, 60 - grahas[0].temporal.paksha);
});

test("the Vedic weekday, tribhaga and first hora turn over at sunrise", () => {
    const before = getKundliStrength(chart(DateTime.utc(2000, 1, 1, 5, 48)));
    const after = getKundliStrength(chart(DateTime.utc(2000, 1, 1, 6, 6)));
    assert.equal(before.period, "Twilight");
    assert.equal(before.lords.dina, "Venus");
    assert.equal(before.lords.tribhaga, "Mars");
    assert.equal(after.period, "Day");
    assert.equal(after.lords.dina, "Saturn");
    assert.equal(after.lords.hora, "Saturn");
    assert.equal(after.lords.tribhaga, "Mercury");
    assert.equal(before.houses.find(h => h.timing === 15).sign, "Pisces");
});

test("both house methods reconcile with the same graha strengths", () => {
    const report = getKundliStrength(chart(DateTime.utc(2000, 1, 1, 2)));
    assert.equal(report.period, "Night");
    for (const houses of [report.houses, report.classicalHouses]) {
        assert.equal(houses.length, 12);
        for (const h of houses) {
            close(h.lordBala, report.grahas.find(g => g.name === h.lord).total);
            close(
                h.total,
                h.lordBala + h.dig + h.drik + h.occupancy + h.timing
            );
            assert.equal(h.required, 420);
            assert.equal(
                h.rank,
                1 + houses.filter(other => other.total > h.total).length
            );
        }
    }
    for (const [i, h] of report.houses.entries()) {
        close(h.total - report.classicalHouses[i].total, h.extra);
    }
});

test("the Jupiter and Saturn conjunction transfers equal and opposite Yuddha Bala", () => {
    const { wars, grahas } = getKundliStrength(
        chart(DateTime.utc(2020, 12, 21, 12))
    );
    assert.equal(wars.length, 1);
    assert.equal(wars[0].winner, "Saturn");
    assert.equal(wars[0].loser, "Jupiter");
    assert.ok(wars[0].points > 0);
    close(
        grahas.find(g => g.name === "Saturn").temporal.yuddha,
        wars[0].points
    );
    close(
        grahas.find(g => g.name === "Jupiter").temporal.yuddha,
        -wars[0].points
    );
    close(
        grahas.reduce((sum, g) => sum + g.temporal.yuddha, 0),
        0
    );
});
