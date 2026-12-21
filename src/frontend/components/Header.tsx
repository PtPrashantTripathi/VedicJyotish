import { FaBars, FaCog, FaSun } from "react-icons/fa";
import ToolLink from "src/frontend/components/ToolLink";
import { useSessionContext } from "src/frontend/contexts/SessionContext";

const primaryTools = [
    { page: "KundliForm", label: "Janam Kundli" },
    { page: "Panchang", label: "Daily Panchang" },
    { page: "MonthlyCalendar", label: "Monthly Panchang" },
    { page: "KundliMatching", label: "Kundli Milan" },
    { page: "HinduTime", label: "Hindu Time" },
] as const;

export default function Header() {
    const session = useSessionContext();

    return (
        <header className="site-header" inert={session.nav}>
            <div className="site-header-inner">
                <ToolLink page="Home" className="site-brand">
                    <span className="site-brand-mark">
                        <FaSun aria-hidden="true" />
                    </span>
                    <span>
                        <strong>Vedic Jyotish</strong>
                        <span lang="hi">वैदिक ज्योतिष</span>
                    </span>
                </ToolLink>
                <nav aria-label="Main navigation" className="site-desktop-nav">
                    {primaryTools.map(({ page, label }) => (
                        <ToolLink
                            key={page}
                            page={page}
                            className="site-nav-link"
                            aria-current={
                                session.searchParams.page === page ||
                                (page === "KundliForm" &&
                                    session.searchParams.page ===
                                        "KundliResult")
                                    ? "page"
                                    : undefined
                            }>
                            {label}
                        </ToolLink>
                    ))}
                </nav>
                <ToolLink page="Settings" className="site-settings">
                    <FaCog aria-hidden="true" /> <span>Settings</span>
                </ToolLink>
                <button
                    id="openDrawerBtn"
                    type="button"
                    className="site-menu-button"
                    aria-expanded={session.nav}
                    aria-controls="drawer"
                    aria-label="Open main menu"
                    onClick={() => session.setNav(true)}>
                    <FaBars aria-hidden="true" />
                </button>
            </div>
        </header>
    );
}
