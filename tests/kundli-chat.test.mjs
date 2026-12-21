import assert from "node:assert/strict";
import { test } from "node:test";
import { DateTime } from "luxon";
import { loadEphemeris } from "./ephemeris.mjs";

const { loadService, close } = await loadEphemeris("chat");
const { Kundli } = await loadService("Kundli");
const { buildKundliExport } = await loadService("KundliExport");
const { prepareKundliChat } = await loadService("KundliChat");
await close();

const report = buildKundliExport(Kundli(DateTime.utc(2000, 1, 1, 12), 0, 0), {
    name: "Private Example",
    generatedAt: DateTime.utc(2020, 1, 1),
});
const page =
    "https://example.github.io/VedicJyotish/?page=KundliResult&user=Private&city=Example&date=2000-01-01#secret";

test("ChatGPT summary uses only chart fields and the public deployment path", () => {
    const chat = prepareKundliChat(report, true, page);
    const link = new URL(chat.quickLink);
    assert.equal(link.origin, "https://chatgpt.com");
    assert.ok(link.href.length <= 2000);
    assert.equal(link.searchParams.get("q"), chat.summary);
    assert.match(chat.prompt, /Reply in Hindi/);
    assert.match(chat.prompt, /First ask me only.*Wait for my reply/);
    assert.ok(chat.prompt.includes("https://example.github.io/VedicJyotish/"));
    assert.doesNotMatch(
        chat.summary,
        /Private|Example|secret|2000-01|12:00|city=|latitude|longitude|timezone|birth_details|KundliResult/
    );
    const chart = JSON.parse(chat.summary.split("\n\n")[1]);
    const natal = report.birth_chart;
    for (const [key, source] of [
        ["D1", natal],
        ["D9", natal.vargas.D9],
        ["D10", natal.vargas.D10],
    ]) {
        assert.equal(chart[key][0], source.lagna.sign);
        for (const { planet, sign } of source.planets)
            assert.equal(chart[key][chart.sign_order.indexOf(planet)], sign);
    }
    assert.equal(
        chart.current_vimshottari.mahadasha,
        natal.vimshottari.mahadasha.lord
    );
    assert.deepEqual(
        chart.shadbala_rank,
        report.shadbala.map(p => p.planet)
    );
});

test("Full share carries the original export and prompt, including optional sections, outside the URL", async () => {
    const extended = { ...report, additional_results: { test: "local value" } };
    const chat = prepareKundliChat(
        extended,
        false,
        "http://localhost:5173/?user=Private"
    );
    assert.match(chat.prompt, /Reply in English/);
    assert.doesNotMatch(
        chat.summary,
        /localhost|5173|additional_results|local value|Private/
    );
    assert.equal(chat.file.name, "kundli.json");
    assert.equal(chat.file.type, "application/json");
    assert.equal(await chat.file.text(), JSON.stringify(extended));
    assert.equal(chat.full, chat.prompt + "\n\n" + (await chat.file.text()));
    assert.equal(
        prepareKundliChat(
            report,
            true,
            "https://example.org/" + "a".repeat(1500) + "/"
        ).quickLink,
        undefined
    );
});
