import { DateTime } from "luxon";
import { useState } from "react";
import type { KundliData } from "src/backend/services/Kundli";
import {
    getKundliTransits,
    getNakshatraTara,
    nakshatraPada,
} from "src/backend/services/KundliDetails";
import { DMS } from "src/backend/services/utils";
import ReportTable from "src/frontend/components/kundli/ReportTable";

export default function KundliTransitPanel({ data }: { data: KundliData }) {
    const now = DateTime.now().setZone(data.datetime.zone);
    const [date, setDate] = useState(now.toFormat("yyyy-MM-dd"));
    const [time, setTime] = useState(now.toFormat("HH:mm"));
    const datetime = DateTime.fromISO(`${date}T${time}`, {
        zone: data.datetime.zone,
    });
    let transits;
    try {
        if (datetime.isValid) transits = getKundliTransits(datetime, data);
    } catch {
        transits = undefined;
    }

    const moon = transits?.find(row => row.name === "Moon");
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
                        value={date}
                        onChange={event => setDate(event.target.value)}
                    />
                </label>
                <label className="kundli-report-control">
                    Transit time ({data.datetime.zoneName})
                    <input
                        type="time"
                        value={time}
                        onChange={event => setTime(event.target.value)}
                    />
                </label>
            </div>
            {tara && (
                <p className="mb-3 text-sm">
                    Transit Moon's Tara from Janma Nakshatra:{" "}
                    <strong>
                        {tara.number} · {tara.name}
                    </strong>
                </p>
            )}
            {transits ? (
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
                    ]}
                    rows={transits.map(row => [
                        row.name,
                        row.sign.name.hindi,
                        DMS(row.sign.degree).toString(),
                        `${row.nakshatra.name.hindi} · ${nakshatraPada(row.nakshatra)}`,
                        row.motion,
                        row.fromLagna,
                        row.fromMoon,
                    ])}
                />
            ) : (
                <p role="status" className="text-sm">
                    Transit positions are unavailable for this date and time.
                </p>
            )}
        </section>
    );
}
