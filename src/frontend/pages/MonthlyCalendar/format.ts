import type { DateTime } from "luxon";
import type { Panchanga } from "src/backend/services/calcPanchanga";
import type { CalendarDay } from "src/backend/services/calcPanchanga/monthly";

export function monthFormat(hi: boolean, format24: boolean) {
    const name = (label: { hindi: string; english: string }) =>
        hi ? label.hindi : label.english.replace(/([a-z])([A-Z])/g, "$1 $2");
    const date = (dt: DateTime, pattern: string) =>
        dt.setLocale(hi ? "hi-IN" : "en-IN").toFormat(pattern);
    const time = (dt: DateTime, relative?: DateTime) =>
        (relative && dt.hasSame(relative, "day")
            ? ""
            : date(dt, "d LLL") + " · ") +
        dt.toFormat(format24 ? "HH:mm" : "h:mm a");
    const month = (day: Panchanga) =>
        (day.masa.adhika ? (hi ? "अधिक " : "Adhika ") : "") +
        name(day.masa.name);
    const eventName = (e: CalendarDay["events"][number]) =>
        e.kind === "sankranti"
            ? hi
                ? name(e.name) + " संक्रांति"
                : "Sankranti · " + name(e.name)
            : name(e.paksha) + " " + name(e.name);
    return { name, date, time, month, eventName };
}
