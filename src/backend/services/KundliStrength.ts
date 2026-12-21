import type { SaptagrahaEn as Graha } from "src/backend/services/constants/Planet";
import type { Rasi } from "src/backend/services/constants/Rasi";
import {
    getKundliPlanetIds,
    type KundliData,
} from "src/backend/services/Kundli";
import {
    classical,
    getKundliHouses,
    separation,
} from "src/backend/services/KundliDetails";
import {
    moolatrikona,
    relationScore,
} from "src/backend/services/KundliPlacements";
import {
    getKundliVarga,
    type KundliVarga,
} from "src/backend/services/KundliVargas";
import { MOD360 } from "src/backend/services/utils";

const shadvargaWeights = [
    [1, 6],
    [2, 2],
    [3, 4],
    [9, 5],
    [12, 2],
    [30, 1],
] as const satisfies readonly (readonly [KundliVarga, number])[];
const deepExaltation = {
    Sun: 10,
    Moon: 33,
    Mars: 298,
    Mercury: 165,
    Jupiter: 95,
    Venus: 357,
    Saturn: 200,
};
const naturalOrder = [
    "Saturn",
    "Mars",
    "Mercury",
    "Jupiter",
    "Venus",
    "Moon",
    "Sun",
] as const;

const required: Record<Graha, number> = {
    Sun: 390,
    Moon: 360,
    Mars: 300,
    Mercury: 420,
    Jupiter: 390,
    Venus: 330,
    Saturn: 300,
};

const shodashaWeights = [
    [1, 3.5],
    [2, 1],
    [3, 1],
    [4, 0.5],
    [7, 0.5],
    [9, 3],
    [10, 0.5],
    [12, 0.5],
    [16, 2],
    [20, 0.5],
    [24, 0.5],
    [27, 0.5],
    [30, 1],
    [40, 0.5],
    [45, 0.5],
    [60, 4],
] as const;
function position(data: KundliData, name: Graha) {
    const { planets } = data;
    const planet = planets[name];
    const [start, end] = moolatrikona[name];
    const female = name === "Venus" || name === "Moon";
    const neutral = name === "Mercury" || name === "Saturn";
    // The temporary relationship is always taken from D1.
    const relation = (division: KundliVarga) =>
        relationScore(planet, getKundliVarga(planet.degree, division), planets);
    const score = (weights: readonly (readonly [KundliVarga, number])[]) =>
        weights.reduce(
            (sum, [division, weight]) =>
                sum +
                (weight * [5, 7, 10, 15, 18, 20][relation(division)]) / 20,
            0
        );
    const vimshopaka = score(shadvargaWeights);
    const shodasha = score(shodashaWeights);
    const grade =
        shodasha >= 15
            ? "Full"
            : shodasha >= 10
              ? "Medium"
              : shodasha >= 5
                ? "Low"
                : "Very low";
    const saptavargaja = ([1, 2, 3, 7, 9, 12, 30] as const).reduce(
        (sum, division) => {
            if (division === 1 && planet.degree >= start && planet.degree < end)
                return sum + 45;
            return sum + [1.875, 3.75, 7.5, 15, 22.5, 30][relation(division)];
        },
        0
    );
    const parity = (rasi: Rasi) =>
        (rasi.rasi_num % 2 === 0) === female ? 15 : 0;
    const parts = {
        uchcha: separation(planet.degree, deepExaltation[name] + 180) / 3,
        saptavargaja,
        ojayugma:
            parity(planet.rasi) + parity(getKundliVarga(planet.degree, 9)),
        kendradi: [60, 30, 15][(planet.house.num - 1) % 3],
        drekkana:
            Math.floor(planet.rasi.degree / 10) ===
            (female ? 2 : neutral ? 1 : 0)
                ? 15
                : 0,
    };
    return {
        shodasha,
        grade,
        vimshopaka,
        position: parts,
        sthana: sumParts(parts),
    };
}

const sumParts = (parts: Record<string, number>) =>
    Object.values(parts).reduce((sum, value) => sum + value, 0);

// BPHS chapter 26. Each interval is interpolated in the forward direction
// from the aspecting graha. Jupiter uses the single-degree subtraction reading.
const ordinary = [0, 0, 15, 45, 30, 0, 60, 45, 30, 15, 0, 0, 0];
const special: Partial<Record<Graha, number[]>> = {
    Mars: [0, 0, 15, 60, 30, 0, 60, 60, 30, 15, 0, 0, 0],
    Jupiter: [0, 0, 15, 45, 60, 0, 60, 45, 60, 15, 0, 0, 0],
    Saturn: [0, 0, 60, 45, 30, 0, 60, 45, 30, 60, 0, 0, 0],
};

export function aspectStrength(source: Graha, arc: number) {
    const x = MOD360(arc);
    const segment = Math.floor(x / 30);
    const degrees = x % 30;
    if (source === "Jupiter" && (segment === 4 || segment === 8))
        return 60 - degrees;
    const knots = special[source] ?? ordinary;
    return (
        knots[segment] + ((knots[segment + 1] - knots[segment]) * degrees) / 30
    );
}

function nature({ planets }: KundliData) {
    const waxing = MOD360(planets.Moon.degree - planets.Sun.degree) < 180;
    const afflicted = classical.some(
        name =>
            (["Sun", "Mars", "Saturn"].includes(name) ||
                (name === "Moon" && !waxing)) &&
            planets[name].rasi.rasi_num === planets.Mercury.rasi.rasi_num
    );
    return {
        Sun: -1,
        Moon: waxing ? 1 : -1,
        Mars: -1,
        Mercury: afflicted ? -1 : 1,
        Jupiter: 1,
        Venus: 1,
        Saturn: -1,
    };
}

function drik(
    data: KundliData,
    target: number,
    signs: ReturnType<typeof nature>
) {
    return classical.reduce((sum, name) => {
        const weight = name === "Mercury" || name === "Jupiter" ? 1 : 0.25;
        return (
            sum +
            signs[name] *
                weight *
                aspectStrength(name, target - data.planets[name].degree)
        );
    }, 0);
}

function timeFactors(data: KundliData) {
    const {
        julianDay: jd,
        precedingSunrise: rise,
        solarDaySunset: set,
        nextSunrise,
        daybirth,
        panchanga,
    } = data;
    const fraction = daybirth
        ? (jd - rise) / (set - rise)
        : (jd - set) / (nextSunrise - set);
    const third = Math.min(2, Math.floor(fraction * 3));
    const tribhaga = (
        daybirth ? ["Mercury", "Sun", "Saturn"] : ["Moon", "Venus", "Mars"]
    )[third];
    const hour = Math.min(
        23,
        Math.floor(((jd - rise) * 24) / (nextSunrise - rise))
    );
    const date = data.solarDate;
    const day = date.weekday % 7;
    // Elapsed days at the start of 1 January 1860, Gregorian JDN 2400411.
    const ahargana =
        714404108572 +
        swe.swe_julday(date.year, date.month, date.day, 12, swe.SE_GREG_CAL) -
        2400411;
    const lords = {
        varsha: classical[(Math.floor(ahargana / 360) * 3) % 7],
        masa: classical[(Math.floor(ahargana / 30) * 2) % 7],
        dina: classical[day],
        hora: classical[(day + hour * 5) % 7],
        tribhaga,
    };
    const apparentDay =
        jd + 0.5 + panchanga.longitude / 360 + swe.swe_time_equ(jd);
    const unnata = separation(360 * (apparentDay % 1), 0) / 3;
    const phase =
        separation(data.planets.Sun.degree, data.planets.Moon.degree) / 3;
    return { lords, unnata, phase };
}

function temporal(
    name: Graha,
    benefic: boolean,
    ayana: number,
    { lords, unnata, phase }: ReturnType<typeof timeFactors>
) {
    return {
        nathonnata:
            name === "Mercury"
                ? 60
                : ["Moon", "Mars", "Saturn"].includes(name)
                  ? 60 - unnata
                  : unnata,
        paksha: benefic ? phase : 60 - phase,
        tribhaga: name === "Jupiter" || name === lords.tribhaga ? 60 : 0,
        varsha: name === lords.varsha ? 15 : 0,
        masa: name === lords.masa ? 30 : 0,
        dina: name === lords.dina ? 45 : 0,
        hora: name === lords.hora ? 60 : 0,
        ayana,
        yuddha: 0,
    };
}

// Project tropical longitude onto the equator without ecliptic latitude.
// The Sun and Moon contribute once here and once in Cheshta.
function ayanaStrength(name: Graha, longitude: number, obliquity: number) {
    const rad = Math.PI / 180;
    const declination =
        Math.asin(Math.sin(obliquity * rad) * Math.sin(longitude * rad)) / rad;
    const signed =
        name === "Mercury"
            ? Math.abs(declination)
            : name === "Moon" || name === "Saturn"
              ? -declination
              : declination;
    return 30 + (30 * signed) / obliquity;
}

function motion(jd: number) {
    const flags = swe.SEFLG_SWIEPH;
    const ids = getKundliPlanetIds();
    const obliquity = swe.swe_calc_ut(jd, swe.SE_ECL_NUT, flags)[0];
    const sun = swe.swe_calc_ut(jd, swe.SE_SUN, flags);
    const tt = jd + swe.swe_deltat(jd);
    const meanSun = MOD360(
        swe.swe_get_orbital_elements(tt, swe.SE_EARTH, flags)[9] + 180
    );

    function measures(name: Graha, phase: number) {
        const id = ids.get(name)!;
        const longitude = swe.swe_calc_ut(jd, id, flags)[0];
        const ayana = ayanaStrength(name, longitude, obliquity);
        if (name === "Sun") return { ayana, cheshta: ayana };
        if (name === "Moon") return { ayana, cheshta: phase };
        // Swiss heliocentric variant. Mercury and Venus exchange the roles
        // of the Sun and the planet. Always bisect the shorter arc.
        const helio = swe.swe_calc_ut(jd, id, flags | swe.SEFLG_HELCTR)[0];
        const inner = name === "Mercury" || name === "Venus";
        const origin = inner ? sun[0] : helio;
        const midpoint = origin + (MOD360(longitude - origin + 180) - 180) / 2;
        return {
            ayana,
            cheshta: separation(inner ? helio : meanSun, midpoint) / 3,
        };
    }
    return { sun, measures };
}

function ranked<T extends { total: number; required: number }>(rows: T[]) {
    const ratios = rows.map(row => row.total / row.required);
    return rows.map((row, i) => ({
        ...row,
        ratio: ratios[i],
        rupas: row.total / 60,
        rank: 1 + ratios.filter(value => value > ratios[i]).length,
        status:
            row.total === row.required
                ? "At minimum"
                : row.total > row.required
                  ? "Above"
                  : "Below",
    }));
}

export function getKundliStrength(data: KundliData) {
    const { planets, angles, julianDay } = data;
    const weakestDirection = {
        Sun: angles[1] + 180,
        Moon: angles[1],
        Mars: angles[1] + 180,
        Mercury: angles[0] + 180,
        Jupiter: angles[0] + 180,
        Venus: angles[1],
        Saturn: angles[0],
    };
    const time = timeFactors(data);
    const signs = nature(data);
    const { sun, measures } = motion(julianDay);
    const base = classical.map(name => {
        const placement = position(data, name);
        const { ayana, cheshta } = measures(name, time.phase);
        const temporalParts = temporal(name, signs[name] > 0, ayana, time);
        const dig =
            separation(planets[name].degree, weakestDirection[name]) / 3;
        const kala = sumParts(temporalParts);
        const naisargika = ((naturalOrder.indexOf(name) + 1) * 60) / 7;
        const aspect = drik(data, planets[name].degree, signs);
        const total =
            placement.sthana + dig + kala + cheshta + naisargika + aspect;
        const ishta = (placement.position.uchcha + cheshta) / 2;
        return {
            name,
            ...placement,
            dig,
            kala,
            temporal: temporalParts,
            cheshta,
            naisargika,
            drik: aspect,
            total,
            required: required[name],
            ishta,
            kashta: 60 - ishta,
        };
    });

    // Each pair uses unadjusted totals so a multi-planet conjunction is
    // independent of iteration order. Only Mars through Saturn can fight.
    const contenders = base.filter(
        row => row.name !== "Sun" && row.name !== "Moon"
    );
    const wars = [];
    for (const [index, first] of contenders.entries()) {
        for (const second of contenders.slice(index + 1)) {
            const a = planets[first.name];
            const b = planets[second.name];
            if (
                separation(a.degree, b.degree) >= 1 ||
                a.latitude === b.latitude
            )
                continue;
            const [winner, loser] =
                a.latitude > b.latitude ? [first, second] : [second, first];
            const points = Math.abs(first.total - second.total);
            winner.temporal.yuddha += points;
            loser.temporal.yuddha -= points;
            wars.push({ winner: winner.name, loser: loser.name, points });
        }
    }
    const grahas = ranked(
        base.map(row => ({
            ...row,
            kala: row.kala + row.temporal.yuddha,
            total: row.total + row.temporal.yuddha,
        }))
    );
    const altitude = swe.swe_azalt(
        julianDay,
        swe.SE_ECL2HOR,
        [data.panchanga.longitude, data.panchanga.latitude, 0],
        0,
        0,
        [sun[0], sun[1], sun[2]]
    )[1];
    const period =
        altitude >= 0 ? "Day" : altitude >= -6 ? "Twilight" : "Night";
    const bhavas = getKundliHouses(data).map(({ house, sign }) => {
        const center = MOD360(angles[0] + (house.num - 1) * 30);
        const lord = grahas.find(graha => graha.name === sign.lord)!;
        const dig = bhavaDirection(sign.rasi_num, angles[0] % 30, house.num);
        const aspect = drik(data, center, signs);
        const present = classical.filter(
            name => planets[name].house.num === house.num
        );
        const occupancy = present.reduce((sum, name) => {
            if (name === "Moon" || name === "Venus") return sum;
            return sum + (name === "Mercury" || name === "Jupiter" ? 60 : -60);
        }, 0);
        const extra =
            (present.includes("Venus") ? 60 : 0) +
            (present.includes("Moon") ? (time.phase >= 30 ? 60 : -60) : 0);
        const rising =
            sign.rasi_num === 12
                ? "Twilight"
                : [1, 2, 4, 9, 10].includes(sign.rasi_num)
                  ? "Night"
                  : "Day";
        const timing = period === rising ? 15 : 0;
        return {
            house: house.num,
            sign: sign.name.english,
            lord: sign.lord,
            lordBala: lord.total,
            dig,
            drik: aspect,
            occupancy,
            extra,
            timing,
            required: 420,
            total: lord.total + dig + aspect + occupancy + timing,
        };
    });
    const houses = ranked(
        bhavas.map(row => ({
            ...row,
            occupancy: row.occupancy + row.extra,
            total: row.total + row.extra,
        }))
    );
    return {
        grahas,
        houses,
        classicalHouses: ranked(bhavas),
        wars,
        period,
        lords: time.lords,
    };
}

// Equal house centers, beginning at the degree of the ascendant.
// Sagittarius and Capricorn change class halfway through the sign.
function bhavaDirection(sign: number, degree: number, house: number) {
    const human = [3, 6, 7, 11].includes(sign) || (sign === 9 && degree < 15);
    const water = sign === 12 || (sign === 10 && degree >= 15);
    const weak = human ? 7 : water ? 10 : sign === 4 || sign === 8 ? 1 : 4;
    return separation(house * 30, weak * 30) / 3;
}
