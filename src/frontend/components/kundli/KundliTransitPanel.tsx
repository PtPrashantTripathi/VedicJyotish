import type { DateTime } from "luxon";
import type { KundliData } from "src/backend/services/Kundli";
import {
    getKundliTransits,
    getNakshatraTara,
    nakshatraPada,
} from "src/backend/services/KundliDetails";
import { DMS } from "src/backend/services/utils";
import ReportTable from "src/frontend/components/kundli/ReportTable";

export interface TransitInput {
    date: string;
    time: string;
}

export default function KundliTransitPanel({
    data,
    input,
    datetime,
    onChange,
}: {
    data: KundliData;
    input: TransitInput;
    datetime: DateTime;
    onChange: (input: TransitInput) => void;
}) {
    let transits;
    try {
        if (datetime.isValid) transits = getKundliTransits(datetime, data);
    } catch {
        transits = undefined;
    }

    const panchang = transits?.panchang;
    const moon = transits?.rows.find(row => row.name === "Moon");
    const tara =
        moon && getNakshatraTara(data.planets.Moon.nakshatra, moon.nakshatra);

    return (
        <section className="kundli-report-panel">
            <h2>गोचर · Planetary Transits</h2>
            <p className="mt-1 text-sm text-[var(--c-text-m)]">
                Lahiri sidereal positions at the selected time with the{" "}
                {data.node === "mean" ? "Mean" : "True"} Node. Houses are
                counted from the natal Lagna and Moon.
            </p>
            <div className="flex flex-wrap gap-x-4">
                <label className="kundli-report-control">
                    Transit date
                    <input
                        type="date"
                        value={input.date}
                        onChange={event =>
                            onChange({ ...input, date: event.target.value })
                        }
                    />
                </label>
                <label className="kundli-report-control">
                    Transit time ({data.datetime.zoneName})
                    <input
                        type="time"
                        step={1}
                        value={input.time}
                        onChange={event =>
                            onChange({ ...input, time: event.target.value })
                        }
                    />
                </label>
            </div>
            {panchang && (
                <div className="my-3 rounded-xl bg-[var(--c-warm)] p-3 text-sm">
                    <strong>गोचर पंचांग · {datetime.weekdayLong}</strong>
                    <p>
                        {panchang.tithi.paksha_name.hindi}{" "}
                        {panchang.tithi.name.hindi} ·{" "}
                        {panchang.nakshatra.name.hindi} · योग{" "}
                        {panchang.yoga.name.hindi} · करण{" "}
                        {panchang.karana.name.hindi} ({panchang.karanaType})
                    </p>
                    <p className="mt-1 text-xs text-[var(--c-text-m)]">
                        {datetime.toUTC().toFormat("dd LLL yyyy HH:mm:ss")} UTC
                        · Natal Lagna {data.planets.Ascendant.rasi.name.hindi}{" "}
                        {DMS(data.planets.Ascendant.rasi.degree).toString()}
                    </p>
                </div>
            )}
            {tara && (
                <p className="mb-3 text-sm">
                    Transit Moon's Tara from Janma Nakshatra:{" "}
                    <strong>
                        {tara.number} · {tara.name}
                    </strong>
                </p>
            )}
            {transits ? (
                <>
                    <ReportTable
                        label="Transit positions"
                        columns={[
                            "Graha",
                            "Rashi",
                            "Degree",
                            "Nakshatra · Pada",
                            "Motion",
                            "From Lagna",
                            "From Moon",
                            "Dignity",
                            "Combust",
                            "Aspected by",
                        ]}
                        rows={transits.rows.map(row => [
                            row.name,
                            row.sign.name.hindi,
                            DMS(row.sign.degree).toString(),
                            `${row.nakshatra.name.hindi} · ${nakshatraPada(row.nakshatra)}`,
                            row.motion,
                            row.fromLagna,
                            row.fromMoon,
                            row.dignity,
                            row.combust ? "Yes" : "No",
                            row.aspects.join(", ") || "—",
                        ])}
                    />
                    <h3 className="mt-5 mb-2 font-bold">
                        Outer planets · Divisional houses
                    </h3>
                    <p className="mb-2 text-sm">
                        D9 and D10 use the ascendant at transit time. The D1
                        column uses the birth ascendant.
                    </p>
                    <ReportTable
                        label="Transit outer planets"
                        columns={["Graha", "D1 house", "D9 house", "D10 house"]}
                        rows={transits.rows
                            .filter(r => r.outer)
                            .map(r => [
                                r.name,
                                r.fromLagna,
                                r.outer?.d9,
                                r.outer?.d10,
                            ])}
                    />
                    <details className="mt-4 rounded-xl border border-[var(--c-border)] p-3">
                        <summary className="cursor-pointer font-bold">
                            मृत्यु भाग · Mrityu Bhaga
                        </summary>
                        <p className="my-2 text-sm">
                            The signed orb measures distance from a traditional
                            degree in the current sign. The marked interval is
                            ±0.5°. This is an astrological convention and cannot
                            predict health or lifespan.
                        </p>
                        <ReportTable
                            label="Transit Mrityu Bhaga"
                            columns={[
                                "Graha",
                                "Rashi",
                                "Degree point",
                                "Signed orb",
                                "Within interval",
                            ]}
                            rows={transits.rows.flatMap(
                                ({ name, mrityu, sign }) =>
                                    mrityu
                                        ? [
                                              [
                                                  name,
                                                  sign.name.hindi,
                                                  mrityu.degree + "°",
                                                  mrityu.orb.toFixed(2) + "°",
                                                  mrityu.inside ? "Yes" : "No",
                                              ],
                                          ]
                                        : []
                            )}
                        />
                    </details>
                </>
            ) : (
                <p role="status" className="text-sm">
                    Transit positions are unavailable for this date and time.
                </p>
            )}
        </section>
    );
}
