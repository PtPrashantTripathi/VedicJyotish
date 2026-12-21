import { getRasi } from "src/backend/services/constants/Rasi";
import {
    getKundliVarga,
    type KundliVarga,
} from "src/backend/services/KundliVargas";

export const vargaThemes: Record<KundliVarga, string> = {
    1: "Natal chart and general circumstances",
    2: "Resources and sustenance",
    3: "Siblings and initiative",
    4: "Home, property and good fortune",
    5: "Influence and recognition",
    6: "Obstacles and wellbeing",
    7: "Children and lineage",
    8: "Life changes and longevity",
    9: "Partnership, dharma and the maturity of the chart",
    10: "Work and public responsibilities",
    11: "Challenges and losses",
    12: "Parents and ancestry",
    16: "Vehicles and comforts",
    20: "Spiritual practice",
    24: "Learning and education",
    27: "Personal strengths and vulnerabilities",
    30: "Adversity and conflict",
    40: "Maternal heritage",
    45: "Paternal heritage",
    60: "Subtle karmic influences",
    81: "Navamsa at a finer scale",
    108: "Ancestral themes within Navamsa",
    144: "Detailed lineage patterns",
    150: "Fine divisions in Nadi traditions",
};

// BPHS ch. 6. Some cycles start with the modality of the natal sign,
// others reverse in even signs. D20 has separate odd and even sequences.
const cycles: Partial<Record<KundliVarga, string[]>> = {
    3: ["Narada", "Agastya", "Durvasa"],
    4: ["Sanaka", "Sanandana", "Sanatkumara", "Sanatana"],
    7: [
        "Kshara",
        "Kshira",
        "Dadhi",
        "Ajya",
        "Ikshurasa",
        "Madya",
        "Shuddhajala",
    ],
    9: ["Deva", "Nara", "Rakshasa"],
    10: [
        "Indra",
        "Agni",
        "Yama",
        "Rakshasa",
        "Varuna",
        "Vayu",
        "Kubera",
        "Ishana",
        "Brahma",
        "Ananta",
    ],
    12: ["Ganesha", "Ashwini Kumar", "Yama", "Ahi"],
    16: ["Brahma", "Vishnu", "Hara", "Surya"],
    20: "Kali Gauri Jaya Lakshmi Vijaya Vimala Sati Tara Jwalamukhi Shveta Lalita Bagalamukhi Pratyangira Shachi Raudri Bhavani Varada Jaya Tripura Sumukhi".split(
        " "
    ),
    24: "Skanda Parashudhara Anala Vishvakarma Bhaga Mitra Maya Antaka Vrishadhvaja Govinda Madana Bhima".split(
        " "
    ),
    27: "Dasra Yama Agni Brahma Chandra Isha Aditi Jiva Ahi Pitri Bhaga Aryama Surya Tvashta Marut Indragni Mitra Vasava Nirriti Varuna Vishvedeva Govinda Vasu Varuna Ajapada Ahirbudhnya Pusha".split(
        " "
    ),
    40: "Vishnu Chandra Marichi Tvashta Dhata Shiva Ravi Yama Yaksha Gandharva Kala Varuna".split(
        " "
    ),
    45: ["Brahma", "Shiva", "Vishnu"],
    60: "Ghora Rakshasa Deva Kubera Yaksha Kinnara Bhrashta Kulaghna Garala Vahni Maya Purishaka Apampati Marutvan Kala Sarpa Amrita Indu Mridu Komala Heramba Brahma Vishnu Maheshvara Deva Ardra Kalinasha Kshitisha Kamalakara Gulika Mrityu Kala Davagni Ghora Yama Kantaka Shuddha Amrita Purnachandra Vishadagdha Kulanasha Vamshakshaya Utpata Kala Saumya Komala Shitala Karaladamshtra Chandramukhi Pravina Kalapavaka Dandayudha Nirmala Saumya Krura Atishitala Amrita Payodhi Brahmana Chandrarekha".split(
        " "
    ),
};
const even20 =
    "Daya Megha Chinnashira Pishachini Dhumavati Matangi Bala Bhadra Aruna Anala Pingala Chuchchuka Ghora Varahi Vaishnavi Sita Bhuvaneshi Bhairavi Mangala Aparajita".split(
        " "
    );
const interpretations: Record<string, string> = {
    Deva: "Harmony and shared purpose",
    Pitri: "Ancestry and inherited resources",
    Narada: "Communication and curiosity",
    Agastya: "Discipline and moderation",
    Durvasa: "Intensity and strong reactions",
    Sanaka: "Inquiry",
    Sanandana: "Contentment",
    Sanatkumara: "Knowledge",
    Sanatana: "Continuity",
    Kshara: "Salt and endurance",
    Kshira: "Milk and nourishment",
    Dadhi: "Curd and transformation",
    Ajya: "Ghee and refinement",
    Ikshurasa: "Sweetness",
    Madya: "Exuberance",
    Shuddhajala: "Clarity",
    Nara: "Worldly pursuits and compromise",
    Rakshasa: "Intensity and independence",
    Indra: "Leadership",
    Agni: "Energy and transformation",
    Yama: "Restraint",
    Varuna: "Order and boundaries",
    Vayu: "Change and movement",
    Kubera: "Stewardship of resources",
    Ananta: "Continuity",
    Ganesha: "Overcoming obstacles",
    "Ashwini Kumar": "Renewal",
    Ahi: "Hidden influences",
    Vishnu: "Preservation",
    Hara: "Release",
    Brahma: "Creation",
    Shiva: "Renewal",
    Surya: "Vitality",
    Mitra: "Cooperation",
    Tvashta: "Craftsmanship",
    Kala: "Time",
    Chandra: "Receptivity",
    Kinnara: "Artistic skill",
    Amrita: "Renewal",
    Ghora: "Intensity",
    Garala: "Tension",
    Marutvan: "Momentum",
    Kulaghna: "Breaks in tradition",
    Vishvakarma: "Design and construction",
    Madana: "Attraction",
    Anala: "Fire and initiative",
    Ravi: "Visibility",
    Govinda: "Protection",
    Gauri: "Purity",
    Sita: "Devotion",
    Bhairavi: "Courage",
    Jaya: "Victory",
    Shachi: "Sovereignty",
    Bagalamukhi: "Restraint",
    Tripura: "Integration",
};
const challenging = new Set(
    "Rakshasa Kshara Ahi Nirriti Ajapada Ghora Kulaghna Garala Purishaka Mrityu Davagni Kantaka Vishadagdha Vamshakshaya Utpata Sarpa".split(
        " "
    )
);
const mixed = new Set(
    "Narada Durvasa Nara Agni Vayu Yama Hara Bhairavi Parashudhara Anala Marut Ahirbudhnya Kala".split(
        " "
    )
);
export function amshaDeity(longitude: number, division: KundliVarga) {
    const sign = getRasi(longitude);
    const even = sign.rasi_num % 2 === 0;
    let part = Math.floor((sign.degree * division) / 30);
    const cycle = division === 20 && even ? even20 : cycles[division];
    let name: string;
    if (division === 2)
        name = getKundliVarga(longitude, 2).lord === "Sun" ? "Deva" : "Pitri";
    else if (division === 30) {
        const { lord } = getKundliVarga(longitude, 30);
        name =
            lord === "Mars"
                ? "Agni"
                : lord === "Saturn"
                  ? "Vayu"
                  : lord === "Jupiter"
                    ? "Indra"
                    : lord === "Mercury"
                      ? "Kubera"
                      : "Varuna";
    } else {
        if (!cycle) return;
        if (even && [7, 10, 16, 24, 60].includes(division))
            part = division - 1 - part;
        if ([3, 9, 45].includes(division)) part += (sign.rasi_num - 1) % 3;
        name = cycle[part % cycle.length];
    }
    const nature =
        division === 30 && ["Agni", "Vayu"].includes(name)
            ? "Malefic"
            : division === 30 && name === "Varuna"
              ? "Mixed"
              : challenging.has(name)
                ? "Malefic"
                : mixed.has(name)
                  ? "Mixed"
                  : "Benefic";
    const meaning =
        interpretations[name] ??
        (division === 27
            ? "Nakshatra ruler"
            : division === 20
              ? "Form of Shakti"
              : vargaThemes[division]);
    return { name, nature, meaning };
}
