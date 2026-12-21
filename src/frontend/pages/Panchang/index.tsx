import "./panchang.css";

import { DateTime } from "luxon";
import { useEffect, useMemo, useRef, useState } from "react";
import {
    FaArrowRight,
    FaCalendarAlt,
    FaClock,
    FaGlobeAsia,
    FaListUl,
    FaMoon,
    FaRegClock,
    FaStar,
    FaSun,
} from "react-icons/fa";
import { WiMoonrise, WiMoonset, WiSunrise, WiSunset } from "react-icons/wi";
import {
    angas,
    type DailyPanchang,
    getDailyPanchang,
} from "src/backend/services/calcPanchanga/daily";
import { useSessionContext } from "src/frontend/contexts/SessionContext";
import { useLang } from "src/frontend/i18n";

import PanchangHeader from "./PanchangHeader";

type View = "overview" | "timings" | "muhurat" | "planetary";
type Name = { hindi: string; english: string };
type Range = { start: DateTime; end: DateTime };
const labels = {
    tithi: { hindi: "तिथि", english: "Tithi" },
    nakshatra: { hindi: "नक्षत्र", english: "Nakshatra" },
    yoga: { hindi: "योग", english: "Yoga" },
    karana: { hindi: "करण", english: "Karana" },
    vara: { hindi: "वार", english: "Weekday" },
};
const icons = {
    tithi: FaMoon,
    nakshatra: FaStar,
    yoga: FaSun,
    karana: FaRegClock,
    vara: FaCalendarAlt,
};
const periods = {
    brahma: { hindi: "ब्रह्म मुहूर्त", english: "Brahma Muhurat" },
    abhijit: { hindi: "अभिजीत मुहूर्त", english: "Abhijit Muhurat" },
    rahu: { hindi: "राहु काल", english: "Rahu Kalam" },
    yamaganda: { hindi: "यमगण्ड", english: "Yamaganda" },
    gulika: { hindi: "गुलिक काल", english: "Gulika Kalam" },
};
const tabs = [
    ["overview", FaListUl, "पंचांग", "Overview"],
    ["timings", FaClock, "समय", "Timings"],
    ["muhurat", FaStar, "मुहूर्त", "Muhurat"],
    ["planetary", FaGlobeAsia, "ग्रह स्थिति", "Planetary"],
] as const;

function Report({ day }: { day: DailyPanchang }) {
    const { isHindi: hi } = useLang();
    const [view, setView] = useState<View>("overview");
    const panels = useRef<HTMLDivElement>(null);
    function showPanel(id: View) {
        setView(id);
        const panel = panels.current;
        if (panel && panel.getBoundingClientRect().top < 0) {
            panel.scrollIntoView({ block: "start" });
        }
    }
    const [format24, setFormat24] = useState(false);
    const [now, setNow] = useState(() => DateTime.now());
    useEffect(() => {
        const id = window.setInterval(() => setNow(DateTime.now()), 30000);
        return () => window.clearInterval(id);
    }, []);
    const name = (n: Name) =>
        hi ? n.hindi : n.english.replace(/([a-z])([A-Z])/g, "$1 $2");
    const clock = (dt: DateTime) => dt.toFormat(format24 ? "HH:mm" : "h:mm a");
    const otherDay = (dt: DateTime) =>
        dt.hasSame(day.datetime, "day")
            ? ""
            : dt.setLocale(hi ? "hi-IN" : "en-IN").toFormat("d LLL");
    const time = (dt: DateTime) => (
        <time dateTime={dt.toISO() ?? undefined}>
            {clock(dt)}
            {otherDay(dt) && <small> · {otherDay(dt)}</small>}
        </time>
    );
    const range = ({ start, end }: Range) => (
        <span className="pan-range">
            {clock(start)} – {clock(end)}
            {otherDay(end) && <small> · {otherDay(end)}</small>}
        </span>
    );
    const active = ({ start, end }: Range) => start <= now && now < end;
    const duration = (a: DateTime, b: DateTime) => {
        const minutes = Math.round(b.diff(a, "minutes").minutes);
        return hi
            ? `${Math.floor(minutes / 60)} घंटे ${minutes % 60} मिनट`
            : `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
    };
    const {
        sunrise,
        sunset,
        moonrise,
        moonset,
        nextSunrise,
        masa,
        tithi,
        samvatsara,
    } = day;
    const lunarMonth =
        (masa.adhika ? (hi ? "अधिक " : "Adhika ") : "") + name(masa.name);
    const windows = (
        <section className="pan-panel">
            <h2>
                <FaRegClock />
                {hi ? "दिन के मुहूर्त" : "Daily Muhurat"}
            </h2>
            <dl className="pan-windows">
                {(Object.keys(periods) as (keyof typeof periods)[]).map(key => {
                    const window = day.muhurat[key];
                    return (
                        <div
                            key={key}
                            className={
                                key === "brahma" || key === "abhijit"
                                    ? "pan-good"
                                    : "pan-caution"
                            }>
                            <dt>{name(periods[key])}</dt>
                            <dd>
                                {window
                                    ? range(window)
                                    : hi
                                      ? "बुधवार को वर्जित"
                                      : "Excluded on Wednesdays"}
                            </dd>
                        </div>
                    );
                })}
            </dl>
            {view === "overview" && (
                <button
                    className="pan-more"
                    onClick={() => showPanel("muhurat")}>
                    {hi ? "दिन और रात की चौघड़िया" : "Day and night Choghadiya"}
                    <FaArrowRight />
                </button>
            )}
        </section>
    );
    const calendar = (
        <section className="pan-panel">
            <h2>
                <FaCalendarAlt />
                {hi ? "हिन्दू कैलेंडर" : "Hindu calendar"}
            </h2>
            <dl className="pan-calendar">
                {[
                    [hi ? "अमान्त मास" : "Amanta month", lunarMonth],
                    [hi ? "पक्ष" : "Paksha", name(tithi.paksha_name)],
                    [hi ? "ऋतु" : "Season", name(masa.season)],
                    [
                        hi ? "विक्रम संवत" : "Vikram Samvat",
                        samvatsara.vikrama_samvat,
                    ],
                    [hi ? "शक संवत" : "Shaka Samvat", samvatsara.saka_samvat],
                    [hi ? "कलि वर्ष" : "Kali year", samvatsara.kali],
                    [hi ? "संवत्सर" : "Samvatsara", name(samvatsara.name)],
                    [hi ? "सूर्य राशि" : "Sun sign", name(day.sun_rashi.name)],
                    [
                        hi ? "चन्द्र राशि" : "Moon sign",
                        name(day.moon_rashi.name),
                    ],
                ].map(([key, value]) => (
                    <div key={key}>
                        <dt>{key}</dt>
                        <dd>{value}</dd>
                    </div>
                ))}
            </dl>
        </section>
    );

    return (
        <>
            <dl className="pan-lights">
                {(
                    [
                        [WiSunrise, hi ? "सूर्योदय" : "Sunrise", sunrise],
                        [WiSunset, hi ? "सूर्यास्त" : "Sunset", sunset],
                        [WiMoonrise, hi ? "चन्द्रोदय" : "Moonrise", moonrise],
                        [WiMoonset, hi ? "चन्द्रास्त" : "Moonset", moonset],
                    ] as const
                ).map(([Icon, label, point]) => (
                    <div key={label}>
                        <dt>
                            <Icon aria-hidden="true" />
                            {label}
                        </dt>
                        <dd>{point ? time(point.dt) : "—"}</dd>
                    </div>
                ))}
            </dl>
            <div className="pan-local">
                <span>
                    {hi ? "स्थानीय समय" : "Local time"} ·{" "}
                    {day.datetime.zoneName} (UTC{sunrise.dt.toFormat("ZZ")})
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
            <div ref={panels} className="pan-anchor" />
            <nav
                className="pan-tabs"
                aria-label={hi ? "पंचांग अनुभाग" : "Panchang sections"}>
                {tabs.map(([id, Icon, hindi, english]) => (
                    <button
                        type="button"
                        key={id}
                        aria-pressed={view === id}
                        onClick={() => showPanel(id)}>
                        <Icon aria-hidden="true" />
                        {hi ? hindi : english}
                    </button>
                ))}
            </nav>
            {view === "overview" && (
                <div className="pan-grid">
                    <section className="pan-panel">
                        <h2>
                            <FaSun />
                            {hi
                                ? "सूर्योदय पर पंचांग"
                                : "Five elements at sunrise"}
                            <small>{clock(sunrise.dt)}</small>
                        </h2>
                        <dl className="pan-elements">
                            {([...angas, "vara"] as const).map(key => {
                                const Icon = icons[key];
                                const item = day[key];
                                const title =
                                    key === "tithi"
                                        ? name(tithi.paksha_name) + " "
                                        : "";
                                const end =
                                    key === "vara"
                                        ? nextSunrise.dt
                                        : day[key].end.dt;
                                return (
                                    <div key={key}>
                                        <dt>
                                            <Icon aria-hidden="true" />
                                            {name(labels[key])}
                                        </dt>
                                        <dd>
                                            {title}
                                            {name(item.name)}
                                        </dd>
                                        <dd>
                                            {!hi && "Until "}
                                            {time(end)}
                                            {hi && " तक"}
                                        </dd>
                                    </div>
                                );
                            })}
                        </dl>
                        <button
                            className="pan-more"
                            onClick={() => showPanel("timings")}>
                            {hi ? "सभी बदलाव देखें" : "View all changes"}
                            <FaArrowRight />
                        </button>
                    </section>
                    {windows}
                    <div className="pan-wide">{calendar}</div>
                </div>
            )}
            {view === "timings" && (
                <div className="pan-grid">
                    <section className="pan-panel">
                        <h2>
                            <FaClock />
                            {hi
                                ? "सूर्योदय से अगले सूर्योदय तक"
                                : "Sunrise to next sunrise"}
                        </h2>
                        <ol className="pan-timeline">
                            {[
                                {
                                    at: sunrise.dt,
                                    label: hi ? "सूर्योदय" : "Sunrise",
                                },
                                ...day.changes.map(change => ({
                                    at: change.at,
                                    label:
                                        name(labels[change.kind]) +
                                        " · " +
                                        name(change.name),
                                })),
                                {
                                    at: sunset.dt,
                                    label: hi ? "सूर्यास्त" : "Sunset",
                                },
                                {
                                    at: nextSunrise.dt,
                                    label: hi
                                        ? "अगला सूर्योदय"
                                        : "Next sunrise",
                                },
                            ]
                                .sort(
                                    (a, b) => a.at.toMillis() - b.at.toMillis()
                                )
                                .map(({ at, label }) => (
                                    <li key={label + at.toMillis()}>
                                        {time(at)} <span>{label}</span>
                                    </li>
                                ))}
                        </ol>
                    </section>
                    <section className="pan-panel">
                        <h2>
                            <FaSun />
                            {hi ? "दिन और रात" : "Day and night"}
                        </h2>
                        <div className="pan-duration">
                            <span>{hi ? "दिन" : "Daylight"}</span>
                            <strong>{duration(sunrise.dt, sunset.dt)}</strong>
                        </div>
                        <div className="pan-bar">
                            <div
                                style={{
                                    width:
                                        (100 * (sunset.jd - sunrise.jd)) /
                                            (nextSunrise.jd - sunrise.jd) +
                                        "%",
                                }}
                            />
                        </div>
                        <div className="pan-duration">
                            <span>{hi ? "रात" : "Night"}</span>
                            <strong>
                                {duration(sunset.dt, nextSunrise.dt)}
                            </strong>
                        </div>
                        <h3>
                            {hi
                                ? "सूर्योदय के समय लागू अवधि"
                                : "Intervals in effect at sunrise"}
                        </h3>
                        <dl className="pan-intervals">
                            {angas.map(key => (
                                <div key={key}>
                                    <dt>{name(day[key].name)}</dt>
                                    <dd>
                                        {time(day[key].start.dt)} –{" "}
                                        {time(day[key].end.dt)}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </section>
                </div>
            )}
            {view === "muhurat" && (
                <div className="pan-grid">
                    {([day.daySlots, day.nightSlots] as const).map(
                        (slots, i) => (
                            <section key={i} className="pan-panel">
                                <h2>
                                    {i ? <FaMoon /> : <FaSun />}
                                    {i
                                        ? hi
                                            ? "रात्रि चौघड़िया"
                                            : "Night Choghadiya"
                                        : hi
                                          ? "दिन चौघड़िया"
                                          : "Day Choghadiya"}
                                </h2>
                                <dl className="pan-windows">
                                    {slots.map(slot => (
                                        <div
                                            key={slot.start.toMillis()}
                                            className={
                                                (slot.name.english === "Char"
                                                    ? "pan-neutral"
                                                    : slot.effect === "Good"
                                                      ? "pan-good"
                                                      : "pan-caution") +
                                                (active(slot)
                                                    ? " pan-current"
                                                    : "")
                                            }>
                                            <dt>
                                                {name(slot.name)}
                                                {active(slot) && (
                                                    <strong>
                                                        {hi ? "अभी" : "Now"}
                                                    </strong>
                                                )}
                                            </dt>
                                            <dd>{range(slot)}</dd>
                                        </div>
                                    ))}
                                </dl>
                            </section>
                        )
                    )}
                    {windows}
                    <section className="pan-panel">
                        <h2>
                            <FaStar />
                            {hi ? "चौघड़िया कैसे पढ़ें" : "Reading Choghadiya"}
                        </h2>
                        <div className="pan-key">
                            <p className="pan-good">
                                {hi
                                    ? "शुभ, लाभ और अमृत को अनुकूल माना जाता है।"
                                    : "Shubh, Labh and Amrit are traditionally favourable."}
                            </p>
                            <p className="pan-neutral">
                                {hi
                                    ? "चर को यात्रा से जोड़ा जाता है।"
                                    : "Char is associated with travel."}
                            </p>
                            <p className="pan-caution">
                                {hi
                                    ? "रोग, काल और उद्वेग में नए काम टालने की परंपरा है।"
                                    : "Rog, Kaal and Udveg are traditionally avoided for new beginnings."}
                            </p>
                            <p>
                                {hi
                                    ? "दिन और रात के आठ-आठ भाग हैं। राहु काल आदि का समय अलग से देखें।"
                                    : "Day and night each have eight intervals. Check Rahu Kalam and the other windows separately."}
                            </p>
                        </div>
                    </section>
                </div>
            )}
            {view === "planetary" && (
                <section className="pan-panel">
                    <h2>
                        <FaGlobeAsia />
                        {hi ? "सूर्योदय पर नवग्रह" : "Navagraha at sunrise"}
                        <small>{clock(sunrise.dt)}</small>
                    </h2>
                    <table className="pan-planets">
                        <thead>
                            <tr>
                                {(hi
                                    ? [
                                          "ग्रह",
                                          "राशि",
                                          "अंश",
                                          "नक्षत्र · चरण",
                                          "गति",
                                      ]
                                    : [
                                          "Planet",
                                          "Sign",
                                          "Degree",
                                          "Star · Pada",
                                          "Motion",
                                      ]
                                ).map(label => (
                                    <th scope="col" key={label}>
                                        {label}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {day.planets.map(p => {
                                const motion = p.retrograde
                                    ? hi
                                        ? "वक्री"
                                        : "Retrograde"
                                    : hi
                                      ? "मार्गी"
                                      : "Direct";
                                const degree = `${Math.floor(p.rasi.degree)}° ${Math.floor(p.rasi.degree * 60) % 60}′`;
                                return (
                                    <tr key={p.name.english}>
                                        <th scope="row">
                                            {name(p.name)}
                                            <small>{motion}</small>
                                        </th>
                                        <td>
                                            {name(p.rasi.name)}
                                            <small>{degree}</small>
                                        </td>
                                        <td>{degree}</td>
                                        <td>
                                            {name(p.nakshatra)} · {p.pada}
                                        </td>
                                        <td>{motion}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                    <p className="pan-note">
                        {hi
                            ? "लाहिड़ी अयनांश · मध्यम राहु और केतु"
                            : "Lahiri ayanamsa · Mean Rahu and Ketu"}
                    </p>
                </section>
            )}
            <p className="pan-note">
                {hi
                    ? "पंचांग दिन स्थानीय सूर्योदय से अगले सूर्योदय तक है। समय के साथ लिखी तारीख दूसरे दिन का संकेत है।"
                    : "The Panchang day runs from local sunrise to the next sunrise. Times outside the selected date include a date label."}
            </p>
            <details className="pan-method pan-note">
                <summary>
                    {hi ? "गणना की विधि" : "How times are calculated"}
                </summary>
                <p>
                    {hi
                        ? "गणना में लाहिड़ी अयनांश और अमान्त मास का उपयोग होता है। संवत का आरंभ चैत्र से माना गया है। संवत्सर का नाम दक्षिण भारतीय 60 वर्षीय चक्र के अनुसार है।"
                        : "The calendar uses Lahiri sidereal positions and Amanta lunar months. Years begin in Chaitra. The Samvatsara name follows the southern 60-year cycle."}
                </p>
                <p>
                    {hi
                        ? "सूर्योदय और सूर्यास्त में सूर्य के ऊपरी किनारे और वायुमंडलीय अपवर्तन को शामिल किया गया है। चन्द्रमा के लिए बिना अपवर्तन के उसका केंद्र लिया जाता है। इस दिन चन्द्रोदय या चन्द्रास्त न होने पर डैश दिखता है।"
                        : "Sunrise and sunset use the Sun’s upper limb with refraction. Moonrise and moonset use the Moon’s centre without refraction. A dash indicates no event in this sunrise day."}
                </p>
                <p>
                    {hi
                        ? "ब्रह्म मुहूर्त सूर्योदय से 96 मिनट पहले शुरू होता है और 48 मिनट पहले समाप्त होता है। अभिजीत दिन के 15 बराबर भागों में आठवाँ भाग है। बुधवार को इसे नहीं दिखाया जाता।"
                        : "Brahma Muhurat runs from 96 to 48 minutes before sunrise. Abhijit is the eighth of 15 equal daylight intervals and is omitted on Wednesdays."}
                </p>
            </details>
        </>
    );
}

export default function Panchang() {
    const {
        searchParams: { date, tznm, lon, lat },
    } = useSessionContext();
    const { isHindi } = useLang();
    const selected = useMemo(
        () => DateTime.fromISO(date, { zone: tznm }),
        [date, tznm]
    );
    const day = useMemo(() => {
        if (!selected.isValid) return;
        try {
            return getDailyPanchang(selected, lon, lat);
        } catch {
            return undefined;
        }
    }, [selected, lon, lat]);
    return (
        <div className="pan-page">
            <PanchangHeader date={selected} />
            {day ? (
                <Report day={day} />
            ) : (
                <p className="pan-panel" role="alert">
                    {isHindi
                        ? "इस तारीख और स्थान के लिए पंचांग उपलब्ध नहीं है। कोई अन्य तारीख या शहर चुनें।"
                        : "Panchang unavailable for this date and location. Choose a different date or city."}
                </p>
            )}
        </div>
    );
}
