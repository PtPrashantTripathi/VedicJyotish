import assert from "node:assert/strict";
import { test } from "node:test";
import { DateTime } from "luxon";
import { loadEphemeris } from "./ephemeris.mjs";

const { loadService, close } = await loadEphemeris("panchang");
const { getDailyPanchang, angas } = await loadService("calcPanchanga/daily");
await close();
const ujjain = date =>
    getDailyPanchang(
        DateTime.fromISO(date, { zone: "Asia/Kolkata" }),
        75.784912,
        23.1793
    );

test("Ujjain sunrise selects the correct limbs, year, Moon events and later transitions", () => {
    swe.swe_set_sid_mode(swe.SE_SIDM_FAGAN_BRADLEY, 0, 0);
    const day = ujjain("2026-12-21");
    assert.equal(day.vara.name.english, "Monday");
    assert.deepEqual(
        angas.map(k => day[k].name.english),
        ["Dwadasi", "Bharani", "Siddha", "Balava"]
    );
    assert.equal(day.masa.name.english, "Margashirsha");
    assert.equal(day.samvatsara.vikrama_samvat, 2083);
    assert.equal(day.samvatsara.saka_samvat, 1948);
    assert.equal(day.samvatsara.kali, 5127);
    assert.equal(day.samvatsara.name.english, "Parabhava");
    assert.equal(day.sunrise.dt.toFormat("HH:mm"), "07:03");
    assert.equal(day.moonset.dt.toISODate(), "2026-12-22");
    assert.equal(day.tithi.end.dt.toFormat("HH:mm"), "17:36");
    assert.equal(day.yoga.end.dt.toFormat("dd HH:mm"), "22 01:32");
    assert.deepEqual(
        day.changes.map(change => change.name.english),
        ["Krittika", "Trayodasi", "Kaulava", "Sadhya", "Taitila"]
    );
    for (const k of angas) {
        assert.ok(
            day[k].start.jd <= day.sunrise.jd && day[k].end.jd > day.sunrise.jd
        );
    }
    assert.equal(day.planets.length, 9);
    assert.equal(day.planets[1].rasi.rasi_num, day.moon_rashi.rasi_num);
    const [rahu, ketu] = day.planets.slice(-2);
    assert.equal(Math.abs(rahu.rasi.rasi_num - ketu.rasi.rasi_num), 6);
});

test("day and night Choghadiya cover sunrise to sunrise for all weekdays", () => {
    const start = DateTime.fromISO("2026-12-20", { zone: "Asia/Kolkata" });
    const firstDay = ["Udveg", "Amrit", "Rog", "Labh", "Shubh", "Char", "Kaal"];
    const firstNight = [
        "Shubh",
        "Char",
        "Kaal",
        "Udveg",
        "Amrit",
        "Rog",
        "Labh",
    ];
    for (let i = 0; i < 7; i++) {
        const d = ujjain(start.plus({ days: i }).toISODate());
        const slots = [...d.daySlots, ...d.nightSlots];
        assert.equal(slots.length, 16);
        assert.equal(slots[0].name.english, firstDay[i]);
        assert.equal(slots[8].name.english, firstNight[i]);
        assert.equal(+slots[0].start, +d.sunrise.dt);
        assert.equal(+slots[8].start, +d.sunset.dt);
        assert.equal(+slots[15].end, +d.nextSunrise.dt);
        for (let j = 1; j < slots.length; j++)
            assert.equal(+slots[j - 1].end, +slots[j].start);
        assert.equal(
            +d.muhurat.rahu.start,
            +slots[[7, 1, 6, 4, 5, 3, 2][i]].start
        );
        assert.equal(+d.muhurat.brahma.start, +d.sunrise.dt - 96 * 60000);
        if (i === 3) assert.equal(d.muhurat.abhijit, null);
        else {
            const { start, end } = d.muhurat.abhijit;
            assert.ok(
                Math.abs(end - start - (d.sunset.dt - d.sunrise.dt) / 15) < 2
            );
        }
    }
});

test("lunar months handle the new year, intercalation and a missing moonrise", () => {
    const before = ujjain("2026-03-18");
    assert.equal(before.moonrise, undefined);
    assert.ok(before.moonset);
    assert.equal(before.samvatsara.vikrama_samvat, 2082);
    const after = ujjain("2026-03-20");
    assert.equal(after.masa.name.english, "Chaitra");
    assert.equal(after.samvatsara.vikrama_samvat, 2083);
    const extra = ujjain("2026-05-20"),
        regular = ujjain("2026-06-17");
    assert.equal(extra.masa.num, regular.masa.num);
    assert.equal(extra.masa.adhika, true);
    assert.equal(regular.masa.adhika, false);
});

test("a western city uses its local date and daylight-saving offset", () => {
    for (const [iso, offset] of [
        ["2026-03-08", -240],
        ["2026-11-01", -300],
    ]) {
        const date = DateTime.fromISO(iso, {
            zone: "America/New_York",
        }).setLocale("hi");
        const day = getDailyPanchang(date, -74, 40.7);
        assert.equal(day.vara.name.english, "Sunday");
        assert.equal(day.sunrise.dt.toISODate(), iso);
        assert.equal(day.sunrise.dt.offset, offset);
        assert.equal(
            day.nextSunrise.dt.toISODate(),
            date.plus({ days: 1 }).toISODate()
        );
        assert.ok(day.sunrise.dt.hour >= 6 && day.sunrise.dt.hour <= 7);
    }
});
