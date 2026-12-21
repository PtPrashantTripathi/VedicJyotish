import { DateTime } from "luxon";
import { type ReactNode, useRef, useState } from "react";
import {
    FaCalendarAlt,
    FaChevronLeft,
    FaChevronRight,
    FaMapMarkerAlt,
    FaPen,
    FaSun,
    FaTimes,
} from "react-icons/fa";
import { useSessionContext } from "src/frontend/contexts/SessionContext";
import { useLang } from "src/frontend/i18n";

import Riverfront from "./Riverfront";

function cityMatches(query: string) {
    if (!query) return [];
    const prefix: typeof city_database = [];
    const other: typeof city_database = [];
    for (const city of city_database) {
        const text = city[0].toLowerCase();
        if (text.startsWith(query)) prefix.push(city);
        else if (other.length < 10 && text.includes(query)) other.push(city);
        if (prefix.length === 10) break;
    }
    return [...prefix, ...other].slice(0, 10);
}

function CityPicker() {
    const { searchParams, updateSearchParams } = useSessionContext();
    const { isHindi } = useLang();
    const dialog = useRef<HTMLDialogElement>(null);
    const [query, setQuery] = useState("");
    const search = query.trim().toLowerCase();
    const results = cityMatches(search);
    const label = isHindi ? "शहर बदलें" : "Change city";
    return (
        <>
            <button
                type="button"
                className="pan-city"
                aria-haspopup="dialog"
                title={label}
                onClick={() => {
                    setQuery("");
                    dialog.current?.showModal();
                }}>
                <FaMapMarkerAlt aria-hidden="true" />
                <span>{searchParams.city}</span>
                <FaPen size={11} aria-hidden="true" />
            </button>
            <dialog
                className="pan-dialog"
                onClose={() => setQuery("")}
                ref={dialog}
                aria-labelledby="pan-location-title">
                <div className="flex items-center justify-between">
                    <h2 id="pan-location-title">{label}</h2>
                    <button
                        className="p-3"
                        type="button"
                        aria-label={isHindi ? "बंद करें" : "Close"}
                        onClick={() => dialog.current?.close()}>
                        <FaTimes />
                    </button>
                </div>
                <input
                    type="search"
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    autoComplete="off"
                    autoFocus
                    aria-label={isHindi ? "शहर खोजें" : "Search city"}
                    placeholder={
                        isHindi
                            ? "शहर का नाम अंग्रेज़ी में लिखें"
                            : "Search by city name"
                    }
                />
                {search && !results.length && (
                    <p role="status">
                        {isHindi ? "कोई शहर नहीं मिला।" : "No cities found."}
                    </p>
                )}
                {results.map(([city, lat, lon, tznm]) => (
                    <button
                        type="button"
                        key={city + lat + lon}
                        className="pan-city-result"
                        onClick={() => {
                            const dt = DateTime.fromISO(searchParams.date, {
                                zone: tznm,
                            });
                            updateSearchParams({
                                city,
                                lat,
                                lon,
                                tznm,
                                tz: dt.offset / 60,
                                save: false,
                            });
                            dialog.current?.close();
                        }}>
                        {city}
                    </button>
                ))}
            </dialog>
        </>
    );
}

export default function PanchangHeader({
    date,
    monthPicker,
}: {
    date: DateTime;
    monthPicker?: ReactNode;
}) {
    const monthly = Boolean(monthPicker);
    const { t, isHindi } = useLang();
    const { updateSearchParams, searchParams } = useSessionContext();
    function select(day: DateTime) {
        const iso = day.toISODate();
        if (iso && day.year >= 1000 && day.year <= 9999) {
            updateSearchParams({
                date: iso,
                tz: day.offset / 60,
                save: false,
            });
        }
    }
    const choose = isHindi ? "तारीख चुनें" : "Choose date";
    const step = monthly ? { months: 1 } : { days: 1 };
    const previous = monthly
        ? isHindi
            ? "पिछला महीना"
            : "Previous month"
        : isHindi
          ? "पिछला दिन"
          : "Previous day";
    const next = monthly
        ? isHindi
            ? "अगला महीना"
            : "Next month"
        : isHindi
          ? "अगला दिन"
          : "Next day";
    return (
        <header className="pan-hero">
            <Riverfront night={monthly} />
            <div className="pan-heading">
                <h1>
                    {monthly ? (
                        <FaCalendarAlt aria-hidden="true" />
                    ) : (
                        <FaSun aria-hidden="true" />
                    )}
                    {t(monthly ? "monthlyPanchang" : "dailyPanchang")}
                    <span />
                    {monthly
                        ? isHindi
                            ? "Monthly Panchang"
                            : "मासिक पंचांग"
                        : isHindi
                          ? "Daily Panchang"
                          : "दैनिक पंचांग"}
                </h1>
                <p className="pan-date" aria-live="polite">
                    {date
                        .setLocale(isHindi ? "hi-IN" : "en-IN")
                        .toFormat(monthly ? "LLLL yyyy" : "cccc, d LLLL yyyy")}
                </p>
                <CityPicker />
                <div className="pan-controls">
                    <div>
                        <button
                            type="button"
                            aria-label={previous}
                            onClick={() => select(date.minus(step))}>
                            <FaChevronLeft />
                        </button>
                        <button
                            type="button"
                            onClick={() =>
                                select(
                                    DateTime.now().setZone(searchParams.tznm)
                                )
                            }>
                            {isHindi ? "आज" : "Today"}
                        </button>
                        <button
                            type="button"
                            aria-label={next}
                            onClick={() => select(date.plus(step))}>
                            <FaChevronRight />
                        </button>
                    </div>
                    {monthPicker ?? (
                        <label>
                            <FaCalendarAlt aria-hidden="true" />
                            {choose}
                            <input
                                aria-label={choose}
                                type="date"
                                min="1000-01-01"
                                max="9999-12-31"
                                value={searchParams.date}
                                onChange={e =>
                                    select(
                                        DateTime.fromISO(e.target.value, {
                                            zone: searchParams.tznm,
                                        })
                                    )
                                }
                            />
                        </label>
                    )}
                </div>
            </div>
        </header>
    );
}
