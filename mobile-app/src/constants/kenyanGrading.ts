/**
 * Kenyan school grading systems used by the app.
 *
 * KCSE (8-4-4): every subject on the certificate carries a letter grade
 * (A to E). The mean grade comes from 7 subjects: English, Kiswahili,
 * Mathematics, the best 2 sciences, the best humanity and the best
 * remaining subject.
 *
 * CBC Junior School (KJSEA, end of Grade 9): each learning area is reported
 * as a performance level on an 8-point scale (EE1 ... BE2). Learners then
 * join one of the three Senior School pathways.
 *
 * The course model was trained on a single grade plus Math, English and
 * Science percentages, so this module also converts real results into those
 * model inputs. Learners never type marks.
 */

/* ------------------------------------------------------------------ */
/* KCSE                                                                */
/* ------------------------------------------------------------------ */

export const KCSE_GRADES = [
    'A', 'A-', 'B+', 'B', 'B-', 'C+',
    'C', 'C-', 'D+', 'D', 'D-', 'E',
] as const;

export type KcseGrade = (typeof KCSE_GRADES)[number];

const KCSE_POINTS: Record<KcseGrade, number> = {
    A: 12, 'A-': 11, 'B+': 10, B: 9, 'B-': 8, 'C+': 7,
    C: 6, 'C-': 5, 'D+': 4, D: 3, 'D-': 2, E: 1,
};

// Typical percentage for each grade, matching the model's training data.
const KCSE_GRADE_PERCENT: Record<KcseGrade, number> = {
    A: 88, 'A-': 77, 'B+': 72, B: 67, 'B-': 62, 'C+': 57,
    C: 52, 'C-': 47, 'D+': 42, D: 37, 'D-': 32, E: 22,
};

export type KcseGroup =
    | 'compulsory'
    | 'science'
    | 'humanity'
    | 'technical'
    | 'language-business';

export interface KcseSubject {
    id: string;
    name: string;
    group: KcseGroup;
}

export const KCSE_SUBJECTS: KcseSubject[] = [
    { id: 'english', name: 'English', group: 'compulsory' },
    { id: 'kiswahili', name: 'Kiswahili', group: 'compulsory' },
    { id: 'mathematics', name: 'Mathematics', group: 'compulsory' },

    { id: 'biology', name: 'Biology', group: 'science' },
    { id: 'chemistry', name: 'Chemistry', group: 'science' },
    { id: 'physics', name: 'Physics', group: 'science' },

    { id: 'history', name: 'History & Government', group: 'humanity' },
    { id: 'geography', name: 'Geography', group: 'humanity' },
    { id: 'cre', name: 'CRE', group: 'humanity' },
    { id: 'ire', name: 'IRE', group: 'humanity' },
    { id: 'hre', name: 'HRE', group: 'humanity' },

    { id: 'agriculture', name: 'Agriculture', group: 'technical' },
    { id: 'computer', name: 'Computer Studies', group: 'technical' },
    { id: 'home-science', name: 'Home Science', group: 'technical' },
    { id: 'art-design', name: 'Art & Design', group: 'technical' },
    { id: 'building', name: 'Building Construction', group: 'technical' },
    { id: 'electricity', name: 'Electricity', group: 'technical' },
    { id: 'power-mechanics', name: 'Power Mechanics', group: 'technical' },
    { id: 'woodwork', name: 'Woodwork', group: 'technical' },
    { id: 'metalwork', name: 'Metalwork', group: 'technical' },
    { id: 'drawing-design', name: 'Drawing & Design', group: 'technical' },
    { id: 'aviation', name: 'Aviation Technology', group: 'technical' },

    { id: 'business', name: 'Business Studies', group: 'language-business' },
    { id: 'french', name: 'French', group: 'language-business' },
    { id: 'german', name: 'German', group: 'language-business' },
    { id: 'arabic', name: 'Arabic', group: 'language-business' },
    { id: 'ksl', name: 'Kenyan Sign Language', group: 'language-business' },
    { id: 'music', name: 'Music', group: 'language-business' },
];

export const KCSE_GROUP_LABELS: Record<KcseGroup, string> = {
    compulsory: 'Compulsory subjects',
    science: 'Sciences (at least 2)',
    humanity: 'Humanities (at least 1)',
    technical: 'Technical & applied',
    'language-business': 'Languages & business',
};

export const kcseGradePoints = (grade: string): number =>
    KCSE_POINTS[grade as KcseGrade] ?? 0;

export const isKcseGrade = (value: unknown): value is KcseGrade =>
    typeof value === 'string' &&
    (KCSE_GRADES as readonly string[]).includes(value);

const subjectById = (id: string) =>
    KCSE_SUBJECTS.find((subject) => subject.id === id);

/** Keep only subjects that have a valid grade. */
export function cleanKcseGrades(
    raw: unknown,
): Record<string, KcseGrade> {
    const result: Record<string, KcseGrade> = {};

    if (!raw || typeof raw !== 'object') return result;

    for (const [id, grade] of Object.entries(raw)) {
        if (subjectById(id) && isKcseGrade(grade)) {
            result[id] = grade;
        }
    }

    return result;
}

export interface KcseSummary {
    valid: boolean;
    problems: string[];
    meanGrade: KcseGrade | null;
    totalPoints: number;
    countedSubjects: string[];
}

function meanGradeFromTotal(total: number): KcseGrade {
    if (total >= 81) return 'A';
    if (total >= 74) return 'A-';
    if (total >= 67) return 'B+';
    if (total >= 60) return 'B';
    if (total >= 53) return 'B-';
    if (total >= 46) return 'C+';
    if (total >= 39) return 'C';
    if (total >= 32) return 'C-';
    if (total >= 25) return 'D+';
    if (total >= 18) return 'D';
    if (total >= 11) return 'D-';
    return 'E';
}

/** KNEC-style mean grade from the best 7 subjects. */
export function summarizeKcse(raw: unknown): KcseSummary {
    const grades = cleanKcseGrades(raw);
    const problems: string[] = [];

    const ofGroup = (group: KcseGroup) =>
        Object.keys(grades)
            .filter((id) => subjectById(id)?.group === group)
            .sort((a, b) => KCSE_POINTS[grades[b]] - KCSE_POINTS[grades[a]]);

    const compulsory = ['english', 'kiswahili', 'mathematics'];
    const missingCompulsory = compulsory.filter((id) => !grades[id]);

    if (missingCompulsory.length) {
        problems.push(
            `Add grades for ${missingCompulsory
                .map((id) => subjectById(id)?.name)
                .join(', ')}.`,
        );
    }

    const sciences = ofGroup('science');
    const humanities = ofGroup('humanity');

    if (sciences.length < 2) {
        problems.push('Add at least 2 science subjects.');
    }

    if (humanities.length < 1) {
        problems.push('Add at least 1 humanity subject.');
    }

    if (Object.keys(grades).length < 7) {
        problems.push('KCSE needs at least 7 graded subjects.');
    }

    if (problems.length) {
        return {
            valid: false,
            problems,
            meanGrade: null,
            totalPoints: 0,
            countedSubjects: [],
        };
    }

    const counted = [
        ...compulsory,
        ...sciences.slice(0, 2),
        humanities[0],
    ];

    const best7th = Object.keys(grades)
        .filter((id) => !counted.includes(id))
        .sort((a, b) => KCSE_POINTS[grades[b]] - KCSE_POINTS[grades[a]])[0];

    counted.push(best7th);

    const totalPoints = counted.reduce(
        (sum, id) => sum + KCSE_POINTS[grades[id]],
        0,
    );

    return {
        valid: true,
        problems: [],
        meanGrade: meanGradeFromTotal(totalPoints),
        totalPoints,
        countedSubjects: counted,
    };
}

/* ------------------------------------------------------------------ */
/* CBC — Junior School (KJSEA)                                         */
/* ------------------------------------------------------------------ */

export interface CbcLevel {
    code: string;
    label: string;
    points: number;
    range: string;
    percent: number;
}

export const CBC_LEVELS: CbcLevel[] = [
    { code: 'EE1', label: 'Exceeding Expectations 1', points: 8, range: '90–100%', percent: 95 },
    { code: 'EE2', label: 'Exceeding Expectations 2', points: 7, range: '75–89%', percent: 82 },
    { code: 'ME1', label: 'Meeting Expectations 1', points: 6, range: '58–74%', percent: 66 },
    { code: 'ME2', label: 'Meeting Expectations 2', points: 5, range: '41–57%', percent: 49 },
    { code: 'AE1', label: 'Approaching Expectations 1', points: 4, range: '31–40%', percent: 35 },
    { code: 'AE2', label: 'Approaching Expectations 2', points: 3, range: '21–30%', percent: 25 },
    { code: 'BE1', label: 'Below Expectations 1', points: 2, range: '11–20%', percent: 15 },
    { code: 'BE2', label: 'Below Expectations 2', points: 1, range: '1–10%', percent: 5 },
];

export interface CbcLearningArea {
    id: string;
    name: string;
}

export const CBC_LEARNING_AREAS: CbcLearningArea[] = [
    { id: 'english', name: 'English' },
    { id: 'kiswahili', name: 'Kiswahili / KSL' },
    { id: 'mathematics', name: 'Mathematics' },
    { id: 'integrated-science', name: 'Integrated Science' },
    { id: 'social-studies', name: 'Social Studies' },
    { id: 'religious-education', name: 'Religious Education (CRE/IRE/HRE)' },
    { id: 'pre-technical', name: 'Pre-Technical Studies' },
    { id: 'agriculture-nutrition', name: 'Agriculture & Nutrition' },
    { id: 'creative-arts', name: 'Creative Arts & Sports' },
];

export const SENIOR_SCHOOL_PATHWAYS = [
    {
        id: 'STEM',
        label: 'STEM',
        description: 'Pure sciences, applied sciences, technical & engineering',
    },
    {
        id: 'Social Sciences',
        label: 'Social Sciences',
        description: 'Humanities, languages, business studies',
    },
    {
        id: 'Arts & Sports Science',
        label: 'Arts & Sports Science',
        description: 'Performing & visual arts, sports science',
    },
] as const;

const levelByCode = (code: unknown) =>
    CBC_LEVELS.find((level) => level.code === code);

export function cleanCbcLevels(raw: unknown): Record<string, string> {
    const result: Record<string, string> = {};

    if (!raw || typeof raw !== 'object') return result;

    for (const [id, code] of Object.entries(raw)) {
        if (
            CBC_LEARNING_AREAS.some((area) => area.id === id) &&
            levelByCode(code)
        ) {
            result[id] = String(code);
        }
    }

    return result;
}

export interface CbcSummary {
    valid: boolean;
    missing: string[];
    averagePoints: number;
    overallLevel: CbcLevel | null;
}

export function summarizeCbc(raw: unknown): CbcSummary {
    const levels = cleanCbcLevels(raw);
    const missing = CBC_LEARNING_AREAS
        .filter((area) => !levels[area.id])
        .map((area) => area.name);

    const values = Object.values(levels)
        .map((code) => levelByCode(code)?.points ?? 0)
        .filter(Boolean);

    const averagePoints = values.length
        ? values.reduce((a, b) => a + b, 0) / values.length
        : 0;

    const rounded = Math.round(averagePoints);

    return {
        valid: missing.length === 0,
        missing,
        averagePoints: Math.round(averagePoints * 10) / 10,
        overallLevel:
            CBC_LEVELS.find((level) => level.points === rounded) ?? null,
    };
}

/* ------------------------------------------------------------------ */
/* Conversion into the trained model's inputs                          */
/* ------------------------------------------------------------------ */

export interface ModelAcademicInputs {
    KCSE_Grade: KcseGrade;
    Math: number;
    English: number;
    Science: number;
}

function gradeFromPercent(percent: number): KcseGrade {
    if (percent >= 84) return 'A';
    if (percent >= 75) return 'A-';
    if (percent >= 70) return 'B+';
    if (percent >= 65) return 'B';
    if (percent >= 60) return 'B-';
    if (percent >= 55) return 'C+';
    if (percent >= 50) return 'C';
    if (percent >= 45) return 'C-';
    if (percent >= 40) return 'D+';
    if (percent >= 35) return 'D';
    if (percent >= 28) return 'D-';
    return 'E';
}

/**
 * The mean grade to use: the one the learner entered from their
 * certificate if they chose one, otherwise the calculated one.
 */
export function effectiveMeanGrade(
    raw: unknown,
    certificateMeanGrade?: unknown,
): KcseGrade | null {
    if (isKcseGrade(certificateMeanGrade)) return certificateMeanGrade;
    return summarizeKcse(raw).meanGrade;
}

export function kcseToModelInputs(
    raw: unknown,
    certificateMeanGrade?: unknown,
): ModelAcademicInputs | null {
    const grades = cleanKcseGrades(raw);
    const summary = summarizeKcse(grades);
    const meanGrade = effectiveMeanGrade(grades, certificateMeanGrade);

    if (!summary.valid || !meanGrade) return null;

    const sciencePercents = Object.keys(grades)
        .filter((id) => subjectById(id)?.group === 'science')
        .map((id) => KCSE_GRADE_PERCENT[grades[id]]);

    return {
        KCSE_Grade: meanGrade,
        Math: KCSE_GRADE_PERCENT[grades.mathematics],
        English: KCSE_GRADE_PERCENT[grades.english],
        Science: Math.round(
            sciencePercents.reduce((a, b) => a + b, 0) /
                sciencePercents.length,
        ),
    };
}

export function cbcToModelInputs(
    raw: unknown,
): ModelAcademicInputs | null {
    const levels = cleanCbcLevels(raw);

    if (!summarizeCbc(levels).valid) return null;

    const percentOf = (id: string) => levelByCode(levels[id])?.percent ?? 0;

    const allPercents = CBC_LEARNING_AREAS.map((area) => percentOf(area.id));
    const average =
        allPercents.reduce((a, b) => a + b, 0) / allPercents.length;

    return {
        KCSE_Grade: gradeFromPercent(average),
        Math: percentOf('mathematics'),
        English: percentOf('english'),
        Science: percentOf('integrated-science'),
    };
}

export const kcseSubjectName = (id: string) => subjectById(id)?.name ?? id;

export const cbcAreaName = (id: string) =>
    CBC_LEARNING_AREAS.find((area) => area.id === id)?.name ?? id;
