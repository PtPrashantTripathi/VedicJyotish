import type { DateTime } from "luxon";
import type { Nakshatra } from "src/backend/services/constants/Nakshatra";
import type { Planet, PlanetEn } from "src/backend/services/constants/Planet";
import { getRasi, type Rasi } from "src/backend/services/constants/Rasi";
import type { KundliData } from "src/backend/services/Kundli";
import { amshaDeity, vargaThemes } from "src/backend/services/KundliAmsha";
import {
    chalitSystems,
    type DagdhaMethod,
    getChalit,
    getCharaKarakas,
    getKundliHouses,
    getKundliPositions,
    getLagnaRoles,
    getNakshatraTara,
    getSpecialLagnas,
    type KarakaMode,
    nakshatraPada,
} from "src/backend/services/KundliDetails";
import { navagrahas, vargaChart } from "src/backend/services/KundliPlacements";
import {
    getKundliVarga,
    type KundliVarga,
    kundliVargas,
} from "src/backend/services/KundliVargas";

// Keep the external spellings separate from names displayed in the app.
const exportVargaNames: Partial<Record<KundliVarga, string>> = {
    6: "Shashtamsa",
    10: "Dasamsa",
    12: "Dwadasamsa",
    16: "Shodasamsa",
    20: "Vimsamsa",
    24: "Chaturvimsamsa",
    30: "Trimsamsa",
    81: "Navanavamsa",
    144: "Dwadas-Dwadasamsa",
};
const grahas = [...navagrahas, "Gulika"] as const;
const signNames = [
    "Mesha",
    "Vrishabha",
    "Mithun",
    "Karka",
    "Simha",
    "Kanya",
    "Tula",
    "Vrischika",
    "Dhanu",
    "Makar",
    "Kumbha",
    "Meena",
];
const stars: Record<string, string> = {
    Aswini: "Ashwini",
    Mrigashira: "Mrigashirsha",
    Sravana: "Shravana",
    PurvaPhalguni: "Purva Phalguni",
    UttaraPhalguni: "Uttara Phalguni",
    PurvaShadha: "Purva Ashadha",
    UttaraShadha: "Uttara Ashadha",
    PurvaBhadra: "Purva Bhadrapada",
    UttaraBhadra: "Uttara Bhadrapada",
};
const tithis: Record<string, string> = {
    Dvitiya: "Dwitiya",
    Dasami: "Dashami",
    Ekadasi: "Ekadashi",
    Dwadasi: "Dwadashi",
    Trayodasi: "Trayodashi",
    Chaturdasi: "Chaturdashi",
};
const star = (n: Nakshatra) => stars[n.name.english] ?? n.name.english;
const starPada = (n: Nakshatra) => `${star(n)} ${nakshatraPada(n)}`;
export const round = (n: number) => Number(n.toFixed(2));

// Round once, carrying seconds into minutes without changing the calculated sign.
function degree(sign: Rasi) {
    const seconds = Math.min(30 * 3600 - 1, Math.round(sign.degree * 3600));
    return `${Math.floor(seconds / 3600)}° ${Math.floor(seconds / 60) % 60}′ ${seconds % 60}″`;
}
export const position = (sign: Rasi) => `${sign.name.english} ${degree(sign)}`;
const optionalList = (list: string[]) => (list.length ? list : undefined);

export function exportPositions(
    chart: ReturnType<typeof getKundliPositions>,
    at: DateTime,
    transit = false
) {
    const { rows, panchang } = chart;
    const tithi = panchang.tithi.name.english;
    const karana = panchang.karana.name.english;
    const yoga = panchang.yoga.name.english;
    const byName = new Map(rows.map(row => [row.name, row]));
    const placement = (row: (typeof rows)[number]) => ({
        planet: row.name,
        sign: row.sign.name.english,
        sign_degree: degree(row.sign),
        house: row.fromLagna,
        motion: row.motion,
    });
    return {
        panchanga: {
            Karana: `${karana === "Vanij" ? "Vanija" : karana} (${panchang.karanaType})`,
            Nakshatra: star(panchang.nakshatra),
            Tithi: `${tithis[tithi] ?? tithi} (${panchang.tithi.paksha_name.english})`,
            Vara: at.setLocale("en").weekdayLong,
            Yoga: yoga === "Shula" ? "Shoola" : yoga,
        },
        planets: grahas.map(name => {
            const row = byName.get(name)!;
            return {
                ...placement(row),
                nakshatra_pada: starPada(row.nakshatra),
                dignity: name === "Gulika" ? undefined : row.dignity,
                aspected_by: row.aspects.join(", ") || undefined,
                combust: !!row.combust,
                vargottama: row.vargottama || undefined,
                mrityu_bhaga:
                    transit && row.mrityu
                        ? {
                              in_mrityu_bhaga: row.mrityu.inside,
                              mrityu_degree: row.mrityu.degree,
                              orb: round(row.mrityu.orb),
                          }
                        : undefined,
            };
        }),
        outer_planets: rows.flatMap(row =>
            row.outer
                ? [
                      {
                          ...placement(row),
                          d9_house: row.outer.d9,
                          d10_house: row.outer.d10,
                      },
                  ]
                : []
        ),
    };
}

function exportVarga(data: KundliData, division: KundliVarga, name: string) {
    const { positions, houses, lagna, lordDignity } = vargaChart(
        data,
        division
    );
    const deity = (body: PlanetEn) => {
        const point = amshaDeity(data.planets[body].degree, division);
        return (
            point && {
                deity: point.name,
                nature: point.nature.toLowerCase(),
                meaning: point.meaning,
            }
        );
    };
    return {
        name: exportVargaNames[division] ?? name,
        signifies: vargaThemes[division],
        lagna: {
            sign: lagna.name.english,
            degree: degree(lagna),
            lord: lagna.lord,
            lord_dignity: lordDignity,
            deity: deity("Ascendant"),
        },
        planets: positions
            .filter(row => row.name !== "Ascendant")
            .map(row => ({
                planet: row.name,
                sign: row.sign.name.english,
                house: row.house,
                degree: degree(row.sign),
                dignity: row.name === "Gulika" ? undefined : row.dignity,
                aspected_by: row.aspects.join(", ") || undefined,
                vargottama:
                    (division === 9 &&
                        data.planets[row.name].rasi.rasi_num ===
                            row.sign.rasi_num) ||
                    undefined,
                deity: deity(row.name),
            })),
        houses: houses.map(row => ({
            house: row.house,
            sign: row.sign.name.english,
            house_lord: row.sign.lord,
            planets_in_house: optionalList(row.occupants),
            aspecting_house: optionalList(row.aspects),
        })),
    };
}

function exportChalit(data: KundliData) {
    const names = { S: "sripati", E: "equal", P: "placidus" };
    function boundary(longitude: number) {
        const sign = getRasi(longitude);
        return `${sign.name.english} ${Math.floor(sign.degree)}° ${Math.floor(sign.degree * 60) % 60}′`;
    }
    return Object.fromEntries(
        chalitSystems.map(system => {
            const { houses, placements } = getChalit(
                data,
                system,
                data.panchanga.latitude,
                data.panchanga.longitude
            );
            const shifted = new Map(
                placements.map(({ planet, house }) => [
                    planet.name.english,
                    house,
                ])
            );
            return [
                names[system.id],
                {
                    houses: houses.map(row => ({
                        house: row.house,
                        sign: row.sign.name.english,
                        lord: row.sign.lord,
                        start: boundary(row.start),
                        madhya: boundary(row.middle),
                        end: boundary(row.end),
                    })),
                    planets_changing_house: navagrahas.flatMap(planet => {
                        const rasi_house = data.planets[planet].house.num;
                        const chalit_house = shifted.get(planet);
                        return chalit_house && chalit_house !== rasi_house
                            ? [{ planet, rasi_house, chalit_house }]
                            : [];
                    }),
                },
            ];
        })
    );
}

function exportUpagrahas(data: KundliData) {
    const fields = (planet: Planet) => ({
        house: planet.house.num,
        sign: planet.rasi.name.english,
        sign_degree: degree(planet.rasi),
        nakshatra: star(planet.nakshatra),
        pada: nakshatraPada(planet.nakshatra),
    });
    const time = (jd: number) =>
        data.datetime
            .plus({ milliseconds: (jd - data.julianDay) * 86400000 })
            .toFormat("HH:mm");
    const points = [
        "Dhuma",
        "Vyatipata",
        "Parivesha",
        "Chapa",
        "Upaketu",
    ] as const;
    const spans = [
        "Kaala",
        "Paridhi",
        "Mrityu",
        "Ardhaprahara",
        "Yamaghantaka",
        "Kodanda",
        "Gulika",
    ] as const;
    return [
        ...points.map(name => {
            const point = fields(data.planets[name]);
            return {
                group: "aprakasha",
                planet: name === "Chapa" ? "Indrachapa" : name,
                begin: point,
                end: point,
            };
        }),
        ...spans.map(name => {
            const interval = data.kalavelas.find(item => item.name === name)!;
            return {
                group: "kalavela",
                planet: name === "Kaala" ? "Kala" : name,
                begin: fields(interval.begin),
                end: fields(interval.end),
                span: `${time(interval.startJD)}-${time(interval.endJD)}`,
            };
        }),
    ];
}

function exportKarakas(data: KundliData, mode: KarakaMode) {
    const rows = getCharaKarakas(data.planets, mode);
    const atmakaraka = rows[0].planet;
    const labels: Record<string, string> = {
        Matri: "Matru",
        Pitri: "Pitru",
        Dara: "Dhara",
    };
    return {
        karakas: Object.fromEntries(
            rows
                .filter(row => row.role !== "Unassigned")
                .map(row => [
                    (labels[row.role] ?? row.role) + "karaka",
                    row.planet,
                ])
        ),
        karakamsha: {
            atmakaraka,
            sign: getKundliVarga(data.planets[atmakaraka].degree, 9).name
                .english,
        },
        ranking: rows.map(row => [row.planet, round(row.degree)]),
    };
}

export function exportBirthChart(
    data: KundliData,
    method: DagdhaMethod,
    mode: KarakaMode
) {
    const { Ascendant, Moon } = data.planets;
    const houses = getKundliHouses(data);
    const roles = getLagnaRoles(data, method);
    const positions = exportPositions(getKundliPositions(data), data.datetime);
    const karakas = {
        seven_without_rahu: exportKarakas(data, "seven"),
        seven_with_rahu: exportKarakas(data, "sevenRahu"),
        eight_with_rahu: exportKarakas(data, "eight"),
    };
    const selected = {
        seven: karakas.seven_without_rahu,
        sevenRahu: karakas.seven_with_rahu,
        eight: karakas.eight_with_rahu,
    };
    const { atmakaraka } = selected[mode].karakamsha;
    return {
        lagna: {
            sign: Ascendant.rasi.name.english,
            degree: degree(Ascendant.rasi),
        },
        arudha_lagna: houses[0].arudha.name.english,
        upapada_lagna: houses[11].arudha.name.english,
        karak: roles.karak.join(", "),
        badhak: roles.badhak.join(", "),
        marak: roles.marak.join(", "),
        dagdha_rashi:
            roles.dagdha
                .map(
                    sign =>
                        `${sign.name.english} (${signNames[sign.rasi_num - 1]})`
                )
                .join(", ") || "Unknown Tithi",
        special_lagnas: getSpecialLagnas(data, atmakaraka).map(row => ({
            abbr: row.abbr,
            key: row.abbr,
            name: row.label,
            signifies: row.theme,
            sign: row.sign.name.english,
            sign_idx: row.sign.rasi_num - 1,
            lord: row.sign.lord,
            house: row.house,
            sign_degree:
                row.longitude === undefined ? undefined : degree(row.sign),
            nakshatra: row.nakshatra && starPada(row.nakshatra),
            atmakaraka: row.abbr === "KL" ? atmakaraka : undefined,
        })),
        ...positions,
        karakas,
        upagrahas: exportUpagrahas(data),
        houses: houses.map(row => {
            const occupants = positions.planets.filter(
                p => p.house === row.house.num
            );
            const withDignity = (label: string) =>
                optionalList(
                    occupants
                        .filter(p => p.dignity === label)
                        .map(p => p.planet)
                );
            return {
                house: row.house.num,
                sign: row.sign.name.english,
                house_lord: row.sign.lord,
                house_lord_dignity: row.lordDignity,
                house_lord_house: row.lord.house.num,
                planets_in_house: optionalList(occupants.map(p => p.planet)),
                aspecting_house: optionalList(row.aspects),
                housewise_debilitated_occupants: withDignity("Debilitated"),
                housewise_exalted_occupants: withDignity("Exalted"),
            };
        }),
        vargas: Object.fromEntries(
            kundliVargas
                .filter(([d]) => d !== 1)
                .map(([d, name]) => [`D${d}`, exportVarga(data, d, name)])
        ),
        bhava_chalit: exportChalit(data),
        dasha_tara: Object.fromEntries(
            navagrahas.map(name => {
                const {
                    name: tara,
                    number,
                    theme,
                } = getNakshatraTara(
                    Moon.nakshatra,
                    data.planets[name].nakshatra
                );
                return [name, { name: tara, number, possibility: theme }];
            })
        ),
    };
}
