import { DateTime } from "luxon";
import type { ReactNode } from "react";
import { useMemo, useState } from "react";
import {
    FaChartBar,
    FaCompass,
    FaGlobeAsia,
    FaHourglassHalf,
    FaLayerGroup,
    FaStar,
    FaTable,
    FaTh,
} from "react-icons/fa";
import { Kundli, type LunarNode } from "src/backend/services/Kundli";
import {
    type DagdhaMethod,
    defaultDagdhaMethod,
    type KarakaMode,
} from "src/backend/services/KundliDetails";
import { DMS } from "src/backend/services/utils";
import ChartInfoTable from "src/frontend/components/ChartInfoTable";
import KundliAdvancedPanel from "src/frontend/components/kundli/KundliAdvancedPanel";
import KundliBirthSummary from "src/frontend/components/kundli/KundliBirthSummary";
import KundliDownload from "src/frontend/components/kundli/KundliDownload";
import KundliHousesPanel from "src/frontend/components/kundli/KundliHousesPanel";
import KundliStrengthPanel from "src/frontend/components/kundli/KundliStrengthPanel";
import KundliTransitPanel, {
    type TransitInput,
} from "src/frontend/components/kundli/KundliTransitPanel";
import KundliVargaPanel from "src/frontend/components/kundli/KundliVargaPanel";
import KundliChartSVG from "src/frontend/components/KundliChartSVG";
import KundliYogPhala from "src/frontend/components/KundliYogPhala";
import ToolLink from "src/frontend/components/ToolLink";
import VimsottariDasa from "src/frontend/components/VimsottariDasa";
import { useSessionContext } from "src/frontend/contexts/SessionContext";
import { fmtDate, fmtTime } from "src/frontend/utils/formatDate";

export default function KundliResult() {
    const session = useSessionContext();

    const [node, setNode] = useState<LunarNode>("mean");
    const [timeBasis, setTimeBasis] = useState<"civil" | "ut1">("civil");
    const [dagdhaMethod, setDagdhaMethod] =
        useState<DagdhaMethod>(defaultDagdhaMethod);
    const [karakaMode, setKarakaMode] = useState<KarakaMode>("seven");
    const [extendedBhava, setExtendedBhava] = useState(true);
    const [transit, setTransit] = useState<TransitInput>();
    const { date, time, tznm, lon, lat } = session.searchParams;
    const transitAt =
        transit &&
        DateTime.fromISO(`${transit.date}T${transit.time}`, { zone: tznm });
    const kundliData = useMemo(
        () =>
            Kundli(
                DateTime.fromISO(`${date}T${time}`, {
                    zone: tznm,
                }) as DateTime<true>,
                lon,
                lat,
                0,
                node,
                timeBasis
            ),
        [date, time, tznm, lon, lat, node, timeBasis]
    );

    const primaryFacts = [
        {
            label: "वार",
            value: kundliData.panchanga.vara.name.hindi,
        },
        {
            label: "दिन जन्म",
            value: kundliData.daybirth ? "हाँ" : "नहीं",
        },
        {
            label: "अक्षांश",
            value: DMS(kundliData.panchanga.latitude).toString(),
        },
        {
            label: "देशांतर",
            value: DMS(kundliData.panchanga.longitude).toString(),
        },
        {
            label: "सूर्योदय",
            value: kundliData.panchanga.sunrise.dt.toFormat("hh:mm a"),
        },
        {
            label: "सूर्यास्त",
            value: kundliData.panchanga.sunset.dt.toFormat("hh:mm a"),
        },
        {
            label: "अयनांश",
            value: DMS(kundliData.panchanga.ayanamsa).toString(),
        },
        {
            label: "जूलियन दिनांक",
            value: kundliData.julianDay.toFixed(4),
        },
    ];

    const chartData = Object.values(kundliData.planets).map(planet => ({
        planet_name: planet.name.english,
        degree: planet.rasi.degree,
        rasi_num: planet.rasi.rasi_num,
    }));

    const tabs: Record<string, { label: string; icon: ReactNode }> = {
        overview: { label: "Overview", icon: <FaTable /> },
        charts: { label: "Divisional Charts", icon: <FaChartBar /> },
        houses: { label: "Houses", icon: <FaTh /> },
        yoga: { label: "Yoga Analysis", icon: <FaStar /> },
        dasa: { label: "Dasa Analysis", icon: <FaHourglassHalf /> },
        transit: { label: "Transits", icon: <FaGlobeAsia /> },
        strength: { label: "Strength", icon: <FaLayerGroup /> },
        advanced: { label: "Advanced", icon: <FaCompass /> },
    };

    const [selectedTab, setSelectedTab] =
        useState<keyof typeof tabs>("overview");

    function selectTab(id: string) {
        if (id === "transit" && !transit) {
            const now = DateTime.now().setZone(tznm);
            setTransit({
                date: now.toFormat("yyyy-MM-dd"),
                time: now.toFormat("HH:mm:ss"),
            });
        }
        setSelectedTab(id);
    }

    return (
        <div
            id="phaladesh-page"
            className="min-h-screen"
            style={{ background: "var(--c-bg)" }}>
            <div className="mx-auto max-w-7xl px-0 py-0 md:py-2">
                {/* ── Chart Header ── */}
                <div
                    className="mb-4 overflow-hidden rounded-2xl"
                    style={{
                        border: "1px solid var(--c-border-s)",
                        boxShadow: "0 4px 20px rgba(125,27,46,0.15)",
                    }}>
                    <div className="tool-page-banner kundli-result-banner flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex min-w-0 items-start gap-3">
                            <ToolLink
                                page="KundliForm"
                                className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/25 text-white transition hover:bg-white/15"
                                aria-label="Edit birth details"
                                title="Edit birth details">
                                ←
                            </ToolLink>
                            <div className="min-w-0 break-words">
                                <p className="text-[10px] font-semibold tracking-widest text-white/60 uppercase">
                                    जन्म कुंडली विश्लेषण
                                </p>
                                <h1 className="mt-0.5 text-xl font-bold text-white">
                                    {session.searchParams.user || "Guest"}
                                </h1>
                                <p className="mt-0.5 text-xs text-white/75">
                                    {fmtDate(kundliData.datetime)} •{" "}
                                    {fmtTime(kundliData.datetime)} •{" "}
                                    {session.searchParams.city}
                                </p>
                            </div>
                        </div>
                        <KundliDownload
                            data={kundliData}
                            name={session.searchParams.user}
                            transitAt={transitAt}
                            dagdhaMethod={dagdhaMethod}
                            karakaMode={karakaMode}
                            extendedBhava={extendedBhava}
                        />
                    </div>

                    {/* Quick facts row */}
                    <div
                        className="grid grid-cols-2 divide-x sm:grid-cols-4"
                        style={{
                            background: "var(--c-warm)",
                            borderTop: "1px solid var(--c-border)",
                            borderColor: "var(--c-border)",
                        }}>
                        <div className="px-3 py-2">
                            <p
                                className="text-[9px] font-semibold tracking-wider uppercase"
                                style={{ color: "var(--c-text-m)" }}>
                                वार
                            </p>
                            <p
                                className="text-sm font-bold"
                                style={{ color: "var(--c-text)" }}>
                                {kundliData.panchanga.vara.name.hindi}
                            </p>
                        </div>
                        <div className="px-3 py-2">
                            <p
                                className="text-[9px] font-semibold tracking-wider uppercase"
                                style={{ color: "var(--c-text-m)" }}>
                                लिंग
                            </p>
                            <p
                                className="text-sm font-bold"
                                style={{ color: "var(--c-text)" }}>
                                {session.searchParams.gender === "M"
                                    ? "पुरुष"
                                    : "महिला"}
                            </p>
                        </div>
                        <div className="px-3 py-2">
                            <p
                                className="text-[9px] font-semibold tracking-wider uppercase"
                                style={{ color: "var(--c-text-m)" }}>
                                सूर्योदय
                            </p>
                            <p
                                className="text-sm font-bold"
                                style={{ color: "var(--c-text)" }}>
                                {kundliData.panchanga.sunrise.dt.toFormat(
                                    "hh:mm a"
                                )}
                            </p>
                        </div>
                        <div className="px-3 py-2">
                            <p
                                className="text-[9px] font-semibold tracking-wider uppercase"
                                style={{ color: "var(--c-text-m)" }}>
                                टाइमज़ोन
                            </p>
                            <p
                                className="truncate text-xs font-bold"
                                style={{ color: "var(--c-text)" }}>
                                {session.searchParams.tznm}
                            </p>
                        </div>
                    </div>
                </div>

                {/* ── Navigation Tabs ── */}
                <div
                    className="sticky z-10 mb-4 flex overflow-x-auto"
                    style={{
                        top: "var(--c-header-h, 52px)",
                        background: "var(--c-bg)",
                        borderBottom: "2px solid var(--c-border)",
                    }}>
                    {Object.entries(tabs).map(([id, tab]) => (
                        <button
                            key={id}
                            aria-pressed={selectedTab === id}
                            onClick={() => selectTab(id)}
                            className="flex shrink-0 items-center gap-1.5 px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition-all"
                            style={{
                                borderBottom:
                                    selectedTab === id
                                        ? "3px solid var(--c-primary)"
                                        : "3px solid transparent",
                                color:
                                    selectedTab === id
                                        ? "var(--c-primary)"
                                        : "var(--c-text-m)",
                                background:
                                    selectedTab === id
                                        ? "rgba(212,163,115,0.06)"
                                        : "transparent",
                                marginBottom: "-2px",
                            }}>
                            <span>{tab.icon}</span>
                            <span>{tab.label}</span>
                        </button>
                    ))}
                </div>

                {/* ── Tab Content ── */}
                {selectedTab === "overview" && (
                    <div className="space-y-4">
                        <KundliBirthSummary
                            data={kundliData}
                            dagdhaMethod={dagdhaMethod}
                            openDasha={() => setSelectedTab("dasa")}
                        />
                        <details className="kundli-report-panel">
                            <summary className="cursor-pointer font-semibold">
                                Calculation settings
                            </summary>
                            <p className="mt-2 text-sm text-[var(--c-text-m)]">
                                Swiss Ephemeris · Lahiri sidereal zodiac ·
                                Whole-sign natal houses
                            </p>
                            <label className="kundli-report-control">
                                Rahu and Ketu
                                <select
                                    value={node}
                                    onChange={event =>
                                        setNode(event.target.value as LunarNode)
                                    }>
                                    <option value="true">True Node</option>
                                    <option value="mean">Mean Node</option>
                                </select>
                            </label>
                            <label className="kundli-report-control">
                                Ephemeris time input
                                <select
                                    value={timeBasis}
                                    onChange={event =>
                                        setTimeBasis(
                                            event.target
                                                .value as typeof timeBasis
                                        )
                                    }>
                                    <option value="civil">
                                        Civil UTC · calendar Julian day
                                    </option>
                                    <option value="ut1">
                                        UT1 · Swiss Ephemeris correction
                                    </option>
                                </select>
                            </label>
                            <label className="kundli-report-control">
                                Dagdha Rashi method
                                <select
                                    value={dagdhaMethod}
                                    onChange={event =>
                                        setDagdhaMethod(
                                            event.target.value as DagdhaMethod
                                        )
                                    }>
                                    <option value="kundli">
                                        ParasharaGyanJyoti JSON
                                    </option>
                                    <option value="shoonya">
                                        Tithi Shoonya
                                    </option>
                                </select>
                            </label>
                        </details>
                        {/* Primary Facts Grid */}
                        <section className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                            {primaryFacts.map(item => (
                                <article
                                    key={item.label}
                                    className="rounded-xl px-4 py-3"
                                    style={{
                                        background: "var(--c-surface)",
                                        border: "1px solid var(--c-border)",
                                    }}>
                                    <p
                                        className="text-[10px] font-semibold tracking-wider uppercase"
                                        style={{ color: "var(--c-text-m)" }}>
                                        {item.label}
                                    </p>
                                    <p
                                        className="mt-0.5 text-sm font-bold"
                                        style={{ color: "var(--c-text)" }}>
                                        {item.value}
                                    </p>
                                </article>
                            ))}
                        </section>

                        {/* Ascendant Chart */}
                        <section
                            className="rounded-2xl p-4"
                            style={{
                                background: "var(--c-surface)",
                                border: "1px solid var(--c-border)",
                            }}>
                            <div className="mb-3 flex items-center justify-between">
                                <h2
                                    className="text-base font-bold"
                                    style={{ color: "var(--c-maroon)" }}>
                                    Ascendant Chart — लग्न कुंडली
                                </h2>
                                <span
                                    className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                                    style={{
                                        background: "rgba(212,163,115,0.1)",
                                        color: "var(--c-primary)",
                                    }}>
                                    Lagna
                                </span>
                            </div>
                            <div
                                className="flex justify-center rounded-xl p-2"
                                style={{
                                    background: "var(--c-warm)",
                                    border: "1px solid var(--c-border)",
                                }}>
                                <KundliChartSVG
                                    chartData={chartData}
                                    chartSetting={{ width: 300, height: 300 }}
                                />
                            </div>
                        </section>

                        {/* Information Chart */}
                        <section
                            className="rounded-2xl p-4"
                            style={{
                                background: "var(--c-surface)",
                                border: "1px solid var(--c-border)",
                            }}>
                            <div className="mb-3 flex items-center justify-between">
                                <h2
                                    className="text-base font-bold"
                                    style={{ color: "var(--c-maroon)" }}>
                                    ग्रह स्थिति — Planet Positions
                                </h2>
                                <span
                                    className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                                    style={{
                                        background: "var(--c-warm)",
                                        color: "var(--c-text-m)",
                                        border: "1px solid var(--c-border)",
                                    }}>
                                    Graha
                                </span>
                            </div>
                            <ChartInfoTable grahaData={kundliData.planets} />
                        </section>
                    </div>
                )}

                {selectedTab === "charts" && (
                    <KundliVargaPanel data={kundliData} />
                )}
                {selectedTab === "houses" && (
                    <KundliHousesPanel
                        data={kundliData}
                        latitude={lat}
                        longitude={lon}
                    />
                )}
                {selectedTab === "transit" && transit && transitAt && (
                    <KundliTransitPanel
                        data={kundliData}
                        input={transit}
                        datetime={transitAt}
                        onChange={setTransit}
                    />
                )}
                {selectedTab === "strength" && (
                    <KundliStrengthPanel
                        data={kundliData}
                        extended={extendedBhava}
                        setExtended={setExtendedBhava}
                    />
                )}
                {selectedTab === "advanced" && (
                    <KundliAdvancedPanel
                        data={kundliData}
                        mode={karakaMode}
                        setMode={setKarakaMode}
                    />
                )}

                {selectedTab === "yoga" && (
                    <div>
                        <section
                            className="rounded-2xl p-4"
                            style={{
                                background: "var(--c-surface)",
                                border: "1px solid var(--c-border)",
                            }}>
                            <KundliYogPhala kundliData={kundliData} />
                        </section>
                    </div>
                )}

                {selectedTab === "dasa" && (
                    <div>
                        <section
                            className="rounded-2xl p-4"
                            style={{
                                background: "var(--c-surface)",
                                border: "1px solid var(--c-border)",
                            }}>
                            <VimsottariDasa kundliData={kundliData} />
                        </section>
                    </div>
                )}
            </div>
        </div>
    );
}
