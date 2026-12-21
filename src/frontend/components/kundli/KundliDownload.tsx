import type { DateTime } from "luxon";
import { useState } from "react";
import { FaDownload } from "react-icons/fa";
import { SiOpenai } from "react-icons/si";
import type { KundliData } from "src/backend/services/Kundli";
import type { KundliReport } from "src/backend/services/KundliChat";
import {
    buildKundliExport,
    type KundliExportOptions,
    kundliFilename,
} from "src/backend/services/KundliExport";
import { loadPhalDb } from "src/backend/services/phalLoader";

import KundliShare from "./KundliShare";

function saveJson(filename: string, report: KundliReport) {
    const blob = new Blob([JSON.stringify(report, null, 2)], {
        type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    try {
        link.click();
    } finally {
        link.remove();
        // Allow the browser to start reading the blob before releasing it.
        window.setTimeout(() => URL.revokeObjectURL(url), 30000);
    }
}

export default function KundliDownload({
    data,
    transitAt,
    ...options
}: {
    data: KundliData;
    transitAt?: DateTime;
} & Pick<
    KundliExportOptions,
    "name" | "dagdhaMethod" | "karakaMode" | "extendedBhava"
>) {
    const [includeExtras, setIncludeExtras] = useState(false);
    const [busy, setBusy] = useState<"download" | "chat">();
    const [share, setShare] = useState<KundliReport>();
    const [error, setError] = useState("");
    const invalidTime = transitAt && !transitAt.isValid;
    async function prepare(action: "download" | "chat") {
        if (busy || (transitAt && !transitAt.isValid)) return;
        setBusy(action);
        setError("");
        try {
            if (includeExtras) {
                try {
                    await loadPhalDb();
                } catch {
                    setError(
                        "Could not load interpretations. Retry or uncheck the extra results to download the standard file."
                    );
                    return;
                }
            }
            const report = buildKundliExport(data, {
                ...options,
                transitAt,
                includeExtras,
            });
            if (action === "chat") setShare(report);
            else
                saveJson(
                    kundliFilename(options.name, report.birth_details.date),
                    report
                );
        } catch {
            setError(
                "Could not prepare the JSON. Check the transit date or try again."
            );
        } finally {
            setBusy(undefined);
        }
    }
    return (
        <div className="flex flex-col items-start gap-2 sm:max-w-md sm:items-end sm:text-right">
            <div className="flex w-full flex-wrap justify-end gap-2">
                <button
                    type="button"
                    onClick={() => prepare("download")}
                    disabled={Boolean(busy || invalidTime)}
                    className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-[var(--c-maroon)] shadow-sm transition hover:bg-amber-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-60 sm:w-auto">
                    <FaDownload aria-hidden="true" />
                    {busy === "download"
                        ? "Preparing JSON…"
                        : "Download Kundli JSON"}
                </button>
                <button
                    type="button"
                    onClick={() => prepare("chat")}
                    disabled={Boolean(busy || invalidTime)}
                    aria-haspopup="dialog"
                    className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#ffdbac] px-4 py-2.5 text-sm font-bold text-[var(--c-maroon)] transition hover:bg-amber-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-60 sm:w-auto">
                    <SiOpenai size={18} aria-hidden="true" />
                    {busy === "chat" ? "Preparing…" : "Share with ChatGPT"}
                </button>
            </div>
            {share && (
                <KundliShare
                    report={share}
                    close={() => setShare(undefined)}
                    download={() => saveJson("kundli.json", share)}
                />
            )}
            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-white">
                <input
                    type="checkbox"
                    checked={includeExtras}
                    disabled={Boolean(busy)}
                    onChange={event => {
                        setError("");
                        setIncludeExtras(event.target.checked);
                    }}
                    className="size-4 shrink-0 accent-amber-500"
                />
                Add Yoga, full Dashas and Bala details
            </label>
            <p className="text-xs text-white/85">
                The file includes your name and birth details.
            </p>
            {(invalidTime || error) && (
                <p
                    role="alert"
                    className="text-sm font-semibold text-amber-100">
                    {invalidTime
                        ? "Enter a valid date and time in Transits to continue."
                        : error}
                </p>
            )}
        </div>
    );
}
