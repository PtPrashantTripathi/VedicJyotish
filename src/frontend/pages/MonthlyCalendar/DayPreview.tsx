import { useState } from "react";
import { FaArrowRight, FaChevronDown, FaMoon, FaSun } from "react-icons/fa";
import { WiMoonrise, WiMoonset, WiSunrise, WiSunset } from "react-icons/wi";
import { localTime } from "src/backend/services/calcPanchanga";
import { angas } from "src/backend/services/calcPanchanga/daily";
import type { CalendarDay } from "src/backend/services/calcPanchanga/monthly";
import ToolLink from "src/frontend/components/ToolLink";
import { useLang } from "src/frontend/i18n";

import { monthFormat } from "./format";
import MoonPhase from "./MoonPhase";

export default function DayPreview({
    entry,
    format24,
}: {
    entry: CalendarDay;
    format24: boolean;
}) {
    const { isHindi: hi, t } = useLang();
    const { date, month, name, time, eventName } = monthFormat(hi, format24);
    const [showStarts, setShowStarts] = useState(false);
    const { panchang: day, events } = entry;
    const title = date(entry.date, "cccc, d LLLL yyyy");
    if (!day)
        return (
            <div className="p-5" role="status">
                <h2>{title}</h2>
                <p>
                    {hi
                        ? "इस दिन का स्थानीय सूर्योदय उपलब्ध नहीं है। कोई और तारीख या शहर चुनें।"
                        : "Local sunrise unavailable. Choose another date or city."}
                </p>
            </div>
        );
    const labels = hi
        ? ["तिथि", "नक्षत्र", "योग", "करण"]
        : ["Tithi", "Nakshatra", "Yoga", "Karana"];
    return (
        <>
            <div className="mp-day-title" aria-live="polite">
                <MoonPhase angle={day.tithi.lunarphase} />
                <div>
                    <h2>{title}</h2>
                    <p>
                        {month(day)} · {name(day.tithi.paksha_name)}{" "}
                        {hi ? "पक्ष" : "Paksha"} · {name(day.tithi.name)}
                    </p>
                </div>
            </div>
            <div className="mp-body">
                {events.map(e =>
                    e.kind === "sankranti" || e.betweenSunrises ? (
                        <p className="mp-special" key={e.kind}>
                            {e.kind === "sankranti" ? <FaSun /> : <FaMoon />}
                            <span>
                                {eventName(e)} · {time(e.start, day.datetime)}
                                {e.kind === "tithi" &&
                                    " – " + time(e.end, day.datetime)}
                            </span>
                        </p>
                    ) : null
                )}
                <dl className="mp-lights">
                    {(
                        [
                            [
                                WiSunrise,
                                hi ? "सूर्योदय" : "Sunrise",
                                day.sunrise,
                            ],
                            [WiSunset, hi ? "सूर्यास्त" : "Sunset", day.sunset],
                            [
                                WiMoonrise,
                                hi ? "चन्द्रोदय" : "Moonrise",
                                day.moonrise,
                            ],
                            [
                                WiMoonset,
                                hi ? "चन्द्रास्त" : "Moonset",
                                day.moonset,
                            ],
                        ] as const
                    ).map(([Icon, label, point]) => (
                        <div key={label}>
                            <dt>
                                <Icon aria-hidden="true" />
                                {label}
                            </dt>
                            <dd>
                                {point ? time(point.dt, day.datetime) : "—"}
                            </dd>
                        </div>
                    ))}
                </dl>
                <button
                    type="button"
                    className="mp-intervals"
                    onClick={() => setShowStarts(v => !v)}
                    aria-expanded={showStarts}>
                    {hi ? "सूर्योदय पर" : "At sunrise"}
                    <span>
                        {showStarts
                            ? hi
                                ? "आरंभ और अंत"
                                : "Start & end"
                            : hi
                              ? "समाप्ति समय"
                              : "End time"}
                        <FaChevronDown />
                    </span>
                </button>
                <dl className="mp-angas">
                    {angas.map((key, i) => {
                        const item = day[key];
                        return (
                            <div key={key}>
                                <dt>{labels[i]}</dt>
                                <dd>{name(item.name)}</dd>
                                <dd>
                                    {showStarts && (
                                        <span>
                                            {time(item.start.dt, day.datetime)}{" "}
                                            –{" "}
                                        </span>
                                    )}
                                    {time(item.end.dt, day.datetime)}
                                </dd>
                            </div>
                        );
                    })}
                </dl>
                <dl className="mp-facts">
                    <div>
                        <dt>{hi ? "चन्द्र राशि" : "Moon sign"}</dt>
                        <dd>{name(day.moon_rashi.name)}</dd>
                    </div>
                    <div>
                        <dt>{hi ? "सूर्य राशि" : "Sun sign"}</dt>
                        <dd>{name(day.sun_rashi.name)}</dd>
                    </div>
                    <div>
                        <dt>{hi ? "संवत्सर" : "Samvatsara"}</dt>
                        <dd>{name(day.samvatsara.name)}</dd>
                    </div>
                    <div>
                        <dt>{hi ? "राहु काल" : "Rahu Kalam"}</dt>
                        <dd>
                            {time(
                                localTime(day, day.rahu_kalam.start),
                                day.datetime
                            )}{" "}
                            –{" "}
                            {time(
                                localTime(day, day.rahu_kalam.end),
                                day.datetime
                            )}
                        </dd>
                    </div>
                </dl>
                <ToolLink page="Panchang" className="mp-daily">
                    {hi
                        ? "पूरा दैनिक पंचांग देखें"
                        : "View " + t("dailyPanchang")}
                    <FaArrowRight />
                </ToolLink>
            </div>
        </>
    );
}
