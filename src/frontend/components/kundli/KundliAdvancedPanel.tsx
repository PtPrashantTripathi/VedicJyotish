import { useState } from "react";
import type { KundliData } from "src/backend/services/Kundli";
import {
    getCharaKarakas,
    getKundliHouses,
    getNakshatraTara,
    getSpecialLagnas,
} from "src/backend/services/KundliDetails";
import { getHouse } from "src/backend/services/constants/Houses";
import { getRasi } from "src/backend/services/constants/Rasi";
import { DMS } from "src/backend/services/utils";
import ReportTable from "src/frontend/components/kundli/ReportTable";

export default function KundliAdvancedPanel({ data }: { data: KundliData }) {
    const [includeRahu, setIncludeRahu] = useState(false);
    const houses = getKundliHouses(data);
    const karakas = getCharaKarakas(data.planets, includeRahu);
    let specialLagnas: ReturnType<typeof getSpecialLagnas> = [];
    try {
        specialLagnas = getSpecialLagnas(data);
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
                    columns={["Point", "Rashi", "Degree", "From natal Lagna"]}
                    rows={[
                        ...[houses[0], houses[11]].map((row, index) => [
                            index === 0
                                ? "Arudha Lagna (A1)"
                                : "Upapada Lagna (A12)",
                            row.arudha.name.hindi,
                            "—",
                            getHouse(
                                row.arudha.rasi_num,
                                data.planets.Ascendant.rasi.rasi_num
                            ).num,
                        ]),
                        ...specialLagnas.map(row => {
                            const sign = getRasi(row.longitude);
                            return [
                                row.label,
                                sign.name.hindi,
                                DMS(sign.degree).toString(),
                                getHouse(
                                    sign.rasi_num,
                                    data.planets.Ascendant.rasi.rasi_num
                                ).num,
                            ];
                        }),
                    ]}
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
                        value={String(includeRahu)}
                        onChange={event =>
                            setIncludeRahu(event.target.value === "true")
                        }>
                        <option value="false">Seven classical grahas</option>
                        <option value="true">
                            Eight grahas with reverse Rahu degree
                        </option>
                    </select>
                </label>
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
                    columns={["Dasha lord", "Natal nakshatra", "Tara"]}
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
                            ];
                        })}
                />
            </section>
            <section className="kundli-report-panel">
                <h2>उपग्रह · Upagrahas & Kalavelas</h2>
                <ReportTable
                    label="Upagraha positions"
                    columns={["Point", "Group", "Rashi", "Degree", "Bhava"]}
                    rows={Object.values(data.planets)
                        .filter(
                            planet =>
                                planet.type === "Upagraha" ||
                                planet.type === "Kalavelas"
                        )
                        .map(planet => [
                            planet.name.english,
                            planet.type,
                            planet.rasi.name.hindi,
                            DMS(planet.rasi.degree).toString(),
                            planet.house.num,
                        ])}
                />
            </section>
        </div>
    );
}
