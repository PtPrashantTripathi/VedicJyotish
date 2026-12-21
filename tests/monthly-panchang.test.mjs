import assert from "node:assert/strict";
import { test } from "node:test";
import { DateTime } from "luxon";
import { loadEphemeris } from "./ephemeris.mjs";

const { loadService, close } = await loadEphemeris("monthly");
const { getMonthlyPanchang } = await loadService("calcPanchanga/monthly");
const { getDailyPanchang } = await loadService("calcPanchanga/daily");
await close();
const ujjain = iso =>
    getMonthlyPanchang(
        DateTime.fromISO(iso, { zone: "Asia/Kolkata" }),
        75.784912,
        23.1793
    );

test("Monthly Panchang preserves sunrise dates and finds a Purnima between sunrises", () => {
    const days = ujjain("2026-12-21");
    assert.equal(days.length, 31);
    const sample = days[20];
    const daily = getDailyPanchang(sample.date, 75.784912, 23.1793);
    assert.equal(sample.panchang.tithi.end.jd, daily.tithi.end.jd);
    assert.equal(sample.panchang.sunrise.jd, daily.sunrise.jd);
    assert.deepEqual(
        days
            .filter(d => d.events.some(e => e.name.english === "Ekadasi"))
            .map(d => d.date.day),
        [4, 20]
    );
    assert.equal(
        days[8].panchang.tithi.tithi_num,
        days[9].panchang.tithi.tithi_num
    );
    assert.equal(days[22].panchang.tithi.tithi_num, 14);
    assert.equal(days[23].panchang.tithi.tithi_num, 16);
    const [full] = days[22].events;
    assert.equal(full.name.english, "Purnima");
    assert.equal(full.betweenSunrises, true);
    assert.equal(full.start.toFormat("dd HH:mm"), "23 10:47");
    assert.ok(full.end < days[23].panchang.sunrise.dt);
});

test("Solar ingress uses the local civil date across the DST change and can share a day with a tithi", () => {
    const india = ujjain("2026-03");
    const ny = getMonthlyPanchang(
        DateTime.fromISO("2026-03", { zone: "America/New_York" }),
        -74,
        40.7
    );
    const ingress = india[14].events.find(e => e.kind === "sankranti");
    assert.equal(ingress.name.hindi, "मीन");
    assert.equal(india[14].events.length, 2);
    const west = ny[13].events.find(e => e.kind === "sankranti");
    assert.equal(west.start.offset, -240);
    assert.ok(Math.abs(+west.start - +ingress.start) < 1000);
    assert.equal(ny[7].panchang.sunrise.dt.offset, -240);
    assert.equal(ny[6].panchang.sunrise.dt.offset, -300);
});

test("Leap day, Adhika month and partial polar night leave the grid intact", () => {
    assert.equal(ujjain("2024-02-29").length, 29);
    const june = ujjain("2026-06");
    assert.equal(june[0].panchang.masa.adhika, true);
    assert.equal(june[28].panchang.masa.adhika, false);
    const polar = getMonthlyPanchang(
        DateTime.fromISO("2026-05", { zone: "Europe/Oslo" }),
        18.95,
        69.65
    );
    assert.equal(polar.length, 31);
    assert.ok(polar[0].panchang);
    assert.equal(polar[30].panchang, undefined);
});
