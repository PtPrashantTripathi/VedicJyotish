import type { DateTime } from "luxon";
import { getSamvatsara } from "src/backend/services/constants/Samvatsara";

// Chaitra-based years. Before the spring new moon, the late lunar months
// still belong to the year that began in the previous Gregorian year.
export function calcSamvatsara(day: DateTime, masa: number) {
    const year = day.year - Number(day.month <= 5 && masa >= 9);
    const saka = year - 78;
    // Southern 60-year cycle, starting with Prabhava in 1987.
    const cycle = ((((year - 1987) % 60) + 60) % 60) + 1;
    return {
        kali: saka + 3179,
        saka_samvat: saka,
        vikrama_samvat: year + 57,
        ...getSamvatsara(cycle),
    };
}
