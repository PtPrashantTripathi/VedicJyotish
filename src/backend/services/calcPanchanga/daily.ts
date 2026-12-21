import type { DateTime } from "luxon";
import {
    getAngas,
    getPanchanga,
    localTime,
    type Panchanga,
} from "src/backend/services/calcPanchanga";
import {
    ChoghadiyaDetails,
    type ChoghadiyaEn,
} from "src/backend/services/constants/Choghadiya";
import { getNakshatra } from "src/backend/services/constants/Nakshatra";
import { PlanetDetails } from "src/backend/services/constants/Planet";
import { getRasi } from "src/backend/services/constants/Rasi";
import { getKundliPlanetIds } from "src/backend/services/Kundli";
import { navagrahas } from "src/backend/services/KundliPlacements";
import { MOD360 } from "src/backend/services/utils";

const daylight: ChoghadiyaEn[] = [
    "Udveg",
    "Char",
    "Labh",
    "Amrit",
    "Kaal",
    "Shubh",
    "Rog",
];
const night: ChoghadiyaEn[] = [
    "Shubh",
    "Amrit",
    "Char",
    "Rog",
    "Kaal",
    "Labh",
    "Udveg",
];

function choghadiya(day: Panchanga, isNight: boolean) {
    const cycle = isNight ? night : daylight;
    const from = isNight ? day.sunset.jd : day.sunrise.jd;
    const to = isNight ? day.nextSunrise.jd : day.sunset.jd;
    const boundary = (i: number) =>
        localTime(day, from + ((to - from) * i) / 8);
    // From Sunday, each following weekday advances three day slots and two night slots.
    const first = (day.vara.num % 7) * (isNight ? 2 : 3);
    return Array.from({ length: 8 }, (_, i) => ({
        ...ChoghadiyaDetails[cycle[(first + i) % 7]],
        start: boundary(i),
        end: boundary(i + 1),
    }));
}

function muhurat(day: Panchanga) {
    const rise = day.sunrise.dt;
    const slot = (day.sunset.jd - day.sunrise.jd) / 15;
    const range = ({ start, end }: { start: number; end: number }) => ({
        start: localTime(day, start),
        end: localTime(day, end),
    });
    const periods = day.kalavelas.day_kalavelas;
    return {
        brahma: {
            start: rise.minus({ minutes: 96 }),
            end: rise.minus({ minutes: 48 }),
        },
        abhijit:
            day.vara.num === 3
                ? null
                : range({
                      start: day.sunrise.jd + 7 * slot,
                      end: day.sunrise.jd + 8 * slot,
                  }),
        rahu: range(day.rahu_kalam),
        yamaganda: range(periods.Yamaghantaka),
        gulika: range(periods.Gulika),
    };
}

export const angas = ["tithi", "nakshatra", "yoga", "karana"] as const;

function changes(day: Panchanga) {
    return angas
        .flatMap(kind => {
            const events = [];
            let end = day[kind].end.jd;
            while (end < day.nextSunrise.jd) {
                // Step inside the next interval to avoid rounding at the crossing.
                const next = getAngas(end + 30 / 86400)[kind];
                if (next.end <= end)
                    throw new Error("Invalid Panchang interval");
                events.push({ kind, at: localTime(day, end), name: next.name });
                end = next.end;
            }
            return events;
        })
        .sort((a, b) => a.at.toMillis() - b.at.toMillis());
}

function grahasAtSunrise(day: Panchanga) {
    const ids = getKundliPlanetIds("mean");
    const flags = swe.SEFLG_SWIEPH | swe.SEFLG_SIDEREAL | swe.SEFLG_SPEED;
    return navagrahas.map(name => {
        const id = ids.get(name === "Ketu" ? "Rahu" : name)!;
        const coords = swe.swe_calc_ut(day.sunrise.jd, id, flags);
        const longitude = MOD360(coords[0] + (name === "Ketu" ? 180 : 0));
        const star = getNakshatra(longitude);
        return {
            name: PlanetDetails[name].name,
            rasi: getRasi(longitude),
            nakshatra: star.name,
            pada: Math.min(4, Math.floor((star.degree * 3) / 10) + 1),
            retrograde: coords[3] < 0,
        };
    });
}

export function getDailyPanchang(
    date: DateTime<true>,
    longitude: number,
    latitude: number
) {
    const day = getPanchanga(date, longitude, latitude);
    return {
        ...day,
        muhurat: muhurat(day),
        daySlots: choghadiya(day, false),
        nightSlots: choghadiya(day, true),
        changes: changes(day),
        planets: grahasAtSunrise(day),
    };
}

export type DailyPanchang = ReturnType<typeof getDailyPanchang>;
