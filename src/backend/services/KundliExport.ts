import { DateTime } from "luxon";
import {
    calcVimsottariDasa,
    type Dasha,
} from "src/backend/services/calcVimsottariDasa";
import { RasiDetails } from "src/backend/services/constants/Rasi";
import type { KundliData } from "src/backend/services/Kundli";
import { getKundliAshtakavarga } from "src/backend/services/KundliAshtakavarga";
import {
    type DagdhaMethod,
    defaultDagdhaMethod,
    getKundliHouses,
    getKundliTransits,
    getNakshatraTara,
    getPlanetDetails,
    type KarakaMode,
} from "src/backend/services/KundliDetails";
import {
    exportBirthChart,
    exportPositions,
    position,
    round,
} from "src/backend/services/KundliExportCharts";
import { getKundliStrength } from "src/backend/services/KundliStrength";
import { calcYogPhala } from "src/backend/services/YogPhala";

export interface KundliExportOptions {
    name: string;
    generatedAt?: DateTime<true>;
    transitAt?: DateTime<true>;
    dagdhaMethod?: DagdhaMethod;
    karakaMode?: KarakaMode;
    extendedBhava?: boolean;
    includeExtras?: boolean;
}

export function kundliFilename(name: string, date: string) {
    const slug = Array.from(
        name.normalize("NFC").replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
    )
        .slice(0, 48)
        .join("")
        .replace(/^-|-$/g, "");
    return `kundli-${slug || "Guest"}-${date}.json`;
}

function exportAshtakavarga(data: KundliData) {
    const { rows, sarva } = getKundliAshtakavarga(data.planets);
    const label = (name: string) => (name === "Ascendant" ? "Lagna" : name);
    function byPlanet<T>(value: (row: (typeof rows)[number]) => T) {
        return Object.fromEntries(
            rows.map(row => [label(row.planet), value(row)])
        );
    }
    return {
        signs: Object.keys(RasiDetails),
        sarvashtakavarga: sarva,
        bhinnashtakavarga: byPlanet(row => row.points),
        trikona_shodhita: byPlanet(row => row.trikona),
        ekadhipatya_shodhita: byPlanet(row => row.ekadhipatya),
        shodhya_pinda: byPlanet(({ grahaPinda, rashiPinda }) => ({
            graha_pinda: grahaPinda,
            rasi_pinda: rashiPinda,
            shodhya_pinda: grahaPinda + rashiPinda,
        })),
        prastarakavarga: byPlanet(row =>
            Object.fromEntries(
                row.prastara.map(item => [label(item.contributor), item.bindus])
            )
        ),
    };
}

function exportDashas(periods: Dasha[], at: DateTime) {
    const active = (d: Dasha) => d.StartDate <= at && at < d.EndDate;
    const maha = periods.find(active);
    const antar = maha?.ChildDasha.find(active);
    const pratyantar = antar?.ChildDasha.find(active);
    const date = (dt: DateTime) =>
        dt.setLocale("en").toFormat("dd-MMMM-yyyy HH:mm");
    const current = (d?: Dasha) =>
        d
            ? { lord: d.Lord, start: date(d.StartDate), end: date(d.EndDate) }
            : null;
    const period = (d: Dasha) => ({
        lord: d.Lord,
        start: d.StartDate.toISODate(),
        end: d.EndDate.toISODate(),
    });
    return {
        vimshottari: {
            mahadasha: current(maha),
            antardasha: current(antar),
            pratyantardasha: current(pratyantar),
        },
        mahadashas: periods.map(period),
        antardashas: {
            mahadasha: maha?.Lord ?? null,
            periods: maha?.ChildDasha.map(period) ?? [],
        },
        pratyantardashas: {
            mahadasha: maha?.Lord ?? null,
            antardasha: antar?.Lord ?? null,
            periods: antar?.ChildDasha.map(period) ?? [],
        },
    };
}

function exportStrength(
    report: ReturnType<typeof getKundliStrength>,
    extended: boolean
) {
    const houses = extended ? report.houses : report.classicalHouses;
    return {
        shadbala: [...report.grahas]
            .sort((a, b) => a.rank - b.rank)
            .map(g => ({
                planet: g.name,
                rank: g.rank,
                virupas: round(g.total),
                required: g.required,
                status: g.status.toLowerCase(),
                balas: {
                    "Sthana Bala": round(g.sthana),
                    "Dig Bala": round(g.dig),
                    "Kala Bala": round(g.kala),
                    "Cheshta Bala": round(g.cheshta),
                    "Naisargika Bala": round(g.naisargika),
                    "Drik Bala": round(g.drik),
                },
                ishta: round(g.ishta),
                kashta: round(g.kashta),
            })),
        bhava_bala: houses.map(h => ({
            bhava: h.house,
            sign: h.sign,
            lord: h.lord,
            rank: h.rank,
            total: round(h.total),
            required: h.required,
            status: h.status.toLowerCase(),
        })),
        vimshopaka: {
            scheme: "bphs:shodasha",
            planets: [...report.grahas]
                .sort((a, b) => b.shodasha - a.shodasha)
                .map(g => ({
                    planet: g.name,
                    score: round(g.shodasha),
                    grade: g.grade,
                })),
        },
    };
}

interface ExportedPeriod {
    lord: Dasha["Lord"];
    start: string | null;
    end: string | null;
    phala?: Dasha["Phal"];
    periods?: ExportedPeriod[];
}

function timeline(periods: Dasha[]): ExportedPeriod[] {
    return periods.map(d => ({
        lord: d.Lord,
        start: d.StartDate.toISO(),
        end: d.EndDate.toISO(),
        phala: Object.keys(d.Phal).length ? d.Phal : undefined,
        periods: d.ChildDasha.length ? timeline(d.ChildDasha) : undefined,
    }));
}

// Explicit projections keep UI state, the session URL and Swiss Ephemeris objects out of the file.
export function buildKundliExport(
    data: KundliData,
    options: KundliExportOptions
) {
    const {
        name,
        generatedAt = DateTime.utc(),
        dagdhaMethod = defaultDagdhaMethod,
        karakaMode = "seven",
        extendedBhava = true,
        includeExtras = false,
    } = options;
    const birth = data.datetime;
    const transitAt = (options.transitAt ?? generatedAt)
        .setZone(birth.zone)
        .startOf("second");
    if (!transitAt.isValid) throw new Error("Invalid transit time");
    const transit = getKundliTransits(transitAt, data);
    const periods = calcVimsottariDasa(
        data.julianDay,
        data.planets.Moon.nakshatra,
        birth
    );
    const strength = getKundliStrength(data);
    return {
        birth_details: {
            name: name.trim() || "Guest",
            date: birth.toISODate(),
            latitude: data.panchanga.latitude,
            longitude: data.panchanga.longitude,
            time: birth.toFormat("HH:mm:ss"),
            timezone: birth.zoneName,
        },
        settings: {
            zodiac: "Sidereal",
            ayanamsa: "Lahiri (Chitrapaksha)",
            ephemeris: "Swiss Ephemeris",
            lunar_node: data.node === "mean" ? "Mean node" : "True node",
            house_system:
                "Whole sign from the lagna with separate Bhava Chalit charts",
            combustion:
                "Separate flag. Direct and retrograde orbs in degrees are Moon 12, Mars 17/8, Mercury 14/12, Jupiter 11, Venus 10/8 and Saturn 15.",
            dignity:
                "D1 Moolatrikona, exaltation, debilitation, ownership, then fivefold friendship",
            friendship:
                "Natural and temporary relationships combined using D1 positions for temporary friendship",
            vargottama: "Same sign in D1 and D9",
            vargas: "Parashari divisions with unequal D30, sign-based D60, cyclic D81 and D150, D108 from D9 and D144 from D12",
            amsha_deities: "BPHS chapter 6",
            nakshatra: "From the D1 longitude",
            transits:
                "Positions at current_transits.computed_at_utc with houses from the natal lagna",
            generated_at: generatedAt.toUTC().toISO(),
        },
        birth_chart: {
            ...exportBirthChart(data, dagdhaMethod, karakaMode),
            ashtakavarga: exportAshtakavarga(data),
            ...exportDashas(periods, generatedAt),
        },
        ...exportStrength(strength, extendedBhava),
        current_transits: {
            computed_at_utc:
                transitAt.toUTC().toISO({
                    suppressMilliseconds: true,
                    includeOffset: false,
                }) + "+00:00",
            houses_from: "natal lagna " + position(data.planets.Ascendant.rasi),
            ...exportPositions(transit, transitAt, true),
        },
        ...(includeExtras
            ? {
                  additional_results: {
                      calculation_options: {
                          time_basis: data.timeBasis,
                          dagdha_method: dagdhaMethod,
                          karaka_mode: karakaMode,
                          bhava_occupants: extendedBhava
                              ? "extended"
                              : "classical",
                      },
                      birth_summary: {
                          julian_day: data.julianDay,
                          ayanamsa_degrees: data.panchanga.ayanamsa,
                          day_birth: data.daybirth,
                          vedic_weekday: data.panchanga.vara.name.english,
                          sunrise: data.panchanga.sunrise.dt.toISO(),
                          sunset: data.panchanga.sunset.dt.toISO(),
                      },
                      arudha_padas: Object.fromEntries(
                          getKundliHouses(data).map(h => [
                              "A" + h.house.num,
                              h.arudha.name.english,
                          ])
                      ),
                      natal_positions: getPlanetDetails(data.planets).map(
                          row => ({
                              planet: row.planet.name.english,
                              longitude: row.planet.degree,
                              sign: row.planet.rasi.name.english,
                              house: row.planet.house.num,
                              sign_lord: row.planet.rasi.lord,
                              nakshatra_lord: row.planet.nakshatra.lord,
                              pada: row.pada,
                              nakshatra: row.planet.nakshatra.name.english,
                              vargottama: row.vargottama,
                              mrityu_bhaga: row.mrityu,
                              aspected_by: row.aspects,
                          })
                      ),
                      yoga_phala: calcYogPhala(data.planets),
                      vimshottari_timeline: timeline(periods),
                      strength_details: strength,
                      transit_houses_from_moon: Object.fromEntries(
                          transit.rows.map(row => [row.name, row.fromMoon])
                      ),
                      transit_moon_tara: getNakshatraTara(
                          data.planets.Moon.nakshatra,
                          transit.panchang.nakshatra
                      ),
                  },
              }
            : {}),
    };
}
