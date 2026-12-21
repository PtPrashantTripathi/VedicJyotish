import { useMemo } from "react";
import type { KundliData } from "src/backend/services/Kundli";
import { getKundliStrength } from "src/backend/services/KundliStrength";
import ReportTable from "src/frontend/components/kundli/ReportTable";

const fmt = (value: number) => value.toFixed(2);
const note = "mt-1 mb-3 text-sm text-[var(--c-text-m)]";
const disclosure = "mt-4 rounded-xl border border-[var(--c-border)] p-3";
const summary = "cursor-pointer text-sm font-bold text-[var(--c-maroon)]";

function statusBadge({ ratio, status }: { ratio: number; status: string }) {
    return (
        <span
            className={`inline-block rounded-full px-2 py-0.5 text-xs font-bold ${
                ratio >= 1
                    ? "bg-[var(--c-green-bg)] text-[var(--c-green)]"
                    : "bg-[var(--c-primary-lt)] text-[var(--c-primary-dk)]"
            }`}>
            {status}
        </span>
    );
}

export interface BalaReportProps {
    data: KundliData;
    extended: boolean;
    setExtended: (extended: boolean) => void;
}

export default function KundliBalaReport({
    data,
    extended,
    setExtended,
}: BalaReportProps) {
    const report = useMemo(() => getKundliStrength(data), [data]);
    const { grahas, wars, lords } = report;
    const houses = extended ? report.houses : report.classicalHouses;
    const leaders = grahas.filter(row => row.rank === 1);
    const topHouses = houses.filter(row => row.rank === 1);

    return (
        <div className="kundli-bala space-y-4 tabular-nums">
            <section className="kundli-report-panel">
                <h2>षड्बल · Shadbala</h2>
                <p className={note}>
                    Rank compares each graha’s total to its own required
                    strength. One rupa equals 60 virupas.
                </p>
                <dl className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                    <div className="rounded-xl bg-[var(--c-maroon)] p-3 text-white">
                        <dt className="text-xs text-[var(--c-gold)]">
                            Highest ratio
                        </dt>
                        <dd className="mt-1 font-bold">
                            {leaders.map(row => row.name).join(", ")} ·{" "}
                            {fmt(leaders[0].ratio)}×
                        </dd>
                    </div>
                    <div className="rounded-xl bg-[var(--c-warm)] p-3">
                        <dt className="text-xs text-[var(--c-text-m)]">
                            At or above minimum
                        </dt>
                        <dd className="mt-1 font-bold">
                            {grahas.filter(row => row.ratio >= 1).length} of 7
                            grahas
                        </dd>
                    </div>
                    <div className="col-span-2 rounded-xl bg-[var(--c-warm)] p-3 sm:col-span-1">
                        <dt className="text-xs text-[var(--c-text-m)]">
                            Strongest bhava
                        </dt>
                        <dd className="mt-1 font-bold">
                            {topHouses
                                .map(row => `${row.house} · ${row.sign}`)
                                .join(", ")}
                        </dd>
                    </div>
                </dl>
                <ReportTable
                    label="Planetary strengths"
                    columns={[
                        "Graha",
                        "Virupas",
                        "Rank",
                        "Rupas",
                        "Required",
                        "Ratio",
                        "Status",
                    ]}
                    rows={grahas.map(row => [
                        row.name,
                        <strong>{fmt(row.total)}</strong>,
                        row.rank,
                        fmt(row.rupas),
                        row.required,
                        fmt(row.ratio) + "×",
                        statusBadge(row),
                    ])}
                />
                <h3 className="mt-5 mb-2 font-bold">
                    Six strengths in virupas
                </h3>
                <ReportTable
                    label="Shadbala components"
                    columns={[
                        "Graha",
                        "Sthana",
                        "Dig",
                        "Kala",
                        "Cheshta",
                        "Naisargika",
                        "Drik",
                    ]}
                    rows={grahas.map(row => [
                        row.name,
                        ...[
                            row.sthana,
                            row.dig,
                            row.kala,
                            row.cheshta,
                            row.naisargika,
                            row.drik,
                        ].map(fmt),
                    ])}
                />
                <details className={disclosure}>
                    <summary className={summary}>
                        स्थान बल · Positional strength
                    </summary>
                    <p className={note}>
                        The first five scores add up to Sthana. Vimshopaka is a
                        separate six-varga score out of 20.
                    </p>
                    <ReportTable
                        label="Sthana Bala"
                        columns={[
                            "Graha",
                            "Uchcha",
                            "Saptavargaja",
                            "Ojayugma",
                            "Kendradi",
                            "Drekkana",
                            "Vimshopaka / 20",
                        ]}
                        rows={grahas.map(
                            ({ name, position: p, vimshopaka }) => [
                                name,
                                ...[
                                    p.uchcha,
                                    p.saptavargaja,
                                    p.ojayugma,
                                    p.kendradi,
                                    p.drekkana,
                                    vimshopaka,
                                ].map(fmt),
                            ]
                        )}
                    />
                </details>
                <details className={disclosure}>
                    <summary className={summary}>
                        काल बल · Time and planetary war
                    </summary>
                    <p className={note}>
                        {lords.dina} rules the sunrise day and {lords.hora}{" "}
                        rules the hora. The Sun’s Ayana and the Moon’s phase
                        strength also count once each in Cheshta.
                    </p>
                    <ReportTable
                        label="Kala Bala"
                        columns={[
                            "Graha",
                            "Nathonnata",
                            "Paksha",
                            "Tribhaga",
                            "Varsha",
                            "Masa",
                            "Dina",
                            "Hora",
                            "Ayana",
                            "Yuddha",
                        ]}
                        rows={grahas.map(({ name, temporal: t }) => [
                            name,
                            ...[
                                t.nathonnata,
                                t.paksha,
                                t.tribhaga,
                                t.varsha,
                                t.masa,
                                t.dina,
                                t.hora,
                                t.ayana,
                                t.yuddha,
                            ].map(fmt),
                        ])}
                    />
                    {wars.length === 0 ? (
                        <p className={note}>No planetary war at birth.</p>
                    ) : (
                        wars.map(war => (
                            <p key={war.winner + war.loser} className={note}>
                                {war.winner} gains {fmt(war.points)} virupas
                                from {war.loser} in planetary war.
                            </p>
                        ))
                    )}
                </details>
            </section>

            <section className="kundli-report-panel">
                <h2>विंशोपक बल · Vimshopaka</h2>
                <p className={note}>
                    The Shodashavarga score uses 16 charts. The six-chart
                    Shadvarga score is shown for comparison. Both are out of 20.
                </p>
                <ReportTable
                    label="Vimshopaka scores"
                    columns={["Graha", "Shodashavarga", "Grade", "Shadvarga"]}
                    rows={[...grahas]
                        .sort((a, b) => b.shodasha - a.shodasha)
                        .map(row => [
                            row.name,
                            fmt(row.shodasha),
                            row.grade,
                            fmt(row.vimshopaka),
                        ])}
                />
            </section>
            <section className="kundli-report-panel">
                <h2>इष्ट और कष्ट फल · Ishta &amp; Kashta</h2>
                <p className={note}>
                    Ishta is the average of Uchcha and Cheshta. Kashta is the
                    remainder out of 60. These scores describe traditional
                    astrological tendencies.
                </p>
                <ReportTable
                    label="Ishta and Kashta"
                    columns={[
                        "Graha",
                        "Ishta",
                        "Kashta",
                        "Ishta / Kashta",
                        "Uchcha",
                        "Cheshta",
                    ]}
                    rows={grahas.map(row => [
                        row.name,
                        <strong className="text-[var(--c-green)]">
                            {fmt(row.ishta)}
                        </strong>,
                        <strong className="text-[var(--c-primary-dk)]">
                            {fmt(row.kashta)}
                        </strong>,
                        <div
                            aria-hidden="true"
                            className="mt-1.5 h-2 min-w-28 overflow-hidden rounded-full bg-[var(--c-gold)]">
                            <div
                                className="h-full bg-[var(--c-green)]"
                                style={{ width: `${(row.ishta / 60) * 100}%` }}
                            />
                        </div>,
                        fmt(row.position.uchcha),
                        fmt(row.cheshta),
                    ])}
                />
            </section>

            <section className="kundli-report-panel">
                <h2>भाव बल · Bhava Bala</h2>
                <p className={note}>
                    The 12 whole-sign houses are ranked by total strength. Each
                    uses a comparison level of 420 virupas (7 rupas).
                </p>
                <label className="kundli-report-control">
                    Occupant adjustment
                    <select
                        value={extended ? "extended" : "classical"}
                        onChange={event =>
                            setExtended(event.target.value === "extended")
                        }>
                        <option value="extended">Include Venus and Moon</option>
                        <option value="classical">
                            BPHS 27.30 · Five grahas
                        </option>
                    </select>
                </label>
                <ReportTable
                    label="Bhava Bala"
                    columns={[
                        "Bhava",
                        "Virupas",
                        "Rank",
                        "Rashi",
                        "Lord",
                        "Rupas",
                        "Status",
                    ]}
                    rows={houses.map(row => [
                        row.house,
                        <strong>{fmt(row.total)}</strong>,
                        row.rank,
                        row.sign,
                        row.lord,
                        fmt(row.rupas),
                        statusBadge(row),
                    ])}
                />
                <details className={disclosure}>
                    <summary className={summary}>
                        भाव बल की गणना · House components
                    </summary>
                    <p className={note}>
                        {report.period} birth. Each house receives its lord’s
                        Shadbala plus direction, aspects, occupancy and time
                        adjustments. Jupiter and Mercury add 60 each. The Sun,
                        Mars and Saturn subtract 60 each.
                        {extended &&
                            " Venus adds 60. The Moon adds 60 when its angular distance from the Sun is at least 90° and subtracts 60 otherwise."}
                    </p>
                    <ReportTable
                        label="Bhava Bala components"
                        columns={[
                            "Bhava",
                            "Lord strength",
                            "Dig",
                            "Drik",
                            "Occupants",
                            "Time",
                        ]}
                        rows={houses.map(row => [
                            row.house,
                            ...[
                                row.lordBala,
                                row.dig,
                                row.drik,
                                row.occupancy,
                                row.timing,
                            ].map(fmt),
                        ])}
                    />
                </details>
            </section>
        </div>
    );
}
