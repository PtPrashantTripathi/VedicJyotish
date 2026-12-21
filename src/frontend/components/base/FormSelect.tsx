import React from "react";
import type { ISearchParams } from "src/frontend/utils/parseSearchParams";

/** Standardized component for all form selects to ensure visual consistency. */
export default function FormSelect({
    label,
    children,
    id,
    ...props
}: React.JSX.IntrinsicElements["select"] & {
    name: keyof ISearchParams;
    id: keyof ISearchParams;
    label: string;
}) {
    return (
        <div>
            <label
                className="mb-1.5 block text-xs font-semibold tracking-wide text-[var(--c-text-2)] uppercase"
                htmlFor={id}>
                {label}
            </label>
            <select
                {...props}
                id={id}
                // Merges the base styles with any custom classes passed in
                className={`w-full rounded-xl border border-[var(--c-border-s)] bg-[var(--c-surface)] px-4 py-3 text-sm text-[var(--c-text)] shadow-sm transition-colors duration-200 focus:border-[var(--c-primary)] ${props.className ?? ""}`}>
                {children}
            </select>
        </div>
    );
}
