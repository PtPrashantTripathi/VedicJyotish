import type { ReactNode } from "react";

export default function ToolPageBanner({
    title,
    hindi,
    children,
}: {
    title: string;
    hindi?: string;
    children?: ReactNode;
}) {
    return (
        <header className="tool-page-banner mb-5">
            {hindi && (
                <p className="tool-page-hindi" lang="hi">
                    {hindi}
                </p>
            )}
            <h1>{title}</h1>
            {children && <p className="tool-page-summary">{children}</p>}
        </header>
    );
}
