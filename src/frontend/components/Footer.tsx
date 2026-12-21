import ToolLink from "src/frontend/components/ToolLink";
import { useSessionContext } from "src/frontend/contexts/SessionContext";

export default function Footer() {
    const session = useSessionContext();

    return (
        <footer className="site-footer" inert={session.nav}>
            <div>
                <span>
                    <strong>Vedic Jyotish</strong>{" "}
                    <span lang="hi">वैदिक ज्योतिष</span>
                </span>
                <nav aria-label="Footer navigation">
                    <ToolLink page="About">About Jyotish</ToolLink>
                    <ToolLink page="Settings">Settings</ToolLink>
                </nav>
            </div>
        </footer>
    );
}
