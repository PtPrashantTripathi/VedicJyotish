import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
    FaArrowRight,
    FaCopy,
    FaDownload,
    FaShareAlt,
    FaTimes,
} from "react-icons/fa";
import { SiOpenai } from "react-icons/si";
import {
    type KundliReport,
    prepareKundliChat,
} from "src/backend/services/KundliChat";
import { useLang } from "src/frontend/i18n";

const chatHome = "https://chatgpt.com/";

export default function KundliShare({
    report,
    close,
    download,
}: {
    report: KundliReport;
    close: () => void;
    download: () => void;
}) {
    const { isHindi: hi } = useLang();
    const dialog = useRef<HTMLDialogElement>(null);
    const [full, setFull] = useState(false);
    const [message, setMessage] = useState("");
    const [manual, setManual] = useState("");
    const status = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (message) status.current?.scrollIntoView({ block: "nearest" });
    }, [message]);
    const chat = useMemo(
        () => prepareKundliChat(report, hi, window.location.href),
        [report, hi]
    );
    const content = full ? chat.full : chat.summary;
    const quickLink = !full && chat.quickLink;
    const native = useMemo(() => {
        if (!full || !navigator.share || !navigator.canShare) return;
        const data = { title: "Kundli", text: chat.prompt, files: [chat.file] };
        if (navigator.canShare(data)) return data;
        // Some share sheets accept text files but reject application/json.
        const text = {
            title: "Kundli",
            text: chat.prompt,
            files: [
                new File([chat.full], "kundli.txt", { type: "text/plain" }),
            ],
        };
        return navigator.canShare(text) ? text : undefined;
    }, [full, chat]);
    useEffect(() => {
        dialog.current?.showModal();
    }, []);

    function choose(value: boolean) {
        setFull(value);
        setManual("");
        setMessage("");
    }
    async function copy(value: string, open = false) {
        setManual("");
        try {
            await navigator.clipboard.writeText(value);
            setMessage(
                hi
                    ? "कॉपी हो गया। ChatGPT में पेस्ट करके भेजें।"
                    : "Copied. Paste into ChatGPT and send."
            );
            if (open) window.open(chatHome, "_blank", "noopener,noreferrer");
        } catch {
            setManual(value);
            setMessage(
                hi
                    ? "नीचे का टेक्स्ट चुनकर कॉपी करें।"
                    : "Clipboard unavailable. Select and copy the text below."
            );
        }
    }
    async function shareFile() {
        if (!native) return;
        setManual("");
        setMessage("");
        try {
            await navigator.share(native);
        } catch (error) {
            if (error instanceof Error && error.name === "AbortError") return;
            setMessage(
                hi
                    ? "फ़ाइल शेयर नहीं हुई। JSON डाउनलोड करके ChatGPT में जोड़ें।"
                    : "Could not share this file. Download the JSON and attach it in ChatGPT."
            );
        }
    }
    return createPortal(
        <dialog
            ref={dialog}
            onClose={close}
            aria-labelledby="kundli-share-title"
            className="m-auto max-h-[90dvh] w-[min(94vw,500px)] max-w-[94vw] overflow-y-auto rounded-2xl bg-white p-4 text-left text-[var(--c-text)] shadow-2xl backdrop:bg-[#15163099] backdrop:backdrop-blur-sm sm:p-6">
            <div className="flex items-center justify-between gap-2">
                <h2
                    className="flex items-center gap-2 text-base font-extrabold sm:text-lg"
                    id="kundli-share-title">
                    <SiOpenai size={23} aria-hidden="true" />
                    Share with ChatGPT
                </h2>
                <button
                    type="button"
                    aria-label={hi ? "बंद करें" : "Close"}
                    onClick={() => dialog.current?.close()}
                    className="cursor-pointer rounded-full p-3 hover:bg-[var(--c-warm)]">
                    <FaTimes />
                </button>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[var(--c-text-2)]">
                {hi
                    ? "प्रॉम्प्ट में ChatGPT से पहले आपका सवाल पूछने को कहा गया है। आप करियर, रिश्तों, पढ़ाई या किसी और विषय पर बात कर सकते हैं।"
                    : "The prompt asks ChatGPT to start with one question about your interests, then wait for your answer."}
            </p>
            <div
                role="group"
                aria-label={hi ? "रिपोर्ट चुनें" : "Choose report"}
                className="my-4 grid grid-cols-2 gap-1 rounded-xl bg-[var(--c-bg)] p-1">
                {[false, true].map(value => (
                    <button
                        type="button"
                        key={String(value)}
                        aria-pressed={full === value}
                        className="min-h-11 cursor-pointer rounded-lg px-1 text-sm font-bold text-[var(--c-text-m)] aria-pressed:bg-white aria-pressed:text-[var(--c-primary-dk)] aria-pressed:shadow-sm"
                        onClick={() => choose(value)}>
                        {value
                            ? (hi ? "पूरा JSON" : "Full JSON") +
                              " · " +
                              Math.ceil(chat.file.size / 1024) +
                              " KB"
                            : hi
                              ? "संक्षिप्त कुंडली"
                              : "Quick summary"}
                    </button>
                ))}
            </div>
            <div className="rounded-xl border border-[var(--c-border)] p-4 text-sm leading-relaxed">
                <p className="font-bold">
                    {full
                        ? hi
                            ? "पूरी कुंडली और प्रॉम्प्ट"
                            : "Full Kundli and prompt"
                        : "D1 · D9 · D10 · " +
                          (hi ? "दशा · षड्बल क्रम" : "Dashas · Shadbala ranks")}
                </p>
                <p className="mt-1 text-[var(--c-text-2)]">
                    {full
                        ? hi
                            ? "इसमें नाम और जन्म विवरण शामिल हैं। कॉपी करने के बाद ChatGPT में पेस्ट करें। बड़े JSON के लिए फ़ाइल जोड़ें और प्रॉम्प्ट भेजें।"
                            : "Includes your name and birth details. Paste the copied text into ChatGPT. For long reports, attach the JSON and send the prompt."
                        : hi
                          ? "नाम, जन्म तारीख, समय और जगह शामिल नहीं हैं। कुंडली का सार और प्रॉम्प्ट ChatGPT के लिंक और ब्राउज़र हिस्ट्री में रह सकते हैं।"
                          : "Omits your name, birth date, time and location. The chart summary and prompt travel in the ChatGPT link and may stay in browser history."}
                </p>
                <details className="mt-3" key={String(full)}>
                    <summary className="cursor-pointer font-bold text-[var(--c-primary-dk)]">
                        {hi
                            ? "प्रॉम्प्ट और डेटा देखें"
                            : "Preview prompt and data"}
                    </summary>
                    <textarea
                        aria-label="ChatGPT prompt and JSON"
                        readOnly
                        value={content}
                        className="mt-2 h-36 w-full rounded-lg bg-[var(--c-bg)] p-3 font-mono text-xs"
                    />
                </details>
            </div>
            <div className="mt-4 flex flex-col gap-3">
                <button
                    type="button"
                    className="flex min-h-12 cursor-pointer items-center justify-center gap-3 rounded-xl bg-[var(--c-maroon)] px-3 py-2 text-sm font-bold text-white hover:bg-[#423b66]"
                    onClick={() => {
                        if (quickLink) {
                            window.open(
                                quickLink,
                                "_blank",
                                "noopener,noreferrer"
                            );
                            setMessage(
                                hi
                                    ? "अगर प्रॉम्प्ट न दिखे तो कॉपी करके पेस्ट करें।"
                                    : "If the prompt does not appear, copy and paste it."
                            );
                        } else void copy(content, true);
                    }}>
                    {quickLink
                        ? hi
                            ? "सार के साथ ChatGPT खोलें"
                            : "Open ChatGPT with summary"
                        : hi
                          ? "कॉपी करें और ChatGPT खोलें"
                          : "Copy & open ChatGPT"}
                    <FaArrowRight />
                </button>
                <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm font-bold text-[var(--c-primary-dk)] [&_button]:flex [&_button]:min-h-10 [&_button]:cursor-pointer [&_button]:items-center [&_button]:gap-2 hover:[&_button]:underline">
                    <button
                        type="button"
                        onClick={() => copy(full ? chat.prompt : content)}>
                        <FaCopy />
                        {full
                            ? hi
                                ? "प्रॉम्प्ट कॉपी करें"
                                : "Copy prompt"
                            : hi
                              ? "सार और प्रॉम्प्ट कॉपी करें"
                              : "Copy summary & prompt"}
                    </button>
                    {full && (
                        <button type="button" onClick={download}>
                            <FaDownload />
                            {hi ? "JSON डाउनलोड करें" : "Download JSON"}
                        </button>
                    )}
                    {native && (
                        <button type="button" onClick={shareFile}>
                            <FaShareAlt />
                            {hi ? "फ़ाइल शेयर करें" : "Share file"}
                        </button>
                    )}
                </div>
            </div>
            {message && (
                <div
                    ref={status}
                    role="status"
                    className="rounded-xl bg-[var(--c-warm)] p-3 text-sm">
                    {message}{" "}
                    <a
                        target="_blank"
                        rel="noopener noreferrer"
                        href={chatHome}
                        className="font-bold underline">
                        {hi ? "ChatGPT खोलें" : "Open ChatGPT"}
                    </a>
                    {manual && (
                        <textarea
                            aria-label="Manual copy"
                            className="mt-3 h-28 w-full rounded-md bg-white p-2 font-mono text-xs"
                            value={manual}
                            readOnly
                            onFocus={e => e.target.select()}
                        />
                    )}
                </div>
            )}
        </dialog>,
        document.body
    );
}
