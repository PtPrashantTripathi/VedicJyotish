import type { DateTime } from "luxon";
import { getHouse, HouseDetails } from "src/backend/services/constants/Houses";
import { getKarana } from "src/backend/services/constants/Karana";
import {
    getNakshatra,
    type Nakshatra,
} from "src/backend/services/constants/Nakshatra";
import { getRasi, type RasiNumber } from "src/backend/services/constants/Rasi";
import { getTithi, type TithiEn } from "src/backend/services/constants/Tithi";
import { getYoga } from "src/backend/services/constants/Yoga";
import { Kundli, type KundliData } from "src/backend/services/Kundli";
import {
    aspecting,
    classical,
    dignity,
    mrityuBhaga,
    outerHouses,
} from "src/backend/services/KundliPlacements";
import { getKundliVarga } from "src/backend/services/KundliVargas";
import { MOD360 } from "src/backend/services/utils";

export { classical };
type ClassicalPlanet = (typeof classical)[number];

const combustionLimits: Partial<
    Record<ClassicalPlanet, readonly [number, number]>
> = {
    Moon: [12, 12],
    Mars: [17, 8],
    Mercury: [14, 12],
    Jupiter: [11, 11],
    Venus: [10, 8],
    Saturn: [15, 15],
};

export function separation(first: number, second: number) {
    const distance = MOD360(first - second);
    return Math.min(distance, 360 - distance);
}

export function nakshatraPada(nakshatra: Nakshatra) {
    return Math.min(4, Math.floor((nakshatra.degree * 3) / 10) + 1);
}

export function getPlanetDetails(planets: KundliData["planets"]) {
    return Object.values(planets).map(planet => {
        const name = planet.name.english;
        const limits = combustionLimits[name as ClassicalPlanet];
        return {
            planet,
            pada: nakshatraPada(planet.nakshatra),
            dignity: dignity(planet, planets),
            mrityu: mrityuBhaga(planet),
            combust: limits
                ? separation(planet.degree, planets.Sun.degree) <=
                  limits[Number(planet.motion === "Vakri")]
                : undefined,
            vargottama:
                getKundliVarga(planet.degree, 9).rasi_num ===
                planet.rasi.rasi_num,
            aspects: aspecting(planets, planet.rasi),
        };
    });
}

export function getNatalPanchang(data: KundliData) {
    const { Sun, Moon } = data.planets;
    const karana = getKarana(Sun.degree, Moon.degree);
    return {
        tithi: getTithi(Sun.degree, Moon.degree),
        nakshatra: Moon.nakshatra,
        karana,
        karanaType: ["Sakuni", "Catuspada", "Naga", "Kimstughna"].includes(
            karana.name.english
        )
            ? "Fixed"
            : "Movable",
        yoga: getYoga(Sun.degree, Moon.degree),
    };
}

export function getKundliHouses({ planets }: KundliData) {
    const lagna = planets.Ascendant.rasi.rasi_num;
    return Object.values(HouseDetails).map(house => {
        const sign = getRasi((lagna + house.num - 2) * 30);
        const lord = planets[sign.lord];
        const aspects = aspecting(planets, sign);

        // Sign-lord counting, with the tenth-from-result rule for same/opposite padas.
        const distance = MOD360((lord.rasi.rasi_num - sign.rasi_num) * 30);
        const pada = MOD360((lord.rasi.rasi_num - 1) * 30 + distance);
        const arudha = getRasi(pada + (distance % 90 === 0 ? 270 : 0));

        return {
            house,
            sign,
            lord,
            lordDignity: dignity(lord, planets),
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
    { id: "E", label: "Equal (Ascendant at center)", centered: true },
    { id: "S", label: "Sripati (midpoints)", centered: true },
] as const;

export function getChalit(
    data: KundliData,
    system: (typeof chalitSystems)[number],
    latitude: number,
    longitude: number
) {
    // Sripati places Porphyry cusps at the centers. Swiss system S already returns boundaries.
    const { cusps } = swe.swe_houses_ex(
        data.julianDay,
        swe.SEFLG_SIDEREAL,
        latitude,
        longitude,
        system.id === "S" ? "O" : system.id
    );
    const points = cusps.slice(1, 13);
    const starts = points.map((point, index) => {
        const previous = points[(index + 11) % 12];
        return system.centered
            ? MOD360(previous + MOD360(point - previous) / 2)
            : point;
    });
    const houses = starts.map((start, i) => {
        const end = starts[(i + 1) % 12],
            middle = system.centered
                ? points[i]
                : MOD360(start + MOD360(end - start) / 2);
        return {
            house: i + 1,
            start,
            middle,
            end,
            sign: getRasi(system.centered ? middle : start),
        };
    });
    const placements = Object.values(data.planets)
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
    return { houses, placements };
}

export type KarakaMode = "seven" | "sevenRahu" | "eight";

export function getCharaKarakas(
    planets: KundliData["planets"],
    mode: KarakaMode
) {
    const bodies =
        mode !== "seven" ? [...classical, "Rahu" as const] : classical;
    const roles = [
        "Atma",
        "Amatya",
        "Bhratri",
        "Matri",
        "Putra",
        ...(mode === "eight"
            ? ["Pitri"]
            : mode === "sevenRahu"
              ? ["Unassigned"]
              : []),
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

export type DagdhaMethod = "kundli" | "shoonya";
export const defaultDagdhaMethod: DagdhaMethod = "kundli";

// Both pakshas share the same signs. Preserve the order observed in
// ParasharaGyanJyoti exports (kundli). See docs/kundli-calculations.md.
const dagdhaByTithi: Record<
    TithiEn,
    Record<DagdhaMethod, readonly RasiNumber[]>
> = {
    Pratipada: { kundli: [7, 2], shoonya: [7, 10] },
    Dvitiya: { kundli: [9, 3], shoonya: [9, 12] },
    Tritiya: { kundli: [10, 4], shoonya: [5, 10] },
    Chaturthi: { kundli: [11, 5], shoonya: [2, 11] },
    Panchami: { kundli: [12, 6], shoonya: [3, 6] },
    Shashthi: { kundli: [1, 7], shoonya: [1, 5] },
    Saptami: { kundli: [2, 8], shoonya: [4, 9] },
    Ashtami: { kundli: [3, 9], shoonya: [3, 6] },
    Navami: { kundli: [4, 10], shoonya: [5, 8] },
    Dasami: { kundli: [5, 11], shoonya: [5, 8] },
    Ekadasi: { kundli: [6, 12], shoonya: [9, 12] },
    Dwadasi: { kundli: [7, 1], shoonya: [7, 10] },
    Trayodasi: { kundli: [8, 2, 5], shoonya: [2, 5] },
    Chaturdasi: { kundli: [9, 3], shoonya: [3, 6, 9, 12] },
    Purnima: { kundli: [], shoonya: [] },
    Amavasya: { kundli: [], shoonya: [] },
};

export function getLagnaRoles(
    data: KundliData,
    method: DagdhaMethod = defaultDagdhaMethod
) {
    const sign = data.planets.Ascendant.rasi.rasi_num;
    const lords = (...houses: number[]) => [
        ...new Set(houses.map(h => getRasi((sign + h - 2) * 30).lord)),
    ];
    const tithi = getNatalPanchang(data).tithi.name.english;
    const badhakaHouse = [11, 9, 7][(sign - 1) % 3];
    return {
        karak: lords(5, 9, 1),
        marak: lords(7, 2),
        badhak: lords(badhakaHouse),
        badhakaHouse,
        dagdha: dagdhaByTithi[tithi][method].map(num =>
            getRasi((num - 1) * 30)
        ),
    };
}

export function getSpecialLagnas(
    data: KundliData,
    atmakaraka: ReturnType<
        typeof getCharaKarakas
    >[number]["planet"] = getCharaKarakas(data.planets, "seven")[0].planet
) {
    const sunrise = data.precedingSunrise;
    if (
        !Number.isFinite(sunrise) ||
        data.julianDay >= data.nextSunrise ||
        sunrise > data.julianDay
    )
        return [];
    const sun = swe.swe_calc_ut(
        sunrise,
        swe.SE_SUN,
        swe.SEFLG_SWIEPH | swe.SEFLG_SIDEREAL
    )[0];
    const minutes = (data.julianDay - sunrise) * 1440;
    const { Ascendant, Moon, Sun } = data.planets;
    const houses = getKundliHouses(data);
    const kala = {
        Sun: 30,
        Moon: 16,
        Mars: 6,
        Mercury: 8,
        Jupiter: 10,
        Venus: 12,
        Saturn: 1,
    };
    const ninth = (degree: number) => kala[getRasi(degree + 240).lord];
    const indu =
        Moon.degree + (ninth(Ascendant.degree) + ninth(Moon.degree) - 1) * 30;
    const hora = MOD360(sun + minutes / 2);
    const kl = getKundliVarga(data.planets[atmakaraka].degree, 9);
    function point(
        abbr: string,
        label: string,
        theme: string,
        longitude: number,
        signOnly = false
    ) {
        const sign = getRasi(longitude);
        return {
            abbr,
            label,
            theme,
            sign,
            longitude: signOnly ? undefined : MOD360(longitude),
            nakshatra: signOnly ? undefined : getNakshatra(MOD360(longitude)),
            house: getHouse(sign.rasi_num, Ascendant.rasi.rasi_num).num,
        };
    }
    return [
        point(
            "AL",
            "Arudha Lagna",
            "Public image",
            houses[0].arudha.range.start,
            true
        ),
        point("IL", "Indu Lagna", "Material resources", indu),
        point("HL", "Hora Lagna", "Income and resources", hora),
        point("GL", "Ghati Lagna", "Authority", sun + minutes * 1.25),
        point("BL", "Bhava Lagna", "Personal circumstances", sun + minutes / 4),
        point(
            "SL",
            "Sree Lagna",
            "Prosperity",
            Ascendant.degree + Moon.nakshatra.degree * 27
        ),
        point(
            "VL",
            "Varnada Lagna",
            "Profession and social role",
            Ascendant.degree + hora
        ),
        point(
            "PP",
            "Pranapada Lagna",
            "Vitality",
            Sun.degree +
                minutes * 5 +
                [0, 240, 120][(Sun.rasi.rasi_num - 1) % 3]
        ),
        point(
            "UL",
            "Upapada Lagna",
            "Partnership",
            houses[11].arudha.range.start,
            true
        ),
        point(
            "KL",
            "Karakamsa Lagna",
            "D9 placement of the Atmakaraka",
            kl.range.start + kl.degree
        ),
    ];
}

const taraThemes = [
    "Identity and sensitivity",
    "Resources and growth",
    "Obstacles and caution",
    "Protection and stability",
    "Delays and opposition",
    "Effort and completion",
    "Endings and release",
    "Friendship and help",
    "Strong support and cooperation",
];
const taraNames = [
    "Janma",
    "Sampat",
    "Vipat",
    "Kshema",
    "Pratyari",
    "Sadhaka",
    "Naidhana",
    "Mitra",
    "Param Mitra",
];

export function getNakshatraTara(birth: Nakshatra, target: Nakshatra) {
    const step = (target.nakshatra_num - birth.nakshatra_num + 27) % 9;
    return { number: step + 1, name: taraNames[step], theme: taraThemes[step] };
}

export function getKundliTransits(datetime: DateTime<true>, data: KundliData) {
    const transit = Kundli(
        datetime,
        data.panchanga.longitude,
        data.panchanga.latitude,
        0,
        data.node,
        data.timeBasis
    );
    return getKundliPositions(transit, data);
}

export function getKundliPositions(chart: KundliData, natal = chart) {
    const rows = getPlanetDetails(chart.planets)
        .filter(
            ({ planet }) =>
                ["Saptagraha", "Chhayagraha", "Bahyagraha"].includes(
                    planet.type
                ) || planet.name.english === "Gulika"
        )
        .map(row => {
            const { planet } = row;
            const sign = planet.rasi;
            return {
                ...row,
                name: planet.name.english,
                sign,
                nakshatra: planet.nakshatra,
                motion:
                    planet.type === "Kalavelas"
                        ? "Stationary"
                        : planet.motion === "Vakri"
                          ? "Retrograde"
                          : "Direct",
                outer:
                    planet.type === "Bahyagraha"
                        ? outerHouses(planet, chart.planets.Ascendant)
                        : undefined,
                fromLagna: getHouse(
                    sign.rasi_num,
                    natal.planets.Ascendant.rasi.rasi_num
                ).num,
                fromMoon: getHouse(
                    sign.rasi_num,
                    natal.planets.Moon.rasi.rasi_num
                ).num,
            };
        });
    return { rows, panchang: getNatalPanchang(chart) };
}
