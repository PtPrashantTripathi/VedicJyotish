import type { KundliData } from "src/backend/services/Kundli";

const contributors = [
    "Sun",
    "Moon",
    "Mars",
    "Mercury",
    "Jupiter",
    "Venus",
    "Saturn",
    "Ascendant",
] as const;

// Classical unreduced bindu offsets, in contributor order. Houses are counted inclusively.
// Reference: Brihat Jataka IX and BPHS Ashtakavarga chapters.
const binduHouses = {
    Sun: [
        [1, 2, 4, 7, 8, 9, 10, 11],
        [3, 6, 10, 11],
        [1, 2, 4, 7, 8, 9, 10, 11],
        [3, 5, 6, 9, 10, 11, 12],
        [5, 6, 9, 11],
        [6, 7, 12],
        [1, 2, 4, 7, 8, 9, 10, 11],
        [3, 4, 6, 10, 11, 12],
    ],
    Moon: [
        [3, 6, 7, 8, 10, 11],
        [1, 3, 6, 7, 10, 11],
        [2, 3, 5, 6, 9, 10, 11],
        [1, 3, 4, 5, 7, 8, 10, 11],
        [1, 4, 7, 8, 10, 11, 12],
        [3, 4, 5, 7, 9, 10, 11],
        [3, 5, 6, 11],
        [3, 6, 10, 11],
    ],
    Mars: [
        [3, 5, 6, 10, 11],
        [3, 6, 11],
        [1, 2, 4, 7, 8, 10, 11],
        [3, 5, 6, 11],
        [6, 10, 11, 12],
        [6, 8, 11, 12],
        [1, 4, 7, 8, 9, 10, 11],
        [1, 3, 6, 10, 11],
    ],
    Mercury: [
        [5, 6, 9, 11, 12],
        [2, 4, 6, 8, 10, 11],
        [1, 2, 4, 7, 8, 9, 10, 11],
        [1, 3, 5, 6, 9, 10, 11, 12],
        [6, 8, 11, 12],
        [1, 2, 3, 4, 5, 8, 9, 11],
        [1, 2, 4, 7, 8, 9, 10, 11],
        [1, 2, 4, 6, 8, 10, 11],
    ],
    Jupiter: [
        [1, 2, 3, 4, 7, 8, 9, 10, 11],
        [2, 5, 7, 9, 11],
        [1, 2, 4, 7, 8, 10, 11],
        [1, 2, 4, 5, 6, 9, 10, 11],
        [1, 2, 3, 4, 7, 8, 10, 11],
        [2, 5, 6, 9, 10, 11],
        [3, 5, 6, 12],
        [1, 2, 4, 5, 6, 7, 9, 10, 11],
    ],
    Venus: [
        [8, 11, 12],
        [1, 2, 3, 4, 5, 8, 9, 11, 12],
        [3, 5, 6, 9, 11, 12],
        [3, 5, 6, 9, 11],
        [5, 8, 9, 10, 11],
        [1, 2, 3, 4, 5, 8, 9, 10, 11],
        [3, 4, 5, 8, 9, 10, 11],
        [1, 2, 3, 4, 5, 8, 9, 11],
    ],
    Saturn: [
        [1, 2, 4, 7, 8, 10, 11],
        [3, 6, 11],
        [3, 5, 6, 10, 11, 12],
        [6, 8, 9, 10, 11, 12],
        [5, 6, 11, 12],
        [6, 11, 12],
        [3, 5, 6, 11],
        [1, 3, 4, 6, 10, 11],
    ],
    Ascendant: [
        [3, 4, 6, 10, 11, 12],
        [3, 6, 10, 11, 12],
        [1, 3, 6, 10, 11],
        [1, 2, 4, 6, 8, 10, 11],
        [1, 2, 4, 5, 6, 7, 9, 10, 11],
        [1, 2, 3, 4, 5, 8, 9],
        [1, 3, 4, 6, 10, 11],
        [3, 6, 10, 11],
    ],
};

const signWeights = [7, 10, 8, 4, 10, 5, 7, 8, 9, 5, 11, 12];
const planetWeights = [5, 5, 8, 5, 10, 7, 5];
const sharedRulers = [
    [0, 7],
    [1, 6],
    [2, 5],
    [8, 11],
    [9, 10],
];

function reduceTrines(points: number[]) {
    const reduced = points.slice();
    for (let element = 0; element < 4; element++) {
        const signs = [element, element + 4, element + 8];
        const values = signs.map(sign => points[sign]);
        const zeros = values.filter(value => value === 0).length;
        const minimum = Math.min(...values);
        signs.forEach(sign => {
            reduced[sign] = zeros >= 2 ? 0 : points[sign] - minimum;
        });
    }
    return reduced;
}

function reduceSharedRulers(points: number[], occupied: Set<number>) {
    const reduced = points.slice();
    for (const [left, right] of sharedRulers) {
        if (!points[left] || !points[right]) continue;
        if (occupied.has(left) && occupied.has(right)) continue;
        if (!occupied.has(left) && !occupied.has(right)) {
            const value =
                points[left] === points[right]
                    ? 0
                    : Math.min(points[left], points[right]);
            reduced[left] = value;
            reduced[right] = value;
        } else {
            const [filled, empty] = occupied.has(left)
                ? [left, right]
                : [right, left];
            reduced[empty] = Math.max(0, points[empty] - points[filled]);
        }
    }
    return reduced;
}

export function getKundliAshtakavarga(planets: KundliData["planets"]) {
    const grahaSigns = contributors
        .slice(0, 7)
        .map(planet => planets[planet].rasi.rasi_num - 1);
    const occupied = new Set([
        ...grahaSigns,
        planets.Ascendant.rasi.rasi_num - 1,
    ]);
    const sarva = Array<number>(12).fill(0);
    const rows = contributors.map(planet => {
        const points = Array<number>(12).fill(0);
        const prastara = contributors.map((contributor, index) => {
            const from = planets[contributor].rasi.rasi_num - 1;
            const bindus = Array<number>(12).fill(0);
            for (const offset of binduHouses[planet][index]) {
                const sign = (from + offset - 1) % 12;
                bindus[sign] = 1;
                points[sign]++;
            }
            return { contributor, bindus };
        });
        if (planet !== "Ascendant") {
            points.forEach((pointsInSign, sign) => {
                sarva[sign] += pointsInSign;
            });
        }
        const trikona = reduceTrines(points);
        const ekadhipatya = reduceSharedRulers(trikona, occupied);
        const rashiPinda = ekadhipatya.reduce(
            (sum, points, sign) => sum + points * signWeights[sign],
            0
        );
        const grahaPinda = grahaSigns.reduce(
            (sum, sign, index) =>
                sum + ekadhipatya[sign] * planetWeights[index],
            0
        );
        return {
            planet,
            points,
            prastara,
            trikona,
            ekadhipatya,
            rashiPinda,
            grahaPinda,
        };
    });
    return { sarva, rows };
}
