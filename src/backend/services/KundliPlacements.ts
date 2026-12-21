import { getHouse } from "src/backend/services/constants/Houses";
import type {
    NavagrahaEn,
    Planet,
    SaptagrahaEn as Graha,
} from "src/backend/services/constants/Planet";
import { getRasi, type Rasi } from "src/backend/services/constants/Rasi";
import type { KundliData } from "src/backend/services/Kundli";
import {
    getKundliVarga,
    type KundliVarga,
} from "src/backend/services/KundliVargas";

export const classical = [
    "Sun",
    "Moon",
    "Mars",
    "Mercury",
    "Jupiter",
    "Venus",
    "Saturn",
] as const;
export const navagrahas = [...classical, "Rahu", "Ketu"] as const;
// D1 intervals are half-open and measured from 0° Aries.
export const moolatrikona: Record<Graha, [number, number]> = {
    Sun: [120, 140],
    Moon: [33, 60],
    Mars: [0, 12],
    Mercury: [165, 170],
    Jupiter: [240, 250],
    Venus: [180, 195],
    Saturn: [300, 320],
};

export function relationScore(
    planet: Planet,
    sign: Rasi,
    planets: KundliData["planets"]
) {
    const { lord } = sign;
    if (lord === planet.name.english) return 5;
    const natural = planet.friend?.includes(lord)
        ? 1
        : planet.enemy?.includes(lord)
          ? -1
          : 0;
    const relative = getHouse(
        planets[lord].rasi.rasi_num,
        planet.rasi.rasi_num
    ).num;
    return natural + ([2, 3, 4, 10, 11, 12].includes(relative) ? 1 : -1) + 2;
}

export function dignity(
    planet: Planet,
    planets: KundliData["planets"],
    sign = planet.rasi,
    natal = true
) {
    const name = planet.name.english;
    if (planet.type !== "Saptagraha" && planet.type !== "Chhayagraha")
        return "—";
    if (natal && planet.type === "Saptagraha") {
        const [start, end] = moolatrikona[name as Graha];
        if (planet.degree >= start && planet.degree < end)
            return "Moolatrikona";
    }
    const exalted =
        name === "Rahu"
            ? "Taurus"
            : name === "Ketu"
              ? "Scorpio"
              : planet.exaltation;
    const fallen =
        name === "Rahu"
            ? "Scorpio"
            : name === "Ketu"
              ? "Taurus"
              : planet.debilitation;
    if (exalted === sign.name.english) return "Exalted";
    if (fallen === sign.name.english) return "Debilitated";
    return ["Great Enemy", "Enemy", "Neutral", "Friend", "Great Friend", "Own"][
        relationScore(planet, sign, planets)
    ];
}
export function aspecting(
    planets: KundliData["planets"],
    target: Rasi,
    division: KundliVarga = 1
) {
    return navagrahas.filter(name => {
        const from = getKundliVarga(planets[name].degree, division);
        return planets[name].aspect?.includes(
            getHouse(target.rasi_num, from.rasi_num).num
        );
    });
}

export function vargaChart(data: KundliData, division: KundliVarga) {
    const planets = data.planets;
    const lagna = getKundliVarga(planets.Ascendant.degree, division);
    const positions = (["Ascendant", ...navagrahas, "Gulika"] as const).map(
        name => {
            const sign = getKundliVarga(planets[name].degree, division);
            return {
                name,
                sign,
                house: getHouse(sign.rasi_num, lagna.rasi_num).num,
                dignity: dignity(planets[name], planets, sign, division === 1),
                aspects: aspecting(planets, sign, division),
            };
        }
    );
    const houses = Array.from({ length: 12 }, (_, i) => {
        const sign = getRasi((lagna.rasi_num - 1 + i) * 30);
        return {
            house: i + 1,
            sign,
            aspects: aspecting(planets, sign, division),
            occupants: positions
                .filter(row => row.house === i + 1 && row.name !== "Ascendant")
                .map(row => row.name),
        };
    });
    return {
        positions,
        houses,
        lagna,
        lordDignity: positions.find(row => row.name === lagna.lord)!.dignity,
    };
}

export function outerHouses(planet: Planet, ascendant: Planet) {
    const house = (d: KundliVarga) =>
        getHouse(
            getKundliVarga(planet.degree, d).rasi_num,
            getKundliVarga(ascendant.degree, d).rasi_num
        ).num;
    return { d9: house(9), d10: house(10) };
}

// Sign rows from Aries to Pisces. Columns follow the weekday order, then the nodes.
// The one-degree interval is centered on the listed degree.
const sensitiveDegrees = [
    [20, 26, 19, 15, 19, 28, 10, 14, 8],
    [9, 12, 28, 14, 29, 15, 4, 13, 18],
    [12, 13, 25, 13, 12, 11, 7, 12, 20],
    [6, 25, 23, 12, 27, 17, 9, 11, 10],
    [8, 24, 29, 8, 6, 10, 12, 24, 21],
    [24, 11, 28, 18, 4, 13, 16, 23, 22],
    [16, 26, 14, 20, 13, 4, 3, 22, 23],
    [17, 14, 21, 10, 10, 6, 18, 21, 24],
    [22, 13, 2, 21, 17, 27, 28, 10, 11],
    [2, 25, 15, 22, 11, 12, 14, 20, 12],
    [3, 5, 11, 7, 15, 29, 13, 18, 13],
    [23, 12, 6, 5, 28, 19, 15, 8, 14],
];
export function mrityuBhaga(planet: Planet) {
    const index = navagrahas.indexOf(planet.name.english as NavagrahaEn);
    if (index < 0) return;
    const degree = sensitiveDegrees[planet.rasi.rasi_num - 1][index];
    const orb = planet.rasi.degree - degree;
    return { degree, orb, inside: Math.abs(orb) <= 0.5 };
}
