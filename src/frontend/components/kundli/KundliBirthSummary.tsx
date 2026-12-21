import { DateTime } from "luxon";
import {
    calcVimsottariDasa,
    type Dasha,
} from "src/backend/services/calcVimsottariDasa";
import type { KundliData } from "src/backend/services/Kundli";
import {
    type DagdhaMethod,
    getLagnaRoles,
    getNatalPanchang,
    nakshatraPada,
} from "src/backend/services/KundliDetails";
import { DMS } from "src/backend/services/utils";

export default function KundliBirthSummary({
    data,
    dagdhaMethod,
    openDasha,
}: {
    data: KundliData;
    dagdhaMethod: DagdhaMethod;
    openDasha: () => void;
}) {
    const { Ascendant, Moon } = data.planets;
    const birth = getNatalPanchang(data);
    const now = DateTime.now().setZone(data.datetime.zone);
    const active = (period: Dasha) =>
        period.StartDate <= now && now < period.EndDate;
    const maha = calcVimsottariDasa(
        data.julianDay,
        Moon.nakshatra,
        data.datetime
    ).find(active);
    const antar = maha?.ChildDasha.find(active);
    const pratyantar = antar?.ChildDasha.find(active);
    const next = pratyantar ?? antar ?? maha;
    const roles = getLagnaRoles(data, dagdhaMethod);
    const facts = [
        [
            "लग्न · Ascendant",
            `${Ascendant.rasi.name.hindi} · ${DMS(Ascendant.rasi.degree)}`,
        ],
        ["चंद्र राशि · Moon sign", Moon.rasi.name.hindi],
        [
            "जन्म नक्षत्र · Birth star",
            `${Moon.nakshatra.name.hindi} · चरण ${nakshatraPada(Moon.nakshatra)}`,
        ],
        [
            "तिथि · Tithi",
            birth.tithi.paksha_name.hindi + " " + birth.tithi.name.hindi,
        ],
        ["योग · Yoga", birth.yoga.name.hindi],
        ["करण · Karana", birth.karana.name.hindi + " · " + birth.karanaType],
        ["वार · Vedic weekday", data.panchanga.vara.name.hindi],
        ["दिन · Civil weekday", data.datetime.weekdayLong],
        ["कारक · Trinal lords", roles.karak.join(", ")],
        ["मारक · Maraka", roles.marak.join(", ")],
        [
            "बाधक · Badhaka (H" + roles.badhakaHouse + ")",
            roles.badhak.join(", "),
        ],
        [
            dagdhaMethod === "kundli"
                ? "दग्ध राशि · Kundli JSON"
                : "दग्ध राशि · Tithi Shoonya",
            roles.dagdha
                .map(({ name }) => `${name.hindi} (${name.english})`)
                .join(", ") || "—",
        ],
        ["जन्म समय क्षेत्र · Time zone", data.datetime.zoneName],
    ];

    return (
        <section className="kundli-report-panel" aria-label="Birth summary">
            <h2>जन्म सारांश · Birth Summary</h2>
            <dl className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-4">
                {facts.map(([label, value]) => (
                    <div
                        key={label}
                        className="rounded-lg bg-[var(--c-bg)] p-3">
                        <dt className="text-xs text-[var(--c-text-m)]">
                            {label}
                        </dt>
                        <dd className="mt-1 text-sm font-bold break-words">
                            {value}
                        </dd>
                    </div>
                ))}
            </dl>
            {next && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[var(--c-warm)] p-3">
                    <div>
                        <h3 className="font-bold">
                            वर्तमान दशा · Current Vimshottari
                        </h3>
                        <p className="text-sm">
                            {[maha?.Lord, antar?.Lord, pratyantar?.Lord]
                                .filter(Boolean)
                                .join(" → ")}
                        </p>
                        <p className="text-xs text-[var(--c-text-m)]">
                            Next{" "}
                            {pratyantar
                                ? "Pratyantardasha"
                                : antar
                                  ? "Antardasha"
                                  : "Mahadasha"}{" "}
                            transition:{" "}
                            {next.EndDate.setZone(data.datetime.zone).toFormat(
                                "d LLL yyyy, h:mm a ZZZZ"
                            )}
                        </p>
                    </div>
                    <button
                        type="button"
                        className="cursor-pointer font-semibold text-[var(--c-primary)]"
                        onClick={openDasha}>
                        View timeline →
                    </button>
                </div>
            )}
        </section>
    );
}
