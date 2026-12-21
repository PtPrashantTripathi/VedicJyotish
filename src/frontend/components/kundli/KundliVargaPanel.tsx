import { useState } from "react";
import type { KundliData } from "src/backend/services/Kundli";
import {
    getKundliVarga,
    kundliVargas,
    type KundliVarga,
} from "src/backend/services/KundliVargas";
import { getHouse } from "src/backend/services/constants/Houses";
import { DMS } from "src/backend/services/utils";
import KundliChartSVG from "src/frontend/components/KundliChartSVG";
import ReportTable from "src/frontend/components/kundli/ReportTable";

export default function KundliVargaPanel({ data }: { data: KundliData }) {
    const [division, setDivision] = useState<KundliVarga>(9);
    const lagna = getKundliVarga(data.planets.Ascendant.degree, division);
    const positions = Object.values(data.planets)
        .filter(planet =>
            ["Ascendant", "Saptagraha", "Chhayagraha"].includes(planet.type)
        )
        .map(planet => ({
            name: planet.name.english,
            sign: getKundliVarga(planet.degree, division),
        }));
    return (
        <section className="kundli-report-panel">
            <h2>वर्ग कुंडली · Divisional Charts</h2>
            <p className="mt-1 text-sm text-[var(--c-text-m)]">
                Parashari sign rules. D60 is counted from the natal sign.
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
                    columns={["Graha", "Rashi", "Projected degree", "Bhava"]}
                    rows={positions.map(({ name, sign }) => [
                        name,
                        sign.name.hindi,
                        DMS(sign.degree).toString(),
                        getHouse(sign.rasi_num, lagna.rasi_num).num,
                    ])}
                />
            </div>
        </section>
    );
}
