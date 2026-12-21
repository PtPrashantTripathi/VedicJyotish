import { DateTime } from "luxon";
import { useMemo } from "react";
import { FaArrowRight, FaMapMarkerAlt, FaSun } from "react-icons/fa";
import { getPanchanga } from "src/backend/services/calcPanchanga";
import ToolLink from "src/frontend/components/ToolLink";
import { useSessionContext } from "src/frontend/contexts/SessionContext";
import { pageDetails,type ValidPageType } from "src/frontend/pages";

const toolGroups = [
    {
        title: "Birth & compatibility",
        tools: [
            {
                page: "KundliForm",
                title: "Janam Kundli",
                description:
                    "Create your birth chart and explore graha positions, divisional charts, yogas and dashas.",
            },
            {
                page: "KundliMatching",
                title: "Kundli Milan",
                description:
                    "Compare two birth charts with traditional Ashtakoota Guna Milan.",
            },
        ],
    },
    {
        title: "Panchang & timing",
        tools: [
            {
                page: "Panchang",
                title: "Daily Panchang",
                description:
                    "Find tithi, nakshatra, yoga, karana and muhurta for your location.",
            },
            {
                page: "MonthlyCalendar",
                title: "Monthly Panchang",
                description:
                    "Explore daily tithis, lunar phases and Sankranti timings for the month.",
            },
            {
                page: "HinduTime",
                title: "Hindu Time",
                description:
                    "Read the traditional clock in ghati, pala and vipala.",
            },
        ],
    },
] satisfies {
    title: string;
    tools: { page: ValidPageType; title: string; description: string }[];
}[];

function PanchangPreview() {
    const { searchParams } = useSessionContext();
    const { date, tznm, lon, lat, city } = searchParams;
    const panchang = useMemo(() => {
        const day = DateTime.fromISO(date, { zone: tznm });
        if (!day.isValid) return undefined;
        try {
            return getPanchanga(day, lon, lat);
        } catch {
            return undefined;
        }
    }, [date, tznm, lon, lat]);

    return (
        <aside
            className="panchang-preview"
            aria-labelledby="panchang-preview-title">
            <div className="panchang-preview-heading">
                <span className="directory-icon">
                    <FaSun aria-hidden="true" />
                </span>
                <div>
                    <h2 id="panchang-preview-title">Panchang at a glance</h2>
                    <p>
                        {panchang?.datetime.toFormat("cccc, d LLLL yyyy") ??
                            date}
                    </p>
                </div>
            </div>
            <p className="panchang-location">
                <FaMapMarkerAlt aria-hidden="true" /> {city}
            </p>
            {panchang ? (
                <dl>
                    <div>
                        <dt>Tithi</dt>
                        <dd lang="hi">{panchang.tithi.name.hindi}</dd>
                    </div>
                    <div>
                        <dt>Nakshatra</dt>
                        <dd lang="hi">{panchang.nakshatra.name.hindi}</dd>
                    </div>
                    <div>
                        <dt>Yoga</dt>
                        <dd lang="hi">{panchang.yoga.name.hindi}</dd>
                    </div>
                    <div>
                        <dt>Sunrise</dt>
                        <dd>{panchang.sunrise.dt.toFormat("h:mm a")}</dd>
                    </div>
                    <div>
                        <dt>Sunset</dt>
                        <dd>{panchang.sunset.dt.toFormat("h:mm a")}</dd>
                    </div>
                </dl>
            ) : (
                <p className="panchang-location">
                    Preview unavailable for this date and location.
                </p>
            )}
            <ToolLink page="Panchang" className="panchang-preview-link">
                Full Panchang <FaArrowRight aria-hidden="true" />
            </ToolLink>
        </aside>
    );
}

export default function Home() {
    return (
        <>
            <section className="jyotish-hero" aria-labelledby="hero-title">
                <div className="jyotish-hero-content">
                    <p className="jyotish-hero-hindi" lang="hi">
                        वैदिक ज्योतिष
                    </p>
                    <h1 id="hero-title">
                        Vedic astrology
                        <br /> tools &amp; calculators
                    </h1>
                    <p className="jyotish-hero-summary">
                        Create your Janam Kundli, compare birth charts, and
                        explore the Hindu Panchang.
                    </p>
                    <div className="jyotish-hero-actions">
                        <ToolLink page="KundliForm" className="jyotish-primary">
                            Create Kundli <FaArrowRight aria-hidden="true" />
                        </ToolLink>
                        <ToolLink page="Panchang" className="jyotish-secondary">
                            View Panchang
                        </ToolLink>
                    </div>
                </div>
            </section>

            <div className="directory-layout">
                <section
                    className="tool-directory"
                    aria-labelledby="directory-title">
                    <h2 id="directory-title">Explore the tools</h2>
                    {toolGroups.map(group => (
                        <section key={group.title} className="directory-group">
                            <h3>{group.title}</h3>
                            <div className="directory-grid">
                                {group.tools.map(
                                    ({ page, title, description }) => {
                                        const detail = pageDetails[page];
                                        return (
                                            <ToolLink
                                                page={page}
                                                key={page}
                                                className="directory-card">
                                                <span className="directory-icon">
                                                    <detail.icon aria-hidden="true" />
                                                </span>
                                                <span className="directory-card-copy">
                                                    <strong>{title}</strong>
                                                    <span
                                                        lang="hi"
                                                        className="directory-hindi">
                                                        {detail.title}
                                                    </span>
                                                    <span className="directory-description">
                                                        {description}
                                                    </span>
                                                </span>
                                                <FaArrowRight
                                                    aria-hidden="true"
                                                    className="directory-arrow"
                                                />
                                            </ToolLink>
                                        );
                                    }
                                )}
                            </div>
                        </section>
                    ))}
                </section>
                <PanchangPreview />
            </div>
        </>
    );
}
