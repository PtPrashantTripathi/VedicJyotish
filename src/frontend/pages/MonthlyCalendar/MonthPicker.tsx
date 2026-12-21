import type { DateTime } from "luxon";
import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
    FaCalendarAlt,
    FaChevronLeft,
    FaChevronRight,
    FaTimes,
} from "react-icons/fa";
import { useLang } from "src/frontend/i18n";

export default function MonthPicker({
    date,
    select,
}: {
    date: DateTime;
    select: (day: DateTime) => void;
}) {
    const { isHindi: hi } = useLang();
    const dialog = useRef<HTMLDialogElement>(null);
    const [year, setYear] = useState(String(date.year));
    const valid = /^\d{4}$/.test(year) && Number(year) >= 1000;
    const label = hi ? "महीना चुनें" : "Choose month";
    return (
        <>
            <button
                type="button"
                className="mp-choose"
                aria-haspopup="dialog"
                onClick={() => {
                    setYear(String(date.year));
                    dialog.current?.showModal();
                }}>
                <FaCalendarAlt aria-hidden="true" />
                {label}
            </button>
            {createPortal(
                <dialog
                    className="pan-dialog mp-picker"
                    ref={dialog}
                    aria-labelledby="mp-choose-title">
                    <div className="flex items-center justify-between">
                        <h2 id="mp-choose-title">{label}</h2>
                        <button
                            type="button"
                            onClick={() => dialog.current?.close()}
                            aria-label={hi ? "बंद करें" : "Close"}>
                            <FaTimes />
                        </button>
                    </div>
                    <div className="mp-year">
                        <button
                            type="button"
                            aria-label={hi ? "पिछला वर्ष" : "Previous year"}
                            disabled={!valid || year === "1000"}
                            onClick={() => setYear(String(Number(year) - 1))}>
                            <FaChevronLeft />
                        </button>
                        <input
                            inputMode="numeric"
                            maxLength={4}
                            value={year}
                            aria-label={hi ? "वर्ष" : "Year"}
                            onFocus={e => e.target.select()}
                            onChange={e =>
                                setYear(e.target.value.replace(/\D/g, ""))
                            }
                        />
                        <button
                            type="button"
                            aria-label={hi ? "अगला वर्ष" : "Next year"}
                            disabled={!valid || year === "9999"}
                            onClick={() => setYear(String(Number(year) + 1))}>
                            <FaChevronRight />
                        </button>
                    </div>
                    {!valid && (
                        <p role="alert">
                            {hi
                                ? "1000 से 9999 तक का वर्ष लिखें।"
                                : "Enter a year from 1000 to 9999."}
                        </p>
                    )}
                    <div className="mp-months">
                        {Array.from({ length: 12 }, (_, i) => {
                            const month = date.set({
                                month: i + 1,
                                year: valid ? Number(year) : date.year,
                            });
                            return (
                                <button
                                    type="button"
                                    key={i}
                                    disabled={!valid}
                                    aria-pressed={month.hasSame(date, "month")}
                                    onClick={() => {
                                        select(month);
                                        dialog.current?.close();
                                    }}>
                                    {month
                                        .setLocale(hi ? "hi-IN" : "en-IN")
                                        .toFormat("LLLL")}
                                </button>
                            );
                        })}
                    </div>
                </dialog>,
                document.body
            )}
        </>
    );
}
