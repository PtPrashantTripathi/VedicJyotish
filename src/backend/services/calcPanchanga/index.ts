import type { DateTime } from "luxon";
import { calculateKalavelas } from "src/backend/services/calcKalavelas";
import { calcSamvatsara } from "src/backend/services/calcPanchanga/calc_samvatsara";
import { find_lunar_event_time } from "src/backend/services/calcPanchanga/find_lunar_event_time";
import { find_yoga_crossing_time } from "src/backend/services/calcPanchanga/find_yoga_crossing_time";
import { calculateRahuKalam } from "src/backend/services/calcRahuKalam";
import { calcRiseSet } from "src/backend/services/calcRiseSet";
import { getKarana } from "src/backend/services/constants/Karana";
import {
    getMaaha,
    type MaahaNumber,
} from "src/backend/services/constants/Maaha";
import { getNakshatra } from "src/backend/services/constants/Nakshatra";
import { getRasi } from "src/backend/services/constants/Rasi";
import { getTithi } from "src/backend/services/constants/Tithi";
import { type DayEn, VarasDetails } from "src/backend/services/constants/Varas";
import { getYoga } from "src/backend/services/constants/Yoga";

const dayMs = 86400000;

function longitudes(jd: number) {
    const flags = swe.SEFLG_SWIEPH | swe.SEFLG_SPEED | swe.SEFLG_SIDEREAL;
    return {
        sun: swe.swe_calc_ut(jd, swe.SE_SUN, flags)[0],
        moon: swe.swe_calc_ut(jd, swe.SE_MOON, flags)[0],
    };
}

// Work in elapsed time so a daylight-saving transition cannot shift an event.
export function localTime(
    day: { datetime: DateTime<true>; tjd_ut: number },
    jd: number
) {
    return day.datetime.plus({
        milliseconds: Math.round((jd - day.tjd_ut) * dayMs),
    });
}

export function getAngas(jd: number) {
    const { sun, moon } = longitudes(jd);
    const lunar = (angle: number) => find_lunar_event_time(jd, angle);
    const sum = (angle: number) => find_yoga_crossing_time(jd, angle);
    const nakshatra = getNakshatra(moon);
    const tithi = getTithi(sun, moon);
    const yoga = getYoga(sun, moon);
    const karana = getKarana(sun, moon);
    return {
        tithi: {
            ...tithi,
            start: lunar(tithi.range.start),
            end: lunar(tithi.range.end),
        },
        nakshatra: {
            ...nakshatra,
            // Moon crossings search forwards. The current star can start more than 24 hours ago.
            start: swe.swe_mooncross_ut(
                nakshatra.range.start,
                jd - 2,
                swe.SEFLG_SIDEREAL
            ),
            end: swe.swe_mooncross_ut(
                nakshatra.range.end,
                jd,
                swe.SEFLG_SIDEREAL
            ),
        },
        yoga: {
            ...yoga,
            start: sum(yoga.range.start),
            end: sum(yoga.range.end),
        },
        karana: {
            ...karana,
            start: lunar(karana.range.start),
            end: lunar(karana.range.end),
        },
    };
}

function lunarMonth(sunrise: number, phase: number) {
    // Amanta months begin at new moon. No solar ingress in the lunation marks Adhika.
    const lunation = 29.53059;
    const previous = find_lunar_event_time(
        sunrise - (phase / 360) * lunation,
        0
    );
    const next = find_lunar_event_time(previous + lunation, 0);
    const startSign = getRasi(longitudes(previous).sun).rasi_num;
    const endSign = getRasi(longitudes(next).sun).rasi_num;
    return {
        ...getMaaha(((startSign % 12) + 1) as MaahaNumber),
        adhika: startSign === endSign,
    };
}

export function getPanchanga(
    input: DateTime<true>,
    longitude: number,
    latitude: number,
    horizon: "apparent" | "geometric" = "apparent"
) {
    swe.swe_set_sid_mode(swe.SE_SIDM_LAHIRI, 0, 0);
    const datetime = input.startOf("day");
    const utc_dt = datetime.toUTC();
    const tjd_ut = swe.swe_utc_to_jd(
        utc_dt.year,
        utc_dt.month,
        utc_dt.day,
        utc_dt.hour,
        utc_dt.minute,
        utc_dt.second,
        swe.SE_GREG_CAL
    )[1];
    const place: [number, number, number] = [longitude, latitude, 0];
    const { rise_jd: rise, set_jd: set } = calcRiseSet(
        tjd_ut,
        swe.SE_SUN,
        place,
        horizon
    );
    const next = calcRiseSet(set, swe.SE_SUN, place, horizon).rise_jd;
    const time = (jd: number) => ({
        jd,
        dt: localTime({ datetime, tjd_ut }, jd),
    });
    const sunrise = time(rise);
    if (!sunrise.dt.hasSame(datetime, "day") || !(rise < set && set < next)) {
        throw new Error("No local sunrise for this day");
    }
    // The Moon can set before it rises, or have no rise/set in this sunrise day.
    function moonEvent(event: number) {
        try {
            const jd = swe.swe_rise_trans(
                rise,
                swe.SE_MOON,
                null,
                swe.SEFLG_SWIEPH,
                event | swe.SE_BIT_DISC_CENTER | swe.SE_BIT_NO_REFRACTION,
                place,
                0,
                0
            );
            return jd >= rise && jd < next ? time(jd) : undefined;
        } catch {
            return undefined;
        }
    }
    const { sun, moon } = longitudes(rise);
    const { tithi, nakshatra, yoga, karana } = getAngas(rise);
    const masa = lunarMonth(rise, tithi.lunarphase);
    const vara = VarasDetails[datetime.setLocale("en").weekdayLong as DayEn];
    function interval<T extends { start: number; end: number }>({
        start,
        end,
        ...item
    }: T) {
        return { ...item, start: time(start), end: time(end) };
    }
    return {
        datetime,
        utc_dt,
        tjd_ut,
        latitude,
        longitude,
        ayanamsa: swe.swe_get_ayanamsa_ex_ut(
            horizon === "geometric" ? tjd_ut : rise,
            swe.SEFLG_SWIEPH | swe.SEFLG_SIDEREAL
        ),
        sun_rashi: getRasi(sun),
        moon_rashi: getRasi(moon),
        sunrise,
        sunset: time(set),
        nextSunrise: time(next),
        moonrise: moonEvent(swe.SE_CALC_RISE),
        moonset: moonEvent(swe.SE_CALC_SET),
        vara,
        tithi: interval(tithi),
        nakshatra: interval(nakshatra),
        yoga: interval(yoga),
        karana: interval(karana),
        masa,
        samvatsara: calcSamvatsara(datetime, masa.num),
        kalavelas: calculateKalavelas(rise, set, next, vara.num % 7),
        rahu_kalam: calculateRahuKalam(rise, set, vara.num % 7),
    };
}

export type Panchanga = ReturnType<typeof getPanchanga>;
