import { useState } from "react";
import type { KundliData } from "src/backend/services/Kundli";
import { amshaDeity, vargaThemes } from "src/backend/services/KundliAmsha";
import { vargaChart } from "src/backend/services/KundliPlacements";
import {
    type KundliVarga,
    kundliVargas,
} from "src/backend/services/KundliVargas";
import { DMS } from "src/backend/services/utils";
import ReportTable from "src/frontend/components/kundli/ReportTable";
import KundliChartSVG from "src/frontend/components/KundliChartSVG";

export default function KundliVargaPanel({ data }: { data: KundliData }) {
    const [division, setDivision] = useState<KundliVarga>(9);
    const { lagna, positions, houses, lordDignity } = vargaChart(
        data,
        division
    );
    const deities = positions.map(row => ({
        name: row.name,
        deity: amshaDeity(data.planets[row.name].degree, division),
    }));
    return (
        <section className="kundli-report-panel">
            <h2>वर्ग कुंडली · Divisional Charts</h2>
            <p className="mt-1 text-sm text-[var(--c-text-m)]">
                {vargaThemes[division]}.{" "}
                {division >= 60 &&
                    "High divisions are especially sensitive to birth time."}
            </p>
            <label className="kundli-report-control">
                Varga
                <select
                    value={division}
                    onChange={event =>
                        setDivision(Number(event.target.value) as KundliVarga)
                    }>
                    {kundliVargas.map(([number, title]) => (
                        <option value={number} key={number}>
                            D{number} · {title}
                        </option>
                    ))}
                </select>
            </label>
            <p className="rounded-lg bg-[var(--c-warm)] px-3 py-2 text-sm">
                <strong>
                    D{division} लग्न · {lagna.name.hindi}
                </strong>{" "}
                · {DMS(lagna.degree).toString()} · Lord {lagna.lord} (
                {lordDignity})
            </p>
            <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
                <div className="flex justify-center rounded-xl bg-[var(--c-warm)] p-3">
                    <KundliChartSVG
                        chartData={positions.map(({ name, sign }) => ({
                            planet_name: name,
                            degree: sign.degree,
                            rasi_num: sign.rasi_num,
                        }))}
                        chartSetting={{ width: 360, height: 360 }}
                    />
                </div>
                <ReportTable
                    label="Varga placements"
                    columns={[
                        "Graha",
                        "Rashi",
                        "Degree",
                        "Bhava",
                        "Dignity",
                        "Aspected by",
                    ]}
                    rows={positions.map(
                        ({ name, sign, house, dignity, aspects }) => [
                            name,
                            sign.name.hindi,
                            DMS(sign.degree).toString(),
                            house,
                            dignity,
                            aspects.join(", ") || "—",
                        ]
                    )}
                />
            </div>
            {deities[0].deity && (
                <details className="mt-4 rounded-xl border border-[var(--c-border)] p-3">
                    <summary className="mb-2 cursor-pointer font-bold">
                        अंश देवता · D{division} rulers
                    </summary>
                    <p className="mb-2 text-sm text-[var(--c-text-m)]">
                        Nature and themes are traditional interpretations of the
                        division rulers.
                    </p>
                    <ReportTable
                        label="Amsha deities"
                        columns={["Point", "Deity", "Nature", "Theme"]}
                        rows={deities.map(({ name, deity }) => [
                            name,
                            deity?.name,
                            deity?.nature,
                            deity?.meaning,
                        ])}
                    />
                </details>
            )}
            <details className="mt-4 rounded-xl border border-[var(--c-border)] p-3">
                <summary className="mb-2 cursor-pointer font-bold">
                    भाव · D{division} house details
                </summary>
                <ReportTable
                    label="Varga houses"
                    columns={[
                        "House",
                        "Rashi",
                        "Lord",
                        "Occupants",
                        "Aspected by",
                    ]}
                    rows={houses.map(h => [
                        h.house,
                        h.sign.name.hindi,
                        h.sign.lord,
                        h.occupants.join(", ") || "—",
                        h.aspects.join(", ") || "—",
                    ])}
                />
            </details>
        </section>
    );
}
