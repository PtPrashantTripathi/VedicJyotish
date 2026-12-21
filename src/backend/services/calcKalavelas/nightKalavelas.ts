import { calculateDayKalavelas } from "src/backend/services/calcKalavelas/dayKalavelas";
import type { KalavelasEn } from "src/backend/services/constants/Planet";
import type { TimeSpan } from "src/backend/types";

/**
 * Gets the night lord based on the day of the week. Night sequence starts with
 * the 5th lord from the day lord.
 */
export function getNightLordIndex(dayOfWeek: number): number {
    return (dayOfWeek + 4) % 7;
}

/** Calculates night-time Kalavelas based on sunset time and night duration. */
export function calculateNightKalavelas(
    sunsetJd: number,
    nightDuration: number,
    dayOfWeek: number
): Record<KalavelasEn, TimeSpan> {
    return calculateDayKalavelas(
        sunsetJd,
        nightDuration,
        getNightLordIndex(dayOfWeek)
    );
}
