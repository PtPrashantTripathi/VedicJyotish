import type { Planet, PlanetEn } from "src/backend/services/constants/Planet";
import { getPlanetDetails } from "src/backend/services/KundliDetails";
import { outerHouses } from "src/backend/services/KundliPlacements";
import { DMS } from "src/backend/services/utils";
import ReportTable from "src/frontend/components/kundli/ReportTable";

export default function ChartInfoTable({
    grahaData,
}: {
    grahaData: Record<PlanetEn, Planet>;
}) {
    return (
        <>
            <ReportTable
                label="Natal planet positions"
                columns={[
                    "Graha",
                    "Longitude",
                    "Rashi degree",
                    "Rashi",
                    "Rashi lord",
                    "Bhava",
                    "Nakshatra · Pada",
                    "Nakshatra lord",
                    "Motion",
                    "Dignity",
                    "Combust",
                    "Vargottama",
                    "Aspected by",
                ]}
                rows={getPlanetDetails(grahaData).map(row => {
                    const { planet } = row;
                    const moving = [
                        "Saptagraha",
                        "Chhayagraha",
                        "Bahyagraha",
                    ].includes(planet.type);
                    return [
                        planet.name.english,
                        DMS(planet.degree).toString(),
                        DMS(planet.rasi.degree).toString(),
                        planet.rasi.name.hindi,
                        planet.rasi.lord,
                        planet.house.num,
                        `${planet.nakshatra.name.hindi} · ${row.pada}`,
                        planet.nakshatra.lord,
                        moving
                            ? planet.motion === "Vakri"
                                ? "Retrograde"
                                : "Direct"
                            : "Stationary",
                        row.dignity,
                        row.combust === undefined
                            ? "—"
                            : row.combust
                              ? "Yes"
                              : "No",
                        row.vargottama ? "Yes" : "—",
                        row.aspects.join(", ") || "—",
                    ];
                })}
            />
            <details className="mt-3 rounded-xl border border-[var(--c-border)] p-3">
                <summary className="mb-2 cursor-pointer font-bold">
                    Outer planets · D9 and D10
                </summary>
                <ReportTable
                    label="Natal outer planets"
                    columns={[
                        "Graha",
                        "Rashi",
                        "Degree",
                        "D1 house",
                        "D9 house",
                        "D10 house",
                        "Motion",
                    ]}
                    rows={Object.values(grahaData)
                        .filter(planet => planet.type === "Bahyagraha")
                        .map(planet => {
                            const { d9, d10 } = outerHouses(
                                planet,
                                grahaData.Ascendant
                            );
                            return [
                                planet.name.english,
                                planet.rasi.name.hindi,
                                DMS(planet.rasi.degree).toString(),
                                planet.house.num,
                                d9,
                                d10,
                                planet.motion === "Vakri"
                                    ? "Retrograde"
                                    : "Direct",
                            ];
                        })}
                />
            </details>
        </>
    );
}
