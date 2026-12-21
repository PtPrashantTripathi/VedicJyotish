import { useMemo, useState } from "react";
import { getRasi } from "src/backend/services/constants/Rasi";
import type { KundliData } from "src/backend/services/Kundli";
import { getKundliAshtakavarga } from "src/backend/services/KundliAshtakavarga";
import KundliBalaReport from "src/frontend/components/kundli/KundliBalaReport";
import ReportTable from "src/frontend/components/kundli/ReportTable";

const signs = Array.from(
    { length: 12 },
    (_, index) => getRasi(index * 30).name.hindi
);
const total = (points: number[]) =>
    points.reduce((sum, point) => sum + point, 0);

export default function KundliStrengthPanel({ data }: { data: KundliData }) {
    const { sarva, rows } = useMemo(
        () => getKundliAshtakavarga(data.planets),
        [data.planets]
    );
    const [selected, setSelected] = useState("Sun");
    const selectedRow = rows.find(row => row.planet === selected) ?? rows[0];

    return (
        <div className="space-y-4">
            <KundliBalaReport data={data} />
            <section className="kundli-report-panel">
                <h2>अष्टकवर्ग · Ashtakavarga</h2>
                <p className="mt-1 mb-3 text-sm text-[var(--c-text-m)]">
                    Unreduced bindus by sign. Sarvashtakavarga sums the seven
                    graha rows.
                </p>
                <ReportTable
                    label="Bhinna and Sarvashtakavarga"
                    columns={["Graha", ...signs, "Total"]}
                    rows={[
                        [
                            "Sarvashtakavarga",
                            ...sarva.map(point => (
                                <strong
                                    className={
                                        point >= 30
                                            ? "text-[var(--c-green)]"
                                            : undefined
                                    }>
                                    {point}
                                </strong>
                            )),
                            total(sarva),
                        ],
                        ...rows.map(row => [
                            row.planet,
                            ...row.points,
                            total(row.points),
                        ]),
                    ]}
                />
                <details className="mt-4 rounded-lg border border-[var(--c-border)] p-3">
                    <summary className="cursor-pointer font-semibold">
                        Prastara · Individual contributors
                    </summary>
                    <label className="kundli-report-control">
                        Graha
                        <select
                            value={selected}
                            onChange={event => setSelected(event.target.value)}>
                            {rows.map(row => (
                                <option key={row.planet}>{row.planet}</option>
                            ))}
                        </select>
                    </label>
                    <ReportTable
                        label="Prastara contributors"
                        columns={["Contributor", ...signs, "Total"]}
                        rows={selectedRow.prastara.map(row => [
                            row.contributor,
                            ...row.bindus,
                            total(row.bindus),
                        ])}
                    />
                </details>
                <details className="mt-4 rounded-lg border border-[var(--c-border)] p-3">
                    <summary className="mb-2 cursor-pointer font-semibold">
                        Shodhana reductions and Shodhya Pinda
                    </summary>
                    <p className="mb-2 text-sm text-[var(--c-text-m)]">
                        Reduced bindus for {selected}. The seven classical
                        grahas and Lagna determine sign occupancy.
                    </p>
                    <ReportTable
                        label="Ashtakavarga reductions"
                        columns={["Stage", ...signs, "Total"]}
                        rows={[
                            [
                                "Trikona",
                                ...selectedRow.trikona,
                                total(selectedRow.trikona),
                            ],
                            [
                                "Ekadhipatya",
                                ...selectedRow.ekadhipatya,
                                total(selectedRow.ekadhipatya),
                            ],
                        ]}
                    />
                    <ReportTable
                        label="Shodhya Pinda"
                        columns={[
                            "Graha",
                            "Rashi Pinda",
                            "Graha Pinda",
                            "Shodhya Pinda",
                        ]}
                        rows={rows.map(row => [
                            row.planet,
                            row.rashiPinda,
                            row.grahaPinda,
                            row.rashiPinda + row.grahaPinda,
                        ])}
                    />
                </details>
            </section>
        </div>
    );
}
