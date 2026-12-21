import type { DateTime } from "luxon";
import { getRasi } from "src/backend/services/constants/Rasi";
import type { Tithi } from "src/backend/services/constants/Tithi";

import { getAngas, getPanchanga, localTime, type Panchanga } from "./index";

type LunarEvent = {
    kind: "tithi";
    name: Tithi["name"];
    paksha: Tithi["paksha_name"];
    start: DateTime;
    end: DateTime;
    betweenSunrises: boolean;
};
type SolarEvent = {
    kind: "sankranti";
    name: Panchanga["sun_rashi"]["name"];
    start: DateTime;
};

export interface CalendarDay {
    date: DateTime<true>;
    panchang?: Panchanga;
    events: (LunarEvent | SolarEvent)[];
}

const highlights = new Set([4, 8, 11, 13, 15, 19, 23, 26, 28, 30]);

function lunarEvents(day: Panchanga, next?: Panchanga) {
    const events: LunarEvent[] = [];
    const t = day.tithi;
    if (highlights.has(t.tithi_num)) {
        events.push({
            kind: "tithi",
            name: t.name,
            paksha: t.paksha_name,
            start: t.start.dt,
            end: t.end.dt,
            betweenSunrises: false,
        });
    }
    // A short tithi can start and finish between two sunrises. The next
    // sunrise's number lets us skip the extra crossing search on most days.
    const following = (t.tithi_num % 30) + 1;
    if (
        highlights.has(following) &&
        t.end.jd < day.nextSunrise.jd &&
        (!next || next.tithi.tithi_num !== following)
    ) {
        const missed = getAngas(t.end.jd + 30 / 86400).tithi;
        if (
            missed.tithi_num === following &&
            missed.end <= day.nextSunrise.jd
        ) {
            events.push({
                kind: "tithi",
                name: missed.name,
                paksha: missed.paksha_name,
                start: t.end.dt,
                end: localTime(day, missed.end),
                betweenSunrises: true,
            });
        }
    }
    return events;
}

// Use the local civil date of the actual sidereal ingress, including pre-dawn
// crossings. Festival observance rules can differ from the moment of ingress.
function addSankrantis(days: CalendarDay[], reference: Panchanga) {
    const start = days[0].date;
    const flags = swe.SEFLG_SWIEPH | swe.SEFLG_SIDEREAL;
    let jd =
        reference.tjd_ut +
        (start.toMillis() - reference.datetime.toMillis()) / 86400000;
    let angle = getRasi(swe.swe_calc_ut(jd, swe.SE_SUN, flags)[0]).range.end;
    // The Sun can cross at most two sign boundaries in one civil month.
    for (let i = 0; i < 2; i++) {
        jd = swe.swe_solcross_ut(angle % 360, jd, flags);
        const at = localTime(reference, jd);
        if (!at.hasSame(start, "month")) break;
        days[at.day - 1].events.push({
            kind: "sankranti",
            name: getRasi(angle).name,
            start: at,
        });
        angle += 30;
    }
}

export function getMonthlyPanchang(
    date: DateTime<true>,
    longitude: number,
    latitude: number
) {
    const first = date.startOf("month");
    const days = Array.from(
        { length: first.daysInMonth },
        (_, i): CalendarDay => {
            const day = first.set({ day: i + 1 });
            try {
                return {
                    date: day,
                    panchang: getPanchanga(day, longitude, latitude),
                    events: [],
                };
            } catch {
                // Polar day or night can affect just part of the month.
                return { date: day, events: [] };
            }
        }
    );
    for (const [i, day] of days.entries()) {
        if (day.panchang)
            day.events = lunarEvents(day.panchang, days[i + 1]?.panchang);
    }
    const reference = days.find(d => d.panchang)?.panchang;
    if (reference) addSankrantis(days, reference);
    return days;
}
