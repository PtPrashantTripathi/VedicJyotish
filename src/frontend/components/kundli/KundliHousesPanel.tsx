import { useState } from "react";
import type { KundliData } from "src/backend/services/Kundli";
import {
    chalitSystems,
    getChalit,
    getKundliHouses,
} from "src/backend/services/KundliDetails";
import ReportTable from "src/frontend/components/kundli/ReportTable";

export default function KundliHousesPanel({
    data,
    latitude,
    longitude,
}: {
    data: KundliData;
    latitude: number;
    longitude: number;
}) {
    const [system, setSystem] =
        useState<(typeof chalitSystems)[number]["id"]>("S");
    const mode =
        chalitSystems.find(item => item.id === system) ?? chalitSystems[0];
    let placements;
    try {
        placements = getChalit(data, mode, latitude, longitude);
    } catch {
        placements = undefined;
    }

    return (
        <div className="space-y-4">
            <section className="kundli-report-panel">
                <h2>भाव और भावेश · Houses & Lords</h2>
                <p className="mt-1 mb-3 text-sm text-[var(--c-text-m)]">
                    Whole signs counted from the natal Lagna. Drishti uses the
                    classical grahas.
                </p>
                <ReportTable
                    label="Natal houses"
                    columns={[
                        "Bhava",
                        "Rashi",
                        "Lord",
                        "Lord's bhava",
                        "Lord's dignity",
                        "Occupants",
                        "Aspected by",
                    ]}
                    rows={getKundliHouses(data).map(row => [
                        `${row.house.num} · ${row.house.name.hindi}`,
                        row.sign.name.hindi,
                        row.lord.name.english,
                        row.lord.house.num,
                        row.lordDignity,
                        row.occupants
                            .map(planet => planet.name.english)
                            .join(", ") || "—",
                        row.aspects.join(", ") || "—",
                    ])}
                />
            </section>
            <section className="kundli-report-panel">
                <h2>भाव चलित · Bhava Chalit</h2>
                <label className="kundli-report-control">
                    House system
                    <select
                        value={system}
                        onChange={event =>
                            setSystem(event.target.value as typeof system)
                        }>
                        {chalitSystems.map(item => (
                            <option key={item.id} value={item.id}>
                                {item.label}
                            </option>
                        ))}
                    </select>
                </label>
                {placements ? (
                    <ReportTable
                        label="Bhava Chalit placements"
                        columns={[
                            "Graha",
                            "Natal rashi",
                            "Whole-sign bhava",
                            "Chalit bhava",
                        ]}
                        rows={placements.map(({ planet, house }) => [
                            planet.name.english,
                            planet.rasi.name.hindi,
                            planet.house.num,
                            house || "—",
                        ])}
                    />
                ) : (
                    <p role="status" className="mt-3 text-sm">
                        This house system is unavailable for the selected
                        coordinates.
                    </p>
                )}
            </section>
        </div>
    );
}
