import "../Panchang/panchang.css";
import "./monthly.css";

import { DateTime } from "luxon";
import { type KeyboardEvent, useMemo, useRef, useState } from "react";
import { FaChevronRight, FaListUl, FaMoon, FaSun, FaTh } from "react-icons/fa";
import {
    type CalendarDay,
    getMonthlyPanchang,
} from "src/backend/services/calcPanchanga/monthly";
import { useSessionContext } from "src/frontend/contexts/SessionContext";
import { useLang } from "src/frontend/i18n";

import PanchangHeader from "../Panchang/PanchangHeader";
import DayPreview from "./DayPreview";
import { monthFormat } from "./format";
import MonthPicker from "./MonthPicker";
import MoonPhase from "./MoonPhase";

const arrows: Record<string, number> = {
    ArrowLeft: -1,
    ArrowRight: 1,
    ArrowUp: -7,
    ArrowDown: 7,
};

export default function MonthlyPanchang() {
    const { searchParams, updateSearchParams } = useSessionContext();
    const { isHindi: hi } = useLang();
    const [list, setList] = useState(false);
    const [format24, setFormat24] = useState(false);
    const { date, month, name, time, eventName } = monthFormat(hi, format24);
    const { tznm, lon, lat } = searchParams;
    const today = DateTime.now().setZone(tznm);
    const selected = DateTime.fromISO(searchParams.date, { zone: tznm });
    const first = searchParams.date.slice(0, 7) + "-01";
    const days = useMemo(() => {
        const start = DateTime.fromISO(first, { zone: tznm });
        return start.isValid ? getMonthlyPanchang(start, lon, lat) : [];
    }, [first, tznm, lon, lat]);
    const grid = useRef<HTMLDivElement>(null);
    const preview = useRef<HTMLElement>(null);
    const entry = days[selected.day - 1];
    const valid = days.flatMap(d => (d.panchang ? [d.panchang] : []));
    const months = [...new Set(valid.map(month))].join(" → ");
    const samvat = [
        ...new Set(valid.map(d => d.samvatsara.vikrama_samvat)),
    ].join(" → ");
    const startOffset = selected.startOf("month").weekday % 7;
    const total = Math.ceil((startOffset + days.length) / 7) * 7;
    const weekdays = hi
        ? ["रवि", "सोम", "मंगल", "बुध", "गुरु", "शुक्र", "शनि"]
        : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    function select(day: DateTime) {
        const iso = day.toISODate();
        if (!iso || day.year < 1000 || day.year > 9999) return;
        updateSearchParams({ date: iso, tz: day.offset / 60, save: false });
    }
    function pick(day: DateTime) {
        select(day);
        // Keep the selected day's heading in view when the preview stacks below the month.
        if (window.matchMedia("(max-width: 940px)").matches) {
            requestAnimationFrame(() =>
                preview.current?.firstElementChild?.scrollIntoView({
                    block: "nearest",
                })
            );
        }
    }
    function move(e: KeyboardEvent) {
        if (!arrows[e.key] || e.altKey || e.ctrlKey || e.metaKey) return;
        e.preventDefault();
        select(selected.plus({ days: arrows[e.key] }));
        requestAnimationFrame(() =>
            grid.current
                ?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')
                ?.focus()
        );
    }

    function cell({ date: day, panchang: p, events }: CalendarDay) {
        const current = day.hasSame(today, "day");
        const active = day.day === selected.day;
        const solar = events.some(e => e.kind === "sankranti");
        const extra = events.find(e => e.kind === "tithi" && e.betweenSunrises);
        const label = p ? name(p.tithi.name) : "—";
        const description = [
            date(day, "cccc, d LLLL yyyy"),
            p
                ? name(p.tithi.paksha_name) +
                  " " +
                  label +
                  ", " +
                  name(p.nakshatra.name)
                : hi
                  ? "अनुपलब्ध"
                  : "Unavailable",
            ...events
                .filter(e => e.kind === "sankranti" || e.betweenSunrises)
                .map(eventName),
        ].join(", ");
        const number = p && ((p.tithi.tithi_num - 1) % 15) + 1;
        return (
            <button
                key={day.day}
                type="button"
                className="mp-cell"
                aria-label={description}
                title={description}
                aria-pressed={active}
                aria-current={current ? "date" : undefined}
                tabIndex={active ? 0 : -1}
                onKeyDown={move}
                onClick={() => pick(day)}>
                <span className="mp-top">
                    <strong>{day.day}</strong>
                    {solar && <FaSun className="mp-solar" aria-hidden="true" />}
                    {p && <MoonPhase angle={p.tithi.lunarphase} />}
                </span>
                <span
                    className="mp-label"
                    data-highlight={
                        number === 11 || number === 15 || Boolean(extra)
                    }>
                    <span className="mp-long">{label}</span>
                    <span className="mp-short">
                        {p
                            ? (p.tithi.tithi_num <= 15
                                  ? hi
                                      ? "शु"
                                      : "S"
                                  : hi
                                    ? "कृ"
                                    : "K") +
                              " " +
                              number
                            : label}
                    </span>
                </span>
                {extra ? (
                    <span className="mp-extra">+ {name(extra.name)}</span>
                ) : (
                    p && (
                        <span className="mp-star">
                            {name(p.nakshatra.name)}
                        </span>
                    )
                )}
            </button>
        );
    }

    return (
        <div className="pan-page mp-page" lang={hi ? "hi" : "en"}>
            <PanchangHeader
                date={selected}
                monthPicker={<MonthPicker date={selected} select={select} />}
            />
            <div className="mp-bar">
                <div className="mp-summary">
                    {months ? (
                        <>
                            <div>
                                <FaMoon aria-hidden="true" />
                                <span>
                                    <small>
                                        {hi ? "अमान्त मास" : "Amanta month"}
                                    </small>
                                    {months}
                                </span>
                            </div>
                            <div>
                                <FaSun aria-hidden="true" />
                                <span>
                                    <small>
                                        {hi ? "विक्रम संवत" : "Vikram Samvat"}
                                    </small>
                                    {samvat}
                                </span>
                            </div>
                        </>
                    ) : (
                        <p>
                            {hi
                                ? "इस माह का पंचांग उपलब्ध नहीं है।"
                                : "No Panchang available this month."}
                        </p>
                    )}
                </div>
                <div
                    className="mp-switch"
                    role="group"
                    aria-label={hi ? "पंचांग दृश्य" : "Panchang view"}>
                    <button
                        type="button"
                        aria-pressed={!list}
                        onClick={() => setList(false)}>
                        <FaTh />
                        {hi ? "पूरा माह" : "Month"}
                    </button>
                    <button
                        type="button"
                        aria-pressed={list}
                        onClick={() => setList(true)}>
                        <FaListUl />
                        {hi ? "प्रमुख तिथियाँ" : "Key dates"}
                    </button>
                </div>
            </div>
            <div className="pan-local">
                <span>
                    {hi ? "स्थानीय समय" : "Local time"} · {tznm}
                </span>
                <div
                    role="group"
                    aria-label={hi ? "समय प्रारूप" : "Clock format"}>
                    <button
                        type="button"
                        aria-pressed={!format24}
                        onClick={() => setFormat24(false)}>
                        12h
                    </button>
                    <button
                        type="button"
                        aria-pressed={format24}
                        onClick={() => setFormat24(true)}>
                        24h
                    </button>
                </div>
            </div>
            {entry && (
                <div className="mp-layout">
                    {list ? (
                        <section className="mp-list pan-panel">
                            <h2>
                                <FaListUl />
                                {hi
                                    ? "प्रमुख तिथियाँ और संक्रांति"
                                    : "Key tithis & Sankranti"}
                            </h2>
                            {days.map(
                                item =>
                                    item.events.length > 0 && (
                                        <button
                                            type="button"
                                            key={item.date.day}
                                            onClick={() => pick(item.date)}
                                            aria-pressed={item === entry}>
                                            <span className="mp-stamp">
                                                <strong>{item.date.day}</strong>
                                                {date(item.date, "ccc")}
                                            </span>
                                            <span className="mp-events">
                                                {item.events.map(e => (
                                                    <span
                                                        key={
                                                            e.kind +
                                                            e.start.toMillis()
                                                        }>
                                                        <strong>
                                                            {eventName(e)}
                                                        </strong>
                                                        <span>
                                                            {time(e.start)}
                                                            {e.kind ===
                                                                "tithi" &&
                                                                " – " +
                                                                    time(e.end)}
                                                        </span>
                                                        {e.kind === "tithi" &&
                                                            e.betweenSunrises && (
                                                                <small>
                                                                    {hi
                                                                        ? "दो सूर्योदय के बीच"
                                                                        : "Between sunrises"}
                                                                </small>
                                                            )}
                                                    </span>
                                                ))}
                                            </span>
                                            <FaChevronRight />
                                        </button>
                                    )
                            )}
                        </section>
                    ) : (
                        <section
                            className="mp-sheet"
                            aria-label={date(selected, "LLLL yyyy")}>
                            <div className="mp-grid" ref={grid}>
                                {weekdays.map(label => (
                                    <div key={label} className="mp-weekday">
                                        {label}
                                    </div>
                                ))}
                                {Array.from({ length: total }, (_, idx) => {
                                    const i = idx - startOffset;
                                    if (days[i]) return cell(days[i]);
                                    const other = days[0].date.plus({
                                        days: i,
                                    });
                                    return (
                                        <button
                                            key={other.toISODate()}
                                            type="button"
                                            tabIndex={-1}
                                            onClick={() => select(other)}
                                            className="mp-outside"
                                            aria-label={date(
                                                other,
                                                "d LLLL yyyy"
                                            )}
                                            disabled={
                                                other.year < 1000 ||
                                                other.year > 9999
                                            }>
                                            {other.day}
                                        </button>
                                    );
                                })}
                            </div>
                            <div className="mp-key">
                                <span>
                                    <MoonPhase angle={90} />
                                    {hi ? "शुक्ल पक्ष" : "Shukla (S)"}
                                </span>
                                <span>
                                    <MoonPhase angle={270} />
                                    {hi ? "कृष्ण पक्ष" : "Krishna (K)"}
                                </span>
                                <span>
                                    <FaSun className="mp-solar" />
                                    {hi ? "संक्रांति" : "Sankranti"}
                                </span>
                                <span>
                                    <i />
                                    {hi ? "आज" : "Today"}
                                </span>
                            </div>
                        </section>
                    )}
                    <aside
                        ref={preview}
                        className="mp-preview"
                        aria-label={hi ? "चुना हुआ दिन" : "Selected day"}>
                        <DayPreview entry={entry} format24={format24} />
                    </aside>
                </div>
            )}
            <p className="pan-note">
                {hi
                    ? "हर दिन की तिथि और नक्षत्र स्थानीय सूर्योदय पर लिए गए हैं। + से चिह्नित तिथि दो सूर्योदय के बीच ही शुरू और समाप्त होती है। प्रमुख तिथियों में तिथि का समय और सूर्य के राशि प्रवेश का क्षण दिखाया गया है। व्रत की तारीख परंपरा के अनुसार अलग हो सकती है।"
                    : "Tithis and Nakshatras are shown at local sunrise. A + marks a key tithi that begins and ends between sunrises. Key dates show tithi intervals and solar ingress times. Fasting dates may vary by tradition."}
            </p>
        </div>
    );
}
