/**
 * SAMPLE (dummy) data: Kenyan institutions offering the courses the app
 * recommends. Programme lists, entry grades, durations and intakes are
 * illustrative only and must be checked with KUCCPS / the institution
 * before use in production. Replace with a backend endpoint later.
 */

export type StudyLevel = 'degree' | 'diploma' | 'certificate' | 'artisan';

export type StudyField =
    | 'computing'
    | 'business'
    | 'engineering'
    | 'health'
    | 'agriculture'
    | 'education'
    | 'hospitality'
    | 'aviation'
    | 'media'
    | 'arts'
    | 'law'
    | 'social'
    | 'sports';

export type InstitutionType =
    | 'Public University'
    | 'Private University'
    | 'National Polytechnic'
    | 'TVET Institute'
    | 'Medical Training College'
    | 'Specialised College'
    | 'Teachers Training College';

export interface Institution {
    id: string;
    name: string;
    type: InstitutionType;
    county: string;
    offers: Partial<Record<StudyLevel, StudyField[]>>;
}

const ALL_TVET: StudyField[] = [
    'computing', 'business', 'engineering', 'hospitality', 'agriculture', 'social',
];

export const INSTITUTIONS: Institution[] = [
    /* ---------------- Public universities ---------------- */
    {
        id: 'uon', name: 'University of Nairobi', type: 'Public University', county: 'Nairobi',
        offers: { degree: ['computing', 'business', 'engineering', 'health', 'agriculture', 'education', 'media', 'arts', 'law', 'social', 'aviation'] },
    },
    {
        id: 'ku', name: 'Kenyatta University', type: 'Public University', county: 'Kiambu',
        offers: {
            degree: ['computing', 'business', 'engineering', 'health', 'agriculture', 'education', 'hospitality', 'media', 'arts', 'law', 'social', 'sports', 'aviation'],
            diploma: ['education', 'hospitality'],
        },
    },
    {
        id: 'jkuat', name: 'Jomo Kenyatta University of Agriculture and Technology (JKUAT)', type: 'Public University', county: 'Kiambu',
        offers: {
            degree: ['computing', 'business', 'engineering', 'health', 'agriculture', 'hospitality', 'arts'],
            diploma: ['computing', 'business', 'engineering'],
        },
    },
    {
        id: 'moi', name: 'Moi University', type: 'Public University', county: 'Uasin Gishu',
        offers: { degree: ['computing', 'business', 'engineering', 'health', 'agriculture', 'education', 'hospitality', 'media', 'law', 'social', 'sports'] },
    },
    {
        id: 'egerton', name: 'Egerton University', type: 'Public University', county: 'Nakuru',
        offers: {
            degree: ['agriculture', 'computing', 'business', 'education', 'health', 'engineering', 'law', 'social', 'hospitality'],
            diploma: ['agriculture'],
        },
    },
    {
        id: 'maseno', name: 'Maseno University', type: 'Public University', county: 'Kisumu',
        offers: { degree: ['computing', 'business', 'education', 'health', 'social', 'media', 'agriculture', 'sports'] },
    },
    {
        id: 'tuk', name: 'Technical University of Kenya', type: 'Public University', county: 'Nairobi',
        offers: {
            degree: ['computing', 'engineering', 'business', 'media', 'arts', 'hospitality'],
            diploma: ['computing', 'engineering', 'business', 'media', 'arts'],
            certificate: ['computing', 'engineering'],
        },
    },
    {
        id: 'mmu', name: 'Multimedia University of Kenya', type: 'Public University', county: 'Nairobi',
        offers: {
            degree: ['computing', 'media', 'engineering', 'business'],
            diploma: ['computing', 'media'],
        },
    },
    {
        id: 'dekut', name: 'Dedan Kimathi University of Technology', type: 'Public University', county: 'Nyeri',
        offers: { degree: ['engineering', 'computing', 'business', 'hospitality'] },
    },
    {
        id: 'mmust', name: 'Masinde Muliro University of Science and Technology', type: 'Public University', county: 'Kakamega',
        offers: { degree: ['computing', 'engineering', 'health', 'education', 'agriculture', 'social', 'sports'] },
    },
    {
        id: 'tum', name: 'Technical University of Mombasa', type: 'Public University', county: 'Mombasa',
        offers: {
            degree: ['engineering', 'computing', 'business', 'hospitality'],
            diploma: ['engineering', 'computing', 'business', 'hospitality'],
        },
    },
    {
        id: 'uoe', name: 'University of Eldoret', type: 'Public University', county: 'Uasin Gishu',
        offers: { degree: ['agriculture', 'education', 'computing', 'business'] },
    },

    /* ---------------- Private universities ---------------- */
    {
        id: 'strathmore', name: 'Strathmore University', type: 'Private University', county: 'Nairobi',
        offers: {
            degree: ['computing', 'business', 'law', 'hospitality'],
            diploma: ['computing', 'business'],
        },
    },
    {
        id: 'kca', name: 'KCA University', type: 'Private University', county: 'Nairobi',
        offers: {
            degree: ['computing', 'business'],
            diploma: ['computing', 'business'],
            certificate: ['computing', 'business'],
        },
    },
    {
        id: 'mku', name: 'Mount Kenya University', type: 'Private University', county: 'Kiambu',
        offers: {
            degree: ['computing', 'business', 'health', 'education', 'hospitality', 'media', 'law', 'social'],
            diploma: ['health', 'business', 'computing', 'education', 'hospitality'],
            certificate: ['business', 'computing'],
        },
    },
    {
        id: 'daystar', name: 'Daystar University', type: 'Private University', county: 'Machakos',
        offers: { degree: ['media', 'business', 'social', 'education', 'computing'] },
    },
    {
        id: 'kemu', name: 'Kenya Methodist University', type: 'Private University', county: 'Meru',
        offers: {
            degree: ['health', 'business', 'computing', 'education'],
            diploma: ['health', 'business'],
        },
    },
    {
        id: 'zetech', name: 'Zetech University', type: 'Private University', county: 'Kiambu',
        offers: {
            degree: ['computing', 'business', 'media'],
            diploma: ['computing', 'business', 'media', 'hospitality'],
            certificate: ['computing', 'business', 'media'],
        },
    },

    /* ---------------- National polytechnics & TVETs ---------------- */
    { id: 'kabete-np', name: 'Kabete National Polytechnic', type: 'National Polytechnic', county: 'Nairobi', offers: { diploma: [...ALL_TVET, 'arts'], certificate: [...ALL_TVET, 'arts'], artisan: ['engineering', 'hospitality', 'arts'] } },
    { id: 'coast-np', name: 'Kenya Coast National Polytechnic', type: 'National Polytechnic', county: 'Mombasa', offers: { diploma: [...ALL_TVET, 'aviation'], certificate: [...ALL_TVET, 'aviation'], artisan: ['engineering', 'hospitality', 'aviation'] } },
    { id: 'eldoret-np', name: 'Eldoret National Polytechnic', type: 'National Polytechnic', county: 'Uasin Gishu', offers: { diploma: [...ALL_TVET, 'health', 'sports'], certificate: [...ALL_TVET, 'sports'], artisan: ['engineering', 'agriculture', 'sports'] } },
    { id: 'kisumu-np', name: 'Kisumu National Polytechnic', type: 'National Polytechnic', county: 'Kisumu', offers: { diploma: [...ALL_TVET, 'arts', 'media'], certificate: [...ALL_TVET, 'arts', 'media'], artisan: ['engineering', 'hospitality'] } },
    { id: 'meru-np', name: 'Meru National Polytechnic', type: 'National Polytechnic', county: 'Meru', offers: { diploma: [...ALL_TVET, 'education'], certificate: ALL_TVET, artisan: ['engineering', 'agriculture', 'business'] } },
    { id: 'nyeri-np', name: 'Nyeri National Polytechnic', type: 'National Polytechnic', county: 'Nyeri', offers: { diploma: [...ALL_TVET, 'law'], certificate: [...ALL_TVET, 'law'], artisan: ['engineering', 'law', 'social'] } },
    { id: 'kitale-np', name: 'Kitale National Polytechnic', type: 'National Polytechnic', county: 'Trans Nzoia', offers: { diploma: ALL_TVET, certificate: ALL_TVET, artisan: ['engineering', 'agriculture'] } },
    { id: 'sigalagala-np', name: 'Sigalagala National Polytechnic', type: 'National Polytechnic', county: 'Kakamega', offers: { diploma: [...ALL_TVET, 'sports'], certificate: [...ALL_TVET, 'sports'], artisan: ['engineering', 'sports', 'business'] } },
    { id: 'thika-tti', name: 'Thika Technical Training Institute', type: 'TVET Institute', county: 'Kiambu', offers: { diploma: ALL_TVET, certificate: ALL_TVET, artisan: ['engineering', 'business', 'social'] } },
    { id: 'nairobi-tti', name: 'Nairobi Technical Training Institute', type: 'TVET Institute', county: 'Nairobi', offers: { diploma: ['computing', 'business', 'engineering', 'arts', 'law'], certificate: ['computing', 'business', 'engineering', 'arts', 'law'], artisan: ['engineering', 'business', 'law'] } },
    { id: 'rvist', name: 'Rift Valley Institute of Science and Technology', type: 'TVET Institute', county: 'Nakuru', offers: { diploma: [...ALL_TVET, 'health'], certificate: ALL_TVET, artisan: ['engineering', 'agriculture', 'health'] } },

    /* ---------------- Specialised colleges ---------------- */
    { id: 'kmtc', name: 'Kenya Medical Training College (KMTC)', type: 'Medical Training College', county: 'Countrywide campuses', offers: { diploma: ['health'], certificate: ['health'], artisan: ['health'] } },
    { id: 'utalii', name: 'Kenya Utalii College', type: 'Specialised College', county: 'Nairobi', offers: { diploma: ['hospitality'], certificate: ['hospitality'], artisan: ['hospitality'] } },
    { id: 'kimc', name: 'Kenya Institute of Mass Communication (KIMC)', type: 'Specialised College', county: 'Nairobi', offers: { diploma: ['media'], certificate: ['media'] } },
    { id: 'easa', name: 'East African School of Aviation', type: 'Specialised College', county: 'Nairobi', offers: { degree: ['aviation'], diploma: ['aviation'], certificate: ['aviation'], artisan: ['aviation'] } },
    { id: 'kac', name: 'Kenya Aeronautical College', type: 'Specialised College', county: 'Nairobi', offers: { diploma: ['aviation'], certificate: ['aviation'], artisan: ['aviation'] } },
    { id: 'ksl', name: 'Kenya School of Law', type: 'Specialised College', county: 'Nairobi', offers: { diploma: ['law'], certificate: ['law'], artisan: ['law'] } },
    { id: 'kiswcd', name: 'Kenya Institute of Social Work and Community Development', type: 'Specialised College', county: 'Nairobi', offers: { diploma: ['social'], certificate: ['social'], artisan: ['social'] } },
    { id: 'bukura', name: 'Bukura Agricultural College', type: 'Specialised College', county: 'Kakamega', offers: { diploma: ['agriculture'], certificate: ['agriculture'], artisan: ['agriculture'] } },
    { id: 'ahiti', name: 'Animal Health and Industry Training Institute, Kabete', type: 'Specialised College', county: 'Kiambu', offers: { diploma: ['agriculture'], certificate: ['agriculture'] } },
    { id: 'kfc', name: 'Kenya Forestry College, Londiani', type: 'Specialised College', county: 'Kericho', offers: { diploma: ['agriculture'], certificate: ['agriculture'], artisan: ['agriculture'] } },
    { id: 'kim', name: 'Kenya Institute of Management', type: 'Specialised College', county: 'Countrywide branches', offers: { diploma: ['business'], certificate: ['business'], artisan: ['business'] } },
    { id: 'bifa', name: 'Buruburu Institute of Fine Arts', type: 'Specialised College', county: 'Nairobi', offers: { diploma: ['arts', 'media'], certificate: ['arts', 'media'] } },
    { id: 'kas', name: 'Kenya Academy of Sports', type: 'Specialised College', county: 'Nairobi', offers: { diploma: ['sports'], certificate: ['sports'], artisan: ['sports'] } },
    { id: 'machakos-ttc', name: 'Machakos Teachers Training College', type: 'Teachers Training College', county: 'Machakos', offers: { diploma: ['education'], certificate: ['education'] } },
    { id: 'kericho-ttc', name: 'Kericho Teachers Training College', type: 'Teachers Training College', county: 'Kericho', offers: { diploma: ['education'], certificate: ['education'] } },
];

/* ------------------------------------------------------------------ */
/* Course → level & field                                              */
/* ------------------------------------------------------------------ */

// Order matters: the first matching field wins.
const FIELD_KEYWORDS: [StudyField, string[]][] = [
    ['aviation', ['aviation', 'air transport', 'airport']],
    ['health', ['nursing', 'medicine', 'clinical', 'pharma', 'health']],
    ['education', ['education', 'early childhood']],
    ['sports', ['sport', 'physical education']],
    ['law', ['law', 'legal', 'paralegal']],
    ['media', ['journalism', 'mass communication', 'media', 'film', 'public relations']],
    ['hospitality', ['hospitality', 'tourism', 'travel', 'food', 'hairdressing', 'beauty']],
    ['computing', ['computer', 'information technology', 'information communication', 'ict', 'software', 'data', 'programming', 'web', 'cyber', 'network', 'mobile application']],
    ['engineering', ['engineering', 'electrical', 'mechanical', 'civil', 'mechatronic', 'automotive', 'motor vehicle', 'building', 'construction', 'plumbing', 'masonry', 'welding', 'carpentry', 'architecture', 'quantity surveying']],
    ['agriculture', ['agri', 'horticulture', 'natural resource', 'environment', 'forestry']],
    ['arts', ['fine art', 'design', 'fashion', 'graphic', 'garment']],
    ['social', ['social work', 'community development', 'sociology', 'community']],
    ['business', ['business', 'commerce', 'accounting', 'account', 'finance', 'banking', 'procurement', 'logistics', 'marketing', 'human resource', 'entrepreneur', 'bookkeeping', 'economics', 'actuarial', 'quickbooks', 'project management', 'customer service']],
];

export function getStudyField(course: string): StudyField | null {
    const name = course.toLowerCase();
    return FIELD_KEYWORDS.find(([, words]) =>
        words.some((word) => name.includes(word)),
    )?.[0] ?? null;
}

export function getStudyLevel(course: string): StudyLevel {
    const name = course.trim().toLowerCase();

    if (/^(bachelor|bsc|ba |bcom|llb|mbchb)/.test(name)) return 'degree';
    if (name.includes('diploma')) return 'diploma';
    if (name.includes('artisan') || name.includes('basic skills')) return 'artisan';
    return 'certificate';
}

export const isKcseRetake = (course: string) =>
    /kcse retake|repeat kcse/i.test(course);

/* ------------------------------------------------------------------ */
/* Sample admission details                                            */
/* ------------------------------------------------------------------ */

export const LEVEL_DETAILS: Record<
    StudyLevel,
    { label: string; minimum: string; duration: string; placement: string }
> = {
    degree: {
        label: "Bachelor's degree",
        minimum: 'KCSE C+ (plus cluster subject grades)',
        duration: '4–6 years',
        placement: 'Apply through KUCCPS',
    },
    diploma: {
        label: 'Diploma',
        minimum: 'KCSE C- or a relevant certificate',
        duration: '2–3 years',
        placement: 'KUCCPS or direct to the institution',
    },
    certificate: {
        label: 'Certificate',
        minimum: 'KCSE D (plain) or an artisan certificate',
        duration: '1–2 years',
        placement: 'KUCCPS or direct to the institution',
    },
    artisan: {
        label: 'Artisan / basic skills',
        minimum: 'KCSE D- and below, or KJSEA / KCPE',
        duration: '6–12 months',
        placement: 'Apply directly to the institution',
    },
};

const TYPE_ORDER: InstitutionType[] = [
    'Public University',
    'Private University',
    'National Polytechnic',
    'Medical Training College',
    'Teachers Training College',
    'Specialised College',
    'TVET Institute',
];

export interface InstitutionMatch {
    level: StudyLevel;
    field: StudyField | null;
    institutions: Institution[];
}

export function getInstitutionsForCourse(course: string): InstitutionMatch {
    const level = getStudyLevel(course);
    const field = getStudyField(course);

    if (!field || isKcseRetake(course)) {
        return { level, field, institutions: [] };
    }

    const institutions = INSTITUTIONS
        .filter((institution) =>
            institution.offers[level]?.includes(field),
        )
        .sort(
            (a, b) =>
                TYPE_ORDER.indexOf(a.type) - TYPE_ORDER.indexOf(b.type) ||
                a.name.localeCompare(b.name),
        );

    return { level, field, institutions };
}
