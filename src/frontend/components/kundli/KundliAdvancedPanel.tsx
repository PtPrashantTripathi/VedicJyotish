import type { Planet } from "src/backend/services/constants/Planet";
import type { KundliData } from "src/backend/services/Kundli";
import {
    getCharaKarakas,
    getKundliHouses,
    getNakshatraTara,
    getSpecialLagnas,
    type KarakaMode,
    nakshatraPada,
} from "src/backend/services/KundliDetails";
import { DMS } from "src/backend/services/utils";
import ReportTable from "src/frontend/components/kundli/ReportTable";

function fields(planet: Planet) {
    return [
        planet.rasi.name.hindi + " " + DMS(planet.rasi.degree),
        planet.house.num,
        planet.nakshatra.name.hindi + " " + nakshatraPada(planet.nakshatra),
    ];
}
export default function KundliAdvancedPanel({
    data,
    mode,
    setMode,
}: {
    data: KundliData;
    mode: KarakaMode;
    setMode: (mode: KarakaMode) => void;
}) {
    const houses = getKundliHouses(data);
    const karakas = getCharaKarakas(data.planets, mode);
    let specialLagnas: ReturnType<typeof getSpecialLagnas> = [];
    try {
        specialLagnas = getSpecialLagnas(data, karakas[0].planet);
    } catch {
        /* Sunrise is unavailable at some locations. */
    }
    return (
        <div className="space-y-4">
            <section className="kundli-report-panel">
                <h2>विशेष लग्न · Special Lagnas</h2>
                <p className="mt-1 mb-3 text-sm text-[var(--c-text-m)]">
                    Arudha uses classical sign lords. Bhava, Hora and Ghati
                    Lagna use the sunrise preceding birth.
                </p>
                <ReportTable
                    label="Special lagnas"
                    columns={[
                        "Point",
                        "Rashi",
                        "Lord",
                        "Degree",
                        "Nakshatra · Pada",
                        "Bhava",
                        "Theme",
                    ]}
                    rows={specialLagnas.map(row => [
                        row.abbr + " · " + row.label,
                        row.sign.name.hindi,
                        row.sign.lord,
                        row.longitude === undefined
                            ? "—"
                            : DMS(row.sign.degree).toString(),
                        row.nakshatra
                            ? row.nakshatra.name.hindi +
                              " " +
                              nakshatraPada(row.nakshatra)
                            : "—",
                        row.house,
                        row.theme,
                    ])}
                />
                <details className="mt-4 rounded-lg border border-[var(--c-border)] p-3">
                    <summary className="mb-2 cursor-pointer font-semibold">
                        All Arudha Padas
                    </summary>
                    <ReportTable
                        label="Arudha padas"
                        columns={["Pada", "Natal rashi", "Arudha rashi"]}
                        rows={houses.map(row => [
                            `A${row.house.num}`,
                            row.sign.name.hindi,
                            row.arudha.name.hindi,
                        ])}
                    />
                </details>
            </section>
            <section className="kundli-report-panel">
                <h2>चर कारक · Jaimini Chara Karakas</h2>
                <label className="kundli-report-control">
                    Convention
                    <select
                        value={mode}
                        onChange={event =>
                            setMode(event.target.value as typeof mode)
                        }>
                        <option value="seven">Seven classical grahas</option>
                        <option value="sevenRahu">
                            Seven roles including Rahu
                        </option>
                        <option value="eight">
                            Eight roles including Rahu
                        </option>
                    </select>
                </label>
                <p className="mb-3 text-sm">
                    Atmakaraka · <strong>{karakas[0].planet}</strong> ·
                    Karakamsa ·{" "}
                    <strong>
                        {specialLagnas.find(row => row.abbr === "KL")?.sign.name
                            .hindi || "—"}
                    </strong>
                </p>
                {mode === "sevenRahu" && (
                    <p className="mb-3 text-sm">
                        All eight candidates are ranked. The sixth rank has no
                        separate Pitri role in this convention.
                    </p>
                )}
                <ReportTable
                    label="Chara Karakas"
                    columns={["Karaka", "Graha", "Ranking degree"]}
                    rows={karakas.map(row => [
                        row.role,
                        row.planet,
                        DMS(row.degree).toString(),
                    ])}
                />
            </section>
            <section className="kundli-report-panel">
                <h2>दशा तारा · Dasha Tara</h2>
                <p className="mt-1 mb-3 text-sm text-[var(--c-text-m)]">
                    Each dasha lord's natal nakshatra counted from the birth
                    Moon's nakshatra, in cycles of nine.
                </p>
                <ReportTable
                    label="Dasha Tara"
                    columns={[
                        "Dasha lord",
                        "Natal nakshatra",
                        "Tara",
                        "Traditional theme",
                    ]}
                    rows={Object.values(data.planets)
                        .filter(
                            planet =>
                                planet.type === "Saptagraha" ||
                                planet.type === "Chhayagraha"
                        )
                        .map(planet => {
                            const tara = getNakshatraTara(
                                data.planets.Moon.nakshatra,
                                planet.nakshatra
                            );
                            return [
                                planet.name.english,
                                planet.nakshatra.name.hindi,
                                `${tara.number} · ${tara.name}`,
                                tara.theme,
                            ];
                        })}
                />
            </section>
            <section className="kundli-report-panel">
                <h2>उपग्रह · Upagrahas & Kalavelas</h2>
                <p className="mt-1 mb-3 text-sm text-[var(--c-text-m)]">
                    The five solar points have fixed positions for the birth
                    instant. The seven Kalavelas use the ascendants at both ends
                    of their {data.daybirth ? "daytime" : "nighttime"} segments.
                </p>
                <ReportTable
                    label="Upagraha positions"
                    columns={[
                        "Solar point",
                        "Rashi · degree",
                        "Bhava",
                        "Nakshatra · Pada",
                    ]}
                    rows={Object.values(data.planets)
                        .filter(p => p.type === "Upagraha")
                        .map(planet => [
                            planet.name.english === "Chapa"
                                ? "Indrachapa"
                                : planet.name.english,
                            ...fields(planet),
                        ])}
                />
                <h3 className="mt-4 mb-2 font-bold">
                    कालवेला · Segment boundaries
                </h3>
                <ReportTable
                    label="Kalavela boundaries"
                    columns={[
                        "Point",
                        "Begin",
                        "Start bhava",
                        "Start star · Pada",
                        "End",
                        "End bhava",
                        "End star · Pada",
                    ]}
                    rows={data.kalavelas.map(({ name, begin, end }) => [
                        name === "Kaala" ? "Kala" : name,
                        ...fields(begin),
                        ...fields(end),
                    ])}
                />
            </section>
        </div>
    );
}
