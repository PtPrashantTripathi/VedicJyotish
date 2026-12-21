import type { DateTime } from "luxon";
import { tropicalYearExtended } from "src/backend/services/calcVimsottariDasa/MeanTropicalYear";
import type { Nakshatra } from "src/backend/services/constants/Nakshatra";
import type { NavagrahaEn } from "src/backend/services/constants/Planet";
import { getPhalDb } from "src/backend/services/phalLoader";
import type { SourceBookEn, Translation } from "src/backend/services/types";
import { reorderArray } from "src/backend/services/utils";

/** TYPE DEFINITIONS */

/** Represents the astrological phala (results) from a source text. */
export type DashaPhal = Partial<
    Record<SourceBookEn, Translation<string, string>>
>;

/** Enumerates the different levels of Vimsottari Dasha periods. */
export type DashaName =
    | "MahaDasha"
    | "AntarDasha"
    | "PratyantarDasha"
    | "SookshmaDasha"
    | "PraanaDasha"
    | "DehaDasha";

/** Represents a single Dasha period entry with all its calculated properties. */
export interface Dasha {
    Name: DashaName;
    Lord: NavagrahaEn;
    StartDate: DateTime;
    EndDate: DateTime;
    Phal: DashaPhal;
    ChildDasha: Dasha[];
}

/** STATIC DATA */

/** The duration in years for each planetary lord in the Vimsottari Dasha system. */
export const DurationOfVimsottariDasa: Record<NavagrahaEn, number> = {
    Mercury: 17,
    Ketu: 7,
    Venus: 20,
    Sun: 6,
    Moon: 10,
    Mars: 7,
    Rahu: 18,
    Jupiter: 16,
    Saturn: 19,
};

/**
 * A map to define the hierarchy of Dasha levels.
 *
 * @example
 *     The child of a 'MahaDasha' is an 'AntarDasha'.
 */
const childDasha: Record<DashaName, DashaName | undefined> = {
    MahaDasha: "AntarDasha",
    AntarDasha: "PratyantarDasha",
    PratyantarDasha: "SookshmaDasha",
    SookshmaDasha: "PraanaDasha",
    PraanaDasha: "DehaDasha",
    DehaDasha: undefined,
};

/**
 * # =============================================================================
 *
 * PUBLIC FUNCTIONS
 */

/**
 * Calculates the complete Vimsottari Dasha tree from the date of birth and the
 * Moon's Nakshatra.
 *
 * @param JD - The Julian Day number of the birth moment.
 * @param moon_nakshatra - The Nakshatra in which the Moon is placed at birth.
 * @param DOB - The date and time of birth as a Luxon DateTime object.
 * @returns An array of MahaDasha objects, each containing its sub-dashas.
 */
export function calcVimsottariDasa(
    JD: number,
    moon_nakshatra: Nakshatra,
    DOB: DateTime,
    yearBasis: "julian" | "tropical" = "julian"
): Dasha[] {
    // Use elapsed time so daylight-saving transitions cannot move a boundary.
    const solarYear =
        yearBasis === "julian" ? 365.25 : tropicalYearExtended(JD);

    // Calculate the total degrees of the Moon's nakshatra (360/27).
    const degreesPerNakshatra = 360 / 27;

    // Calculate the degree balance of the Moon's nakshatra at birth.
    // The `degree` property of Nakshatra is the position within the Nakshatra, from 0 to degreesPerNakshatra.
    const remainingDegreeInNakshatra =
        degreesPerNakshatra - moon_nakshatra.degree;

    // Calculate the duration of the remaining part of the first MahaDasha.
    const dasaBalance =
        DurationOfVimsottariDasa[moon_nakshatra.lord] *
        (remainingDegreeInNakshatra / degreesPerNakshatra);

    // Calculate the start date of the entire Vimsottari Dasa cycle.
    // Subtract the *elapsed* portion (total period minus remaining balance)
    // to get the date when the current MahaDasha actually began before birth.
    const elapsedInCurrentDasha =
        DurationOfVimsottariDasa[moon_nakshatra.lord] - dasaBalance;
    const StartDate = DOB.minus({
        milliseconds: elapsedInCurrentDasha * solarYear * 86400000,
    });

    // Compute the full Dasha tree starting from the MahaDasha level.
    return computeDasha(
        "MahaDasha",
        moon_nakshatra.lord,
        StartDate,
        solarYear,
        120 // The total duration of all Maha Dashas is 120 years.
    );
}

/**
 * A recursive function to compute Dasha periods at different levels (Maha,
 * Antar, etc.).
 *
 * @param dashaName - The name of the current Dasha level being calculated.
 * @param parentLord - The planetary lord of the parent Dasha.
 * @param startDate - The start date of the current Dasha sequence.
 * @param solarYear - The length of the tropical year in days.
 * @param parentDuration - The total duration of the parent Dasha sequence in
 *   years.
 * @returns An array of Dasha objects for the current level.
 */
function computeDasha(
    dashaName: DashaName,
    parentLord: NavagrahaEn,
    startDate: DateTime,
    solarYear: number,
    parentDuration: number
): Dasha[] {
    // Get the sequence of lords for the current Dasha level, starting with the parent lord.
    const sequence = reorderArray(
        Object.keys(DurationOfVimsottariDasa),
        parentLord
    ) as NavagrahaEn[];

    let cursor = startDate;

    return sequence.map(currentLord => {
        // Calculate the duration of the current Dasha period.
        // The duration of a sub-dasha is proportional to its lord's period
        // relative to the total 120-year cycle.
        const durationYears =
            (DurationOfVimsottariDasa[currentLord] * parentDuration) / 120;

        const endDate = cursor.plus({
            milliseconds: durationYears * solarYear * 86400000,
        });

        const childDashaName = childDasha[dashaName];

        const dashaEntry: Dasha = {
            Name: dashaName,
            Lord: currentLord,
            StartDate: cursor,
            EndDate: endDate,
            // Assign the correct Phal (results) based on the Dasha level.
            Phal:
                dashaName === "MahaDasha"
                    ? (getPhalDb()?.maha_dasha_phal?.[currentLord] ?? {})
                    : dashaName === "AntarDasha"
                      ? (getPhalDb()?.antar_dasha_phal?.[parentLord]?.[
                            currentLord
                        ] ?? {})
                      : {},
            // Recursively compute the next level of child dashas (up to PratyantarDasha).
            ChildDasha:
                childDashaName === "AntarDasha" ||
                childDashaName === "PratyantarDasha"
                    ? computeDasha(
                          childDashaName,
                          currentLord,
                          cursor,
                          solarYear,
                          durationYears
                      )
                    : [],
        };

        // Advance the cursor to the end date for the next iteration.
        cursor = endDate;
        return dashaEntry;
    });
}
