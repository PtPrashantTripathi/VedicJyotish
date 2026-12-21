import type { DateTime } from "luxon";
import { getHouse, HouseDetails } from "src/backend/services/constants/Houses";
import { getKarana } from "src/backend/services/constants/Karana";
import {
    getNakshatra,
    type Nakshatra,
} from "src/backend/services/constants/Nakshatra";
import type { Planet } from "src/backend/services/constants/Planet";
import { getRasi } from "src/backend/services/constants/Rasi";
import { getTithi } from "src/backend/services/constants/Tithi";
import { getYoga } from "src/backend/services/constants/Yoga";
import {
    getKundliPlanetIds,
    type KundliData,
} from "src/backend/services/Kundli";
import { getKundliVarga } from "src/backend/services/KundliVargas";
import { MOD360 } from "src/backend/services/utils";

export const classical = [
    "Sun",
    "Moon",
    "Mars",
    "Mercury",
    "Jupiter",
    "Venus",
    "Saturn",
] as const;
type ClassicalPlanet = (typeof classical)[number];

const combustionLimits: Partial<
    Record<ClassicalPlanet, readonly [number, number]>
> = {
    Moon: [12, 12],
    Mars: [17, 8],
    Mercury: [14, 12],
    Jupiter: [11, 11],
    Venus: [10, 8],
    Saturn: [16, 16],
};

export function separation(first: number, second: number) {
    const distance = MOD360(first - second);
    return Math.min(distance, 360 - distance);
}

export function nakshatraPada(nakshatra: Nakshatra) {
    return Math.min(4, Math.floor((nakshatra.degree * 3) / 10) + 1);
}

function dignity(planet: Planet, rasi = planet.rasi) {
    const sign = rasi.name.english;
    if (planet.exaltation === sign) return "Exalted";
    if (planet.debilitation === sign) return "Debilitated";
    if (planet.own_sign?.includes(sign)) return "Own sign";
    if (planet.friend?.includes(rasi.lord)) return "Friendly sign";
    if (planet.enemy?.includes(rasi.lord)) return "Enemy sign";
    return planet.neutral?.includes(rasi.lord) ? "Neutral sign" : "—";
}

export function getPlanetDetails(planets: KundliData["planets"]) {
    return Object.values(planets).map(planet => {
        const name = planet.name.english;
        const limits = combustionLimits[name as ClassicalPlanet];
        return {
            planet,
            pada: nakshatraPada(planet.nakshatra),
            dignity: dignity(planet),
            combust: limits
                ? separation(planet.degree, planets.Sun.degree) <=
                  limits[Number(planet.motion === "Vakri")]
                : undefined,
            vargottama:
                getKundliVarga(planet.degree, 9).rasi_num ===
                planet.rasi.rasi_num,
            aspects: classical.filter(
                source => source !== name && planets[source].isAspecting(planet)
            ),
        };
    });
}

export function getNatalPanchang(data: KundliData) {
    const { Sun, Moon } = data.planets;
    return {
        tithi: getTithi(Sun.degree, Moon.degree),
        nakshatra: Moon.nakshatra,
        karana: getKarana(Sun.degree, Moon.degree),
        yoga: getYoga(Sun.degree, Moon.degree),
    };
}

export function getKundliHouses({ planets }: KundliData) {
    const lagna = planets.Ascendant.rasi.rasi_num;
    return Object.values(HouseDetails).map(house => {
        const sign = getRasi((lagna + house.num - 2) * 30);
        const lord = planets[sign.lord];
        const aspects = classical.filter(source =>
            planets[source].aspect?.includes(
                getHouse(sign.rasi_num, planets[source].rasi.rasi_num).num
            )
        );

        // Sign-lord counting, with the tenth-from-result rule for same/opposite padas.
        const distance = MOD360((lord.rasi.rasi_num - sign.rasi_num) * 30);
        const pada = MOD360((lord.rasi.rasi_num - 1) * 30 + distance);
        const arudha = getRasi(pada + (distance % 90 === 0 ? 270 : 0));

        return {
            house,
            sign,
            lord,
            lordDignity: dignity(lord),
            occupants: Object.values(planets).filter(
                planet =>
                    planet.house.num === house.num &&
                    (planet.type === "Saptagraha" ||
                        planet.type === "Chhayagraha")
            ),
            aspects,
            arudha,
        };
    });
}

export const chalitSystems = [
    { id: "P", label: "Placidus", centered: false },
    { id: "E", label: "Equal (Ascendant at start)", centered: false },
    { id: "S", label: "Sripati (midpoints)", centered: true },
] as const;

export function getChalit(
    data: KundliData,
    system: (typeof chalitSystems)[number],
    latitude: number,
    longitude: number
) {
    const { cusps } = swe.swe_houses_ex(
        data.julianDay,
        swe.SEFLG_SIDEREAL,
        latitude,
        longitude,
        system.id
    );
    const points = cusps.slice(1, 13);
    const starts = points.map((point, index) => {
        const previous = points[(index + 11) % 12];
        return system.centered
            ? MOD360(previous + MOD360(point - previous) / 2)
            : point;
    });
    return Object.values(data.planets)
        .filter(planet => ["Saptagraha", "Chhayagraha"].includes(planet.type))
        .map(planet => ({
            planet,
            house:
                starts.findIndex(
                    (start, index) =>
                        MOD360(planet.degree - start) <
                        MOD360(starts[(index + 1) % 12] - start)
                ) + 1,
        }));
}

export function getCharaKarakas(
    planets: KundliData["planets"],
    includeRahu: boolean
) {
    const bodies = includeRahu ? [...classical, "Rahu" as const] : classical;
    const roles = [
        "Atma",
        "Amatya",
        "Bhratri",
        "Matri",
        ...(includeRahu ? ["Pitri"] : []),
        "Putra",
        "Gnati",
        "Dara",
    ];
    return bodies
        .map(planet => ({
            planet,
            degree:
                planet === "Rahu"
                    ? 30 - planets.Rahu.rasi.degree
                    : planets[planet].rasi.degree,
        }))
        .sort((a, b) => b.degree - a.degree)
        .map((row, index) => ({ ...row, role: roles[index] }));
}

export function getSpecialLagnas(data: KundliData) {
    const sunrise = data.precedingSunrise;
    if (
        !Number.isFinite(sunrise) ||
        data.julianDay - sunrise >= 1 ||
        sunrise > data.julianDay
    )
        return [];
    const sun = swe.swe_calc_ut(
        sunrise,
        swe.SE_SUN,
        swe.SEFLG_SWIEPH | swe.SEFLG_SIDEREAL
    )[0];
    const minutes = (data.julianDay - sunrise) * 1440;
    return [
        { label: "Bhava Lagna", longitude: MOD360(sun + (minutes / 120) * 30) },
        { label: "Hora Lagna", longitude: MOD360(sun + (minutes / 60) * 30) },
        { label: "Ghati Lagna", longitude: MOD360(sun + (minutes / 24) * 30) },
    ];
}

const taraNames = [
    "Janma",
    "Sampat",
    "Vipat",
    "Kshema",
    "Pratyari",
    "Sadhaka",
    "Naidhana",
    "Mitra",
    "Parama Mitra",
];

export function getNakshatraTara(birth: Nakshatra, target: Nakshatra) {
    const step = (target.nakshatra_num - birth.nakshatra_num + 27) % 9;
    return { number: step + 1, name: taraNames[step] };
}

export function getKundliTransits(datetime: DateTime<true>, data: KundliData) {
    const utc = datetime.toUTC();
    const jd = swe.swe_utc_to_jd(
        utc.year,
        utc.month,
        utc.day,
        utc.hour,
        utc.minute,
        utc.second,
        swe.SE_GREG_CAL
    )[1];
    const flags = swe.SEFLG_SWIEPH | swe.SEFLG_SIDEREAL | swe.SEFLG_SPEED;
    swe.swe_set_sid_mode(swe.SE_SIDM_LAHIRI, 0, 0);
    const rows = [...getKundliPlanetIds(data.node)].map(([name, id]) => {
        const coordinates = swe.swe_calc_ut(jd, id, flags);
        return {
            name,
            degree: coordinates[0],
            motion: coordinates[3] < 0 ? "Vakri" : "Margi",
        };
    });
    const rahu = rows.find(row => row.name === "Rahu");
    if (rahu)
        rows.push({ ...rahu, name: "Ketu", degree: MOD360(rahu.degree + 180) });

    return rows.map(row => {
        const sign = getRasi(row.degree);
        const nakshatra = getNakshatra(row.degree);
        return {
            ...row,
            sign,
            nakshatra,
            fromLagna: getHouse(
                sign.rasi_num,
                data.planets.Ascendant.rasi.rasi_num
            ).num,
            fromMoon: getHouse(sign.rasi_num, data.planets.Moon.rasi.rasi_num)
                .num,
        };
    });
}
