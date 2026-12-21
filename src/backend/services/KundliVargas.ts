import { getRasi } from "src/backend/services/constants/Rasi";

export const kundliVargas = [
    [1, "Rashi"],
    [2, "Hora"],
    [3, "Drekkana"],
    [4, "Chaturthamsa"],
    [5, "Panchamsa"],
    [6, "Shashthamsa"],
    [7, "Saptamsa"],
    [8, "Ashtamsa"],
    [9, "Navamsa"],
    [10, "Dashamsa"],
    [11, "Rudramsa"],
    [12, "Dwadashamsa"],
    [16, "Shodashamsa"],
    [20, "Vimshamsa"],
    [24, "Siddhamsa"],
    [27, "Bhamsa"],
    [30, "Trimshamsa"],
    [40, "Khavedamsa"],
    [45, "Akshavedamsa"],
    [60, "Shashtiamsa"],
    [81, "Nava Navamsa"],
    [108, "Ashtottaramsa"],
    [144, "Dwadasha Dwadashamsa"],
    [150, "Nadiamsa"],
] as const;

export type KundliVarga = (typeof kundliVargas)[number][0];

// BPHS, chapter 6. Signs here are zero-based. Degrees are projected within
// each division so the chart can display positions on a 30-degree sign scale.
export function getKundliVarga(
    longitude: number,
    division: KundliVarga
): ReturnType<typeof getRasi> {
    const natal = getRasi(longitude);
    const sign = natal.rasi_num - 1;
    const evenSign = sign % 2 === 1;
    const modality = sign % 3;
    const position = (natal.degree * division) / 30;
    const part = Math.floor(position);
    const degree = (position - part) * 30;

    switch (division) {
        case 1:
            return natal;
        case 2:
            return getRasi((evenSign === Boolean(part) ? 4 : 3) * 30 + degree);
        case 3:
            return getRasi((sign + 4 * part) * 30 + degree);
        case 4:
            return getRasi((sign + 3 * part) * 30 + degree);
        case 5:
            return getRasi(
                (evenSign ? [1, 5, 11, 9, 7] : [0, 10, 8, 2, 6])[part] * 30 +
                    degree
            );
        case 6:
            return getRasi(((evenSign ? 6 : 0) + part) * 30 + degree);
        case 7:
            return getRasi((sign + (evenSign ? 6 : 0) + part) * 30 + degree);
        case 8:
            return getRasi(([0, 8, 4][modality] + part) * 30 + degree);
        case 9:
            return getRasi((sign + [0, 8, 4][modality] + part) * 30 + degree);
        case 10:
            return getRasi((sign + (evenSign ? 8 : 0) + part) * 30 + degree);
        case 11:
            return getRasi((part - sign) * 30 + degree);
        case 12:
            return getRasi((sign + part) * 30 + degree);
        case 16:
        case 45:
            return getRasi((4 * modality + part) * 30 + degree);
        case 20:
            return getRasi(([0, 8, 4][modality] + part) * 30 + degree);
        case 24:
            return getRasi(((evenSign ? 3 : 4) + part) * 30 + degree);
        case 27:
            return getRasi((3 * (sign % 4) + part) * 30 + degree);
        case 30: {
            const limits = evenSign ? [5, 12, 20, 25, 30] : [5, 10, 18, 25, 30];
            const signs = evenSign ? [1, 5, 11, 9, 7] : [0, 10, 8, 2, 6];
            const index = limits.findIndex(limit => natal.degree < limit);
            // The unequal spans select signs. Project degrees cyclically.
            return getRasi(signs[index] * 30 + degree);
        }
        case 40:
            return getRasi(((evenSign ? 6 : 0) + part) * 30 + degree);
        // D60 variant counted from the natal sign.
        case 60:
            return getRasi((sign + part) * 30 + degree);
        case 81:
        case 150:
            return getRasi(longitude * division);
        case 108:
        case 144: {
            const first = getKundliVarga(longitude, division === 108 ? 9 : 12);
            return getKundliVarga((first.rasi_num - 1) * 30 + first.degree, 12);
        }
    }
}
