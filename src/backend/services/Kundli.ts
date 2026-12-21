// Import utility functions
import type { DateTime } from "luxon";
import { calculateKalavelas } from "src/backend/services/calcKalavelas";
import { getPanchanga } from "src/backend/services/calcPanchanga";
import { calcRiseSet } from "src/backend/services/calcRiseSet";
import {
    type KalavelasEn,
    Planet,
    type PlanetEn,
} from "src/backend/services/constants/Planet";

export type LunarNode = "true" | "mean";

export function getKundliPlanetIds(node: LunarNode = "true") {
    return new Map<PlanetEn, number>([
        ["Sun", swe.SE_SUN],
        ["Moon", swe.SE_MOON],
        ["Mercury", swe.SE_MERCURY],
        ["Venus", swe.SE_VENUS],
        ["Mars", swe.SE_MARS],
        ["Jupiter", swe.SE_JUPITER],
        ["Saturn", swe.SE_SATURN],
        ["Uranus", swe.SE_URANUS],
        ["Neptune", swe.SE_NEPTUNE],
        ["Pluto", swe.SE_PLUTO],
        ["Rahu", node === "mean" ? swe.SE_MEAN_NODE : swe.SE_TRUE_NODE],
    ]);
}

// getPlanetaryPosition
export function Kundli(
    datetime: DateTime<true>,
    longitude: number, // east positive
    latitude: number, // north positive
    altitude: number = 0,
    node: LunarNode = "true",
    timeBasis: "civil" | "ut1" = "ut1"
) {
    // todo : we neet to use tjd_et (Julian Day in Ephemeris Time or Terrestrial Time):

    // swe.SEFLG_EQUATORIAL; this for chalit
    const IFLAGS = swe.SEFLG_SWIEPH | swe.SEFLG_SPEED | swe.SEFLG_SIDEREAL;

    swe.swe_set_sid_mode(swe.SE_SIDM_LAHIRI, 0, 0);

    // Setup location detail
    swe.swe_set_topo(longitude, latitude, altitude);

    // Convert current system time to Julian Day UT
    const utc_dt = datetime.toUTC();
    const tjd_ut =
        timeBasis === "civil"
            ? utc_dt.toMillis() / 86400000 + 2440587.5
            : swe.swe_utc_to_jd(
                  utc_dt.year,
                  utc_dt.month,
                  utc_dt.day,
                  utc_dt.hour,
                  utc_dt.minute,
                  utc_dt.second,
                  swe.SE_GREG_CAL
              )[1];

    // Ascendant etc. — use swe_houses_ex with SEFLG_SIDEREAL so the Ascendant
    // is in the same sidereal frame as the planets computed with IFLAGS.
    const { ascmc } = swe.swe_houses_ex(
        tjd_ut,
        swe.SEFLG_SIDEREAL,
        latitude,
        longitude,
        "P" // Placidus; use "W" for whole-sign
    );

    // Add Ascendant
    const planets = {} as Record<PlanetEn, Planet>;
    planets.Ascendant = new Planet("Ascendant", [ascmc[0]]);

    // Planets
    for (const [planetName, planetId] of getKundliPlanetIds(node)) {
        const vCoords = swe.swe_calc_ut(tjd_ut, planetId, IFLAGS);
        const hCoords = swe.swe_azalt(
            tjd_ut,
            swe.SE_EQU2HOR,
            [longitude, latitude, altitude],
            0,
            0,
            [vCoords[0], vCoords[1], vCoords[2]]
        );

        // Map planets using ephe_data
        planets[planetName] = new Planet(
            planetName,
            vCoords,
            hCoords,
            planets.Ascendant.rasi.rasi_num
        );

        if (planetName === "Rahu") {
            // Ketu is always 180° opposite to Rahu (i.e., Ketu = Rahu + 180°)
            vCoords[0] += 180;
            planets.Ketu = new Planet(
                "Ketu",
                vCoords,
                hCoords,
                planets.Ascendant.rasi.rasi_num
            );
        }
    }

    // धूम (Dhuma) is calculated by adding 133°20′ to the Sun's position
    planets.Dhuma = new Planet(
        "Dhuma",
        [planets.Sun.degree + 133 + 20 / 60],
        [],
        planets.Ascendant.rasi.rasi_num
    );

    // व्यतीपात (Vyatipata) is 360° minus Dhuma's position (its opposite point)
    planets.Vyatipata = new Planet(
        "Vyatipata",
        [360 - planets.Dhuma.degree],
        [],
        planets.Ascendant.rasi.rasi_num
    );

    // परिवेष (Parivesha) is 180° added to Vyatipata (opposite of Vyatipata)
    planets.Parivesha = new Planet(
        "Parivesha",
        [planets.Vyatipata.degree + 180],
        [],
        planets.Ascendant.rasi.rasi_num
    );

    // इन्द्रचाप (Chapa / Indrachapa) is 360° minus Parivesha
    planets.Chapa = new Planet(
        "Chapa",
        [360 - planets.Parivesha.degree],
        [],
        planets.Ascendant.rasi.rasi_num
    );

    // उपकेतु (Upaketu / Sikhii) is Chapa + 16°40′
    planets.Upaketu = new Planet(
        "Upaketu",
        [planets.Chapa.degree + 16 + 40 / 60],
        [],
        planets.Ascendant.rasi.rasi_num
    );

    const midnight = datetime.startOf("day").toUTC();
    const midnightJulianDay = swe.swe_utc_to_jd(
        midnight.year,
        midnight.month,
        midnight.day,
        midnight.hour,
        midnight.minute,
        midnight.second,
        swe.SE_GREG_CAL
    )[1];
    const location: [number, number, number] = [longitude, latitude, altitude];
    const civilDaySun = calcRiseSet(midnightJulianDay, swe.SE_SUN, location);
    const beforeSunrise = tjd_ut < civilDaySun.rise_jd;
    const solarDay = beforeSunrise
        ? calcRiseSet(midnightJulianDay - 1, swe.SE_SUN, location)
        : civilDaySun;
    const nextSunrise = beforeSunrise
        ? civilDaySun.rise_jd
        : calcRiseSet(solarDay.set_jd, swe.SE_SUN, location).rise_jd;
    const solarDate = datetime.minus({ days: Number(beforeSunrise) });
    const panchanga = getPanchanga(solarDate, longitude, latitude, "geometric");

    const daybirth = tjd_ut < solarDay.set_jd;
    // Seven planetary eighths followed by an unruled eighth. At night
    // counting starts with the fifth lord from the sunrise weekday.
    const spans = calculateKalavelas(
        solarDay.rise_jd,
        solarDay.set_jd,
        nextSunrise,
        solarDate.weekday % 7
    );
    const segments = daybirth ? spans.day_kalavelas : spans.night_kalavelas;
    const ascendants = new Map<number, number>();
    function ascendantAt(jd: number) {
        const cached = ascendants.get(jd);
        if (cached !== undefined) return cached;
        const degree = swe.swe_houses_ex(
            jd,
            swe.SEFLG_SIDEREAL,
            latitude,
            longitude,
            "P"
        ).ascmc[0];
        ascendants.set(jd, degree);
        return degree;
    }
    const kalavelas = (Object.keys(segments) as KalavelasEn[]).map(name => {
        const { start, end } = segments[name];
        const at = (jd: number) =>
            new Planet(
                name,
                [ascendantAt(jd)],
                [],
                planets.Ascendant.rasi.rasi_num
            );
        const begin = at(start);
        planets[name] = begin;
        return { name, begin, end: at(end), startJD: start, endJD: end };
    });

    return {
        panchanga,
        julianDay: tjd_ut,
        angles: ascmc,
        node,
        timeBasis,
        kalavelas,
        solarDate,
        precedingSunrise: solarDay.rise_jd,
        solarDaySunset: solarDay.set_jd,
        nextSunrise,
        datetime,
        planets,
        daybirth,
    };
}

export type KundliData = Awaited<ReturnType<typeof Kundli>>;
