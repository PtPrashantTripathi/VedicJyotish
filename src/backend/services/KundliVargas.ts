import { getRasi } from "src/backend/services/constants/Rasi";

export const kundliVargas = [
    [1, "Rashi"],
    [2, "Hora"],
    [3, "Drekkana"],
    [4, "Chaturthamsa"],
    [7, "Saptamsa"],
    [9, "Navamsa"],
    [10, "Dashamsa"],
    [12, "Dwadashamsa"],
    [16, "Shodashamsa"],
    [20, "Vimshamsa"],
    [24, "Siddhamsa"],
    [27, "Bhamsa"],
    [30, "Trimshamsa"],
    [40, "Khavedamsa"],
    [45, "Akshavedamsa"],
    [60, "Shashtiamsa"],
] as const;

export type KundliVarga = (typeof kundliVargas)[number][0];

// BPHS, chapter 6. Signs here are zero-based. Degrees are projected within
// each division so the chart can display positions on a 30-degree sign scale.
export function getKundliVarga(longitude: number, division: KundliVarga) {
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
        case 7:
            return getRasi((sign + (evenSign ? 6 : 0) + part) * 30 + degree);
        case 9:
            return getRasi((sign + [0, 8, 4][modality] + part) * 30 + degree);
        case 10:
            return getRasi((sign + (evenSign ? 8 : 0) + part) * 30 + degree);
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
            const start = limits[index - 1] ?? 0;
            return getRasi(
                signs[index] * 30 +
                    ((natal.degree - start) * 30) / (limits[index] - start)
            );
        }
        case 40:
            return getRasi(((evenSign ? 6 : 0) + part) * 30 + degree);
        // D60 variant counted from the natal sign.
        case 60:
            return getRasi((sign + part) * 30 + degree);
    }
}
