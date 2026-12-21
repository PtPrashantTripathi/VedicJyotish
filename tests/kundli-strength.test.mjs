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

const loadService = name =>
    vite.ssrLoadModule("/src/backend/services/" + name + ".ts");
const { getKarana } = await loadService("constants/Karana");
const { getTithi } = await loadService("constants/Tithi");
const details = await loadService("KundliDetails");
const { buildKundliExport, kundliFilename } = await loadService("KundliExport");
const { loadPhalDb } = await loadService("phalLoader");
const { vargaChart } = await loadService("KundliPlacements");
const { getKundliVarga, kundliVargas } = await loadService("KundliVargas");
const { amshaDeity } = await loadService("KundliAmsha");
const { getKundliAshtakavarga } = await loadService("KundliAshtakavarga");
const { calcVimsottariDasa } = await loadService("calcVimsottariDasa/index");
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

test("all 24 charts place the lagna and ten bodies, including Gulika", () => {
    const data = chart();
    assert.equal(kundliVargas.length, 24);
    for (const [division] of kundliVargas) {
        const { positions, houses } = vargaChart(data, division);
        assert.equal(positions.length, 11);
        assert.equal(positions[0].house, 1);
        assert.equal(houses.length, 12);
        assert.equal(new Set(houses.flatMap(h => h.occupants)).size, 10);
        for (const row of positions) {
            assert.ok(row.sign.degree >= 0 && row.sign.degree < 30);
            assert.deepEqual(row.aspects, houses[row.house - 1].aspects);
        }
    }
    assert.equal(getKundliVarga(71, 11).name.english, "Gemini");
    assert.equal(getKundliVarga(229, 11).name.english, "Pisces");
    assert.equal(getKundliVarga(34, 5).name.english, "Taurus");
    assert.equal(getKundliVarga(30, 6).name.english, "Libra");
    assert.equal(getKundliVarga(60, 8).name.english, "Leo");
    for (const longitude of [0, 29.1, 30, 95.62, 218.4, 359.9]) {
        for (const d of [81, 150])
            close(getKundliVarga(longitude, d).degree, (longitude * d) % 30);
        for (const d of [108, 144]) {
            const first = getKundliVarga(longitude, d / 12);
            const second = getKundliVarga(first.range.start + first.degree, 12);
            assert.deepEqual(getKundliVarga(longitude, d), second);
        }
    }
});

test("deities use natal division boundaries and the parity of the sign", () => {
    assert.equal(amshaDeity(0, 2).name, "Deva");
    assert.equal(amshaDeity(30, 2).name, "Pitri");
    assert.equal(amshaDeity(30, 10).name, "Ananta");
    assert.equal(amshaDeity(5, 30).name, "Vayu");
    assert.equal(amshaDeity(30, 60).name, "Chandrarekha");
    assert.equal(amshaDeity(0, 150), undefined);
    for (const [d] of kundliVargas) {
        if ([1, 5, 6, 8, 11, 81, 108, 144, 150].includes(d)) continue;
        for (let part = 0; part < d; part++)
            for (const start of [0, 30, 60]) {
                const deity = amshaDeity(start + (30 * (part + 0.5)) / d, d);
                assert.ok(deity.name && deity.nature && deity.meaning);
            }
    }
});

test("night Kalavelas start with the fifth lord and share adjacent boundaries", () => {
    // Early Saturday belongs to Friday's solar day, whose fifth lord is Mars.
    const night = chart(DateTime.utc(2000, 1, 1, 2));
    const day = chart();
    for (const d of [night, day]) {
        assert.equal(d.kalavelas.length, 7);
        for (const point of d.kalavelas) {
            assert.equal(point.begin, d.planets[point.name]);
            assert.ok(Number.isFinite(point.end.degree));
        }
        assert.equal(details.getSpecialLagnas(d).length, 10);
    }
    const first = night.kalavelas.find(x => x.name === "Mrityu");
    close(
        first.begin.degree,
        swe.swe_houses_ex(night.solarDaySunset, swe.SEFLG_SIDEREAL, 0, 0, "P")
            .ascmc[0]
    );
    close(first.end.degree, night.planets.Ardhaprahara.degree);
    close(
        day.planets.Gulika.degree,
        swe.swe_houses_ex(day.precedingSunrise, swe.SEFLG_SIDEREAL, 0, 0, "P")
            .ascmc[0]
    );
});

test("Chalit distinguishes centered houses from Placidus starts", () => {
    const data = Kundli(DateTime.utc(2000, 1, 1, 12), 0, 35);
    for (const mode of details.chalitSystems) {
        const { houses, placements } = details.getChalit(data, mode, 35, 0);
        assert.equal(houses.length, 12);
        close(
            mode.centered ? houses[0].middle : houses[0].start,
            data.angles[0]
        );
        for (const h of houses) close(h.end, houses[h.house % 12].start);
        assert.ok(placements.every(row => row.house >= 1 && row.house <= 12));
    }
});

test("three Karaka schemes, calendar dasha boundaries and transit reference frames", () => {
    const data = Kundli(DateTime.utc(2000, 1, 1, 12), 0, 0, 0, "mean", "civil");
    close(data.julianDay, 2451545);
    for (const mode of ["seven", "sevenRahu", "eight"]) {
        const rows = details.getCharaKarakas(data.planets, mode);
        assert.equal(
            rows.filter(r => r.role !== "Unassigned").length,
            mode === "eight" ? 8 : 7
        );
        if (mode !== "seven")
            close(
                rows.find(r => r.planet === "Rahu").degree,
                30 - data.planets.Rahu.rasi.degree
            );
    }
    const periods = calcVimsottariDasa(
        data.julianDay,
        data.planets.Moon.nakshatra,
        data.datetime
    );
    assert.equal(periods.length, 9);
    close(
        periods.at(-1).EndDate.diff(periods[0].StartDate, "days").days,
        120 * 365.25
    );
    for (const parent of periods) {
        assert.equal(parent.ChildDasha.length, 9);
        assert.ok(
            Math.abs(
                parent.EndDate.toMillis() -
                    parent.ChildDasha.at(-1).EndDate.toMillis()
            ) < 5
        );
    }
    const transit = details.getKundliTransits(
        data.datetime.plus({ days: 2 }),
        data
    );
    assert.equal(transit.rows.length, 13);
    assert.equal(transit.rows.filter(r => r.outer).length, 3);
    assert.equal(transit.rows.filter(r => r.mrityu).length, 9);
    assert.equal(
        transit.rows.find(r => r.name === "Gulika").motion,
        "Stationary"
    );
});

test("Prastara reconstructs every bindu and both Vimshopaka scores stay on the 20-point scale", () => {
    const data = chart();
    const { sarva, rows } = getKundliAshtakavarga(data.planets);
    assert.equal(sum(sarva), 337);
    const moon = rows.find(r => r.planet === "Moon");
    assert.equal(
        sum(moon.prastara.find(r => r.contributor === "Moon").bindus),
        6
    );
    assert.equal(
        sum(moon.prastara.find(r => r.contributor === "Mars").bindus),
        7
    );
    for (const row of rows) {
        for (const [i, value] of row.points.entries()) {
            assert.equal(value, sum(row.prastara.map(r => r.bindus[i])));
            assert.ok(
                row.ekadhipatya[i] >= 0 && row.ekadhipatya[i] <= row.trikona[i]
            );
        }
    }
    for (const g of getKundliStrength(data).grahas) {
        assert.ok(g.shodasha >= 5 && g.shodasha <= 20);
        assert.ok(g.vimshopaka >= 5 && g.vimshopaka <= 20);
    }
});

test("Dagdha Rashi matches Kundli export order across all 30 tithis", () => {
    const expected = [
        ["Libra", "Taurus"],
        ["Sagittarius", "Gemini"],
        ["Capricorn", "Cancer"],
        ["Aquarius", "Leo"],
        ["Pisces", "Virgo"],
        ["Aries", "Libra"],
        ["Taurus", "Scorpio"],
        ["Gemini", "Sagittarius"],
        ["Cancer", "Capricorn"],
        ["Leo", "Aquarius"],
        ["Virgo", "Pisces"],
        ["Libra", "Aries"],
        ["Scorpio", "Taurus", "Leo"],
        ["Sagittarius", "Gemini"],
        [],
    ];
    const data = chart();
    data.planets.Sun.degree = 300;
    for (let day = 0; day < 30; day++) {
        for (const offset of [0, 11.999]) {
            data.planets.Moon.degree = (300 + day * 12 + offset) % 360;
            const { dagdha } = details.getLagnaRoles(data);
            assert.deepEqual(
                dagdha.map(sign => sign.name.english),
                expected[day % 15],
                `Tithi ${day + 1} at ${offset}°`
            );
        }
    }
});

test("switching to Tithi Shoonya changes only Dagdha Rashi", () => {
    const data = chart();
    data.planets.Sun.degree = 0;
    for (const phase of [78, 258]) {
        data.planets.Moon.degree = phase;
        const { dagdha: alternate, ...roles } = details.getLagnaRoles(
            data,
            "shoonya"
        );
        assert.deepEqual(
            alternate.map(sign => sign.name.english),
            ["Cancer", "Sagittarius"]
        );
        const { dagdha, ...standardRoles } = details.getLagnaRoles(data);
        assert.deepEqual(
            dagdha.map(sign => sign.name.english),
            ["Taurus", "Scorpio"]
        );
        assert.deepEqual(roles, standardRoles);
    }
});

test("full and new Moon phases and all four fixed karanas have the correct boundaries", () => {
    for (const mode of [false, true]) {
        assert.equal(getTithi(0, 168, mode).name.english, "Purnima");
        assert.equal(getTithi(0, 348, mode).name.english, "Amavasya");
        assert.equal(getTithi(0, 180, mode).paksha_name.english, "Krishna");
    }
    assert.deepEqual(
        [336, 342, 348, 354, 0, 6].map(x => getKarana(0, x).name.english),
        ["Vishti", "Sakuni", "Catuspada", "Naga", "Kimstughna", "Bava"]
    );
});

test("Kundli JSON exports the seven report sections with all charts and active periods", () => {
    const birth = DateTime.utc(2000, 1, 1, 12).setZone("Asia/Kathmandu");
    const data = Kundli(birth, 0, 0, 0, "mean", "civil");
    const generatedAt = DateTime.utc(2020, 1, 1);
    const result = JSON.parse(
        JSON.stringify(
            buildKundliExport(data, {
                name: "  Demo  ",
                generatedAt,
            })
        )
    );
    assert.deepEqual(Object.keys(result), [
        "birth_details",
        "settings",
        "birth_chart",
        "shadbala",
        "bhava_bala",
        "vimshopaka",
        "current_transits",
    ]);
    assert.deepEqual(result.birth_details, {
        name: "Demo",
        date: "2000-01-01",
        time: "17:45:00",
        latitude: 0,
        longitude: 0,
        timezone: "Asia/Kathmandu",
    });
    assert.equal(result.settings.lunar_node, "Mean node");
    assert.equal(result.settings.generated_at, generatedAt.toISO());
    assert.equal(
        result.current_transits.computed_at_utc,
        "2020-01-01T00:00:00+00:00"
    );
    assert.equal(
        result.current_transits.planets.filter(row => row.mrityu_bhaga).length,
        9
    );
    const natal = result.birth_chart;
    assert.equal(natal.planets.length, 10);
    assert.equal(natal.outer_planets.length, 3);
    assert.equal(natal.special_lagnas.length, 10);
    assert.equal(natal.houses.length, 12);
    assert.equal(natal.upagrahas.length, 12);
    assert.equal(
        natal.upagrahas.filter(p => /^\d\d:\d\d-\d\d:\d\d$/.test(p.span))
            .length,
        7
    );
    assert.equal(Object.keys(natal.karakas).length, 3);
    assert.equal(Object.keys(natal.vargas).length, 23);
    for (const [division] of kundliVargas) {
        if (division === 1) continue;
        const v = natal.vargas["D" + division];
        assert.equal(v.planets.length, 10);
        assert.equal(v.houses.length, 12);
        assert.equal(
            v.lagna.sign,
            getKundliVarga(data.planets.Ascendant.degree, division).name.english
        );
        assert.match(v.lagna.degree, /^\d+° \d+′ \d+″$/);
    }
    for (const system of ["sripati", "equal", "placidus"]) {
        assert.equal(natal.bhava_chalit[system].houses.length, 12);
    }
    assert.equal(
        natal.ashtakavarga.sarvashtakavarga.reduce((a, b) => a + b),
        337
    );
    assert.equal(natal.ashtakavarga.prastarakavarga.Sun.Lagna.length, 12);
    assert.equal(natal.mahadashas.length, 9);
    assert.equal(natal.antardashas.periods.length, 9);
    assert.equal(natal.pratyantardashas.periods.length, 9);
    assert.equal(natal.vimshottari.mahadasha.lord, natal.antardashas.mahadasha);
    assert.equal(
        natal.vimshottari.antardasha.lord,
        natal.pratyantardashas.antardasha
    );
    assert.equal(Object.keys(natal.dasha_tara).length, 9);
    assert.equal(result.shadbala.length, 7);
    assert.equal(result.shadbala[0].rank, 1);
    assert.equal(Object.keys(result.shadbala[0].balas).length, 6);
    assert.equal(result.bhava_bala.length, 12);
    assert.equal(result.vimshopaka.planets.length, 7);
});

test("download honors the selected calculation methods, transit instant and optional full results", async () => {
    const files = mock.method(globalThis, "fetch", async (url, options) => {
        assert.equal(options.referrerPolicy, "no-referrer");
        assert.match(url, /^\.\/assets\/database\/phal\/\w+\.json$/);
        return new Response(await readFile(resolve("public", url)));
    });
    try {
        await loadPhalDb();
    } finally {
        files.mock.restore();
    }
    const data = chart();
    const transitAt = DateTime.fromISO("2024-06-01T00:30:00+03:00");
    const report = buildKundliExport(data, {
        name: "",
        generatedAt: DateTime.utc(2020),
        transitAt,
        includeExtras: true,
        dagdhaMethod: "shoonya",
        karakaMode: "eight",
        extendedBhava: false,
    });
    assert.equal(report.birth_details.name, "Guest");
    assert.equal(report.settings.lunar_node, "True node");
    assert.equal(
        report.current_transits.computed_at_utc,
        "2024-05-31T21:30:00+00:00"
    );
    assert.equal(report.current_transits.panchanga.Vara, "Friday");
    const expected = details
        .getLagnaRoles(data, "shoonya")
        .dagdha.map(s => s.name.english);
    assert.deepEqual(
        report.birth_chart.dagdha_rashi.split(", ").map(s => s.split(" ")[0]),
        expected
    );
    const more = report.additional_results;
    assert.equal(more.calculation_options.karaka_mode, "eight");
    assert.equal(more.calculation_options.time_basis, "ut1");
    assert.deepEqual(
        report.bhava_bala.map(h => h.total),
        getKundliStrength(data).classicalHouses.map(h =>
            Number(h.total.toFixed(2))
        )
    );
    assert.equal(Object.keys(more.arudha_padas).length, 12);
    assert.ok(Object.values(more.yoga_phala).some(group => group.length));
    assert.equal(more.vimshottari_timeline.length, 9);
    assert.ok(more.vimshottari_timeline[0].periods[0].phala);
    assert.equal(more.vimshottari_timeline[0].periods[0].periods.length, 9);
    assert.doesNotThrow(() => JSON.stringify(report));
});

test("export handles missing active periods and sanitizes Unicode filenames", () => {
    const report = buildKundliExport(chart(), {
        name: "Demo",
        generatedAt: DateTime.utc(2130),
    });
    assert.equal(report.birth_chart.vimshottari.mahadasha, null);
    assert.deepEqual(report.birth_chart.antardashas.periods, []);
    assert.equal(report.birth_chart.mahadashas.length, 9);
    assert.equal(
        kundliFilename("../ Demo / कुंडली", "2000-01-01"),
        "kundli-Demo-कुंडली-2000-01-01.json"
    );
    assert.equal(
        kundliFilename("...", "2000-01-01"),
        "kundli-Guest-2000-01-01.json"
    );
});
