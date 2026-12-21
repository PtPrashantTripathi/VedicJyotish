import type { Planet, PlanetEn } from "src/backend/services/constants/Planet";
import { getPlanetDetails } from "src/backend/services/KundliDetails";
import { DMS } from "src/backend/services/utils";
import ReportTable from "src/frontend/components/kundli/ReportTable";

export default function ChartInfoTable({
    grahaData,
}: {
    grahaData: Record<PlanetEn, Planet>;
}) {
    return (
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
                    moving ? planet.motion : "—",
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
    );
}
