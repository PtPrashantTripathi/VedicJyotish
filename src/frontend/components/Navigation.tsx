import { useEffect, useRef } from "react";
import { FaTimes } from "react-icons/fa";
import ToolLink from "src/frontend/components/ToolLink";
import { useSessionContext } from "src/frontend/contexts/SessionContext";
import { pageDetails } from "src/frontend/pages";

const quickLinks = [
    { page: "Home", label: "Home" },
    { page: "KundliForm", label: "Kundli" },
    { page: "Panchang", label: "Panchang" },
    { page: "KundliMatching", label: "Milan" },
] as const;

export default function Navigation() {
    const session = useSessionContext();
    const closeButton = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (!session.nav) return;

        closeButton.current?.focus();
        return () => document.getElementById("openDrawerBtn")?.focus();
    }, [session.nav]);

    return (
        <>
            <aside
                id="drawer"
                className="site-drawer"
                data-open={session.nav}
                inert={!session.nav}
                aria-label="Main menu"
                onKeyDown={event => {
                    if (event.key === "Escape") session.setNav(false);
                }}>
                <div className="site-drawer-heading">
                    <ToolLink page="Home" className="site-drawer-brand">
                        Vedic Jyotish
                    </ToolLink>
                    <button
                        ref={closeButton}
                        id="closeDrawerBtn"
                        type="button"
                        onClick={() => session.setNav(false)}
                        aria-label="Close menu">
                        <FaTimes aria-hidden="true" />
                    </button>
                </div>
                <nav aria-label="All tools">
                    {Object.entries(pageDetails)
                        .filter(([, detail]) => detail.nav)
                        .map(([page, detail]) => (
                            <ToolLink
                                key={page}
                                page={page as keyof typeof pageDetails}
                                className="site-drawer-link">
                                <detail.icon aria-hidden="true" />
                                <span lang="hi">{detail.title}</span>
                            </ToolLink>
                        ))}
                </nav>
            </aside>

            <nav
                inert={session.nav}
                aria-label="Quick navigation"
                className="site-quick-nav">
                {quickLinks.map(({ page, label }) => {
                    const Icon = pageDetails[page].icon;
                    return (
                        <ToolLink
                            key={page}
                            page={page}
                            aria-current={
                                session.searchParams.page === page ||
                                (page === "KundliForm" &&
                                    session.searchParams.page ===
                                        "KundliResult")
                                    ? "page"
                                    : undefined
                            }>
                            <Icon aria-hidden="true" />
                            {label}
                        </ToolLink>
                    );
                })}
            </nav>
        </>
    );
}
