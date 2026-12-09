
export type CourseQualification =
    | 'certificate'
    | 'craft-certificate'
    | 'artisan-certificate'
    | 'diploma'
    | 'higher-diploma'
    | 'degree'
    | 'short-course'
    | 'retake-artisan';

export interface CourseEntry {
    name: string;
    aliases?: string[];
}

export const courseCatalog: Record<CourseQualification, CourseEntry[]> = {
    degree: [
        { name: 'BA Community Development' },
        { name: 'BA Film and Media Studies' },
        { name: 'BA Fine Art' },
        { name: 'BA Journalism and Mass Communication' },
        { name: 'BA Public Relations' },
        { name: 'BA Sociology' },
        { name: 'BSc Actuarial Science' },
        { name: 'BSc Agribusiness Management' },
        { name: 'BSc Agriculture' },
        { name: 'BSc Architecture' },
        { name: 'BSc Aviation Management' },
        { name: 'BSc Clinical Medicine' },
        { name: 'BSc Computer Science', aliases: ['Computer Science', 'CS', 'Comp Science'] },
        { name: 'BSc Data Science' },
        { name: 'BSc Environmental Science' },
        { name: 'BSc Horticulture' },
        { name: 'BSc Hospitality and Tourism Management' },
        { name: 'BSc Information Technology', aliases: ['Information Technology', 'IT', 'BSc IT'] },
        { name: 'BSc Software Engineering' },
        { name: 'BSc Nursing' },
        { name: 'BSc Pharmacy' },
        { name: 'BSc Natural Resource Management' },
        { name: 'BSc Sports Science' },
        { name: 'BSc Travel and Tourism Management' },
        { name: 'Bachelor of Air Transport Operations' },
        { name: 'Bachelor of Banking and Finance' },
        { name: 'Bachelor of Business Administration', aliases: ['BBA'] },
        { name: 'Bachelor of Business Information Technology', aliases: ['BBIT', 'Business Information Technology'] },
        { name: 'Bachelor of Commerce', aliases: ['BCom', 'Bachelor of Commerce General'] },
        { name: 'Bachelor of Commerce (Finance)', aliases: ['BCom Finance', 'Finance'] },
        { name: 'Bachelor of Commerce (Accounting)', aliases: ['BCom Accounting'] },
        { name: 'Bachelor of Commerce (Marketing)', aliases: ['BCom Marketing'] },
        { name: 'Bachelor of Commerce (Human Resource Management)', aliases: ['BCom HRM', 'Human Resource Management'] },
        { name: 'Bachelor of Procurement and Logistics', aliases: ['Procurement and Supply Chain Management'] },
        { name: 'Bachelor of Economics' },
        { name: 'Bachelor of Entrepreneurship' },
        { name: 'Bachelor of Design' },
        { name: 'Bachelor of Civil Engineering' },
        { name: 'Bachelor of Electrical Engineering' },
        { name: 'Bachelor of Mechanical Engineering' },
        { name: 'Bachelor of Mechatronic Engineering' },
        { name: 'Bachelor of Chemical Engineering' },
        { name: 'Bachelor of Education (Arts)' },
        { name: 'Bachelor of Education (Science)' },
        { name: 'Bachelor of Early Childhood Education' },
        { name: 'Bachelor of Laws (LLB)', aliases: ['Law', 'Bachelor of Laws'] },
        { name: 'Bachelor of Medicine and Surgery (MBChB)', aliases: ['Medicine', 'MBChB'] },
        { name: 'Bachelor of Social Work' },
        { name: 'Bachelor of Physical Education' },
    ],

    'higher-diploma': [
        { name: 'Higher Diploma in Accounting' },
        { name: 'Higher Diploma in Business Management' },
        { name: 'Higher Diploma in Human Resource Management' },
        { name: 'Higher Diploma in Marketing' },
        { name: 'Higher Diploma in Procurement and Supply Chain Management' },
        { name: 'Higher Diploma in Information Technology', aliases: ['Higher Diploma in IT'] },
        { name: 'Higher Diploma in Computer Science' },
        { name: 'Higher Diploma in Software Engineering' },
        { name: 'Higher Diploma in Electrical Engineering' },
        { name: 'Higher Diploma in Mechanical Engineering' },
        { name: 'Higher Diploma in Civil Engineering' },
        { name: 'Higher Diploma in Hospitality Management' },
        { name: 'Higher Diploma in Tourism Management' },
        { name: 'Higher Diploma in Journalism' },
        { name: 'Higher Diploma in Social Work' },
        { name: 'Higher Diploma in Community Development' },
    ],

    diploma: [
        { name: 'Diploma in Accounting' },
        { name: 'Diploma in Agriculture' },
        { name: 'Diploma in Agribusiness Management' },
        { name: 'Diploma in Business Management' },
        { name: 'Diploma in Business Administration' },
        { name: 'Diploma in Banking and Finance' },
        { name: 'Diploma in Human Resource Management' },
        { name: 'Diploma in Marketing' },
        { name: 'Diploma in Procurement and Supply Chain Management' },
        { name: 'Diploma in Entrepreneurship' },
        { name: 'Diploma in Information Communication Technology', aliases: ['Diploma in ICT', 'Diploma in IT'] },
        { name: 'Diploma in Computer Science' },
        { name: 'Diploma in Software Engineering' },
        { name: 'Diploma in Data Science' },
        { name: 'Diploma in Electrical Engineering' },
        { name: 'Diploma in Mechanical Engineering' },
        { name: 'Diploma in Civil Engineering' },
        { name: 'Diploma in Automotive Engineering' },
        { name: 'Diploma in Building and Construction' },
        { name: 'Diploma in Architecture' },
        { name: 'Diploma in Quantity Surveying' },
        { name: 'Diploma in Environmental Studies' },
        { name: 'Diploma in Hospitality and Tourism Management' },
        { name: 'Diploma in Food and Beverage Management' },
        { name: 'Diploma in Aviation Ground Operations' },
        { name: 'Diploma in Early Childhood Development Education' },
        { name: 'Diploma in Education' },
        { name: 'Diploma in Nursing' },
        { name: 'Diploma in Clinical Medicine' },
        { name: 'Diploma in Community Health' },
        { name: 'Diploma in Pharmaceutical Technology' },
        { name: 'Diploma in Social Work and Community Development' },
        { name: 'Diploma in Legal Studies' },
        { name: 'Diploma in Mass Communication' },
        { name: 'Diploma in Journalism' },
        { name: 'Diploma in Public Relations' },
        { name: 'Diploma in Fine Art and Design' },
        { name: 'Diploma in Fashion Design' },
        { name: 'Diploma in Graphic Design' },
        { name: 'Diploma in Sports Science' },
    ],

    certificate: [
        { name: 'Certificate in Accounting' },
        { name: 'Certificate in Agriculture' },
        { name: 'Certificate in Aviation Ground Operations' },
        { name: 'Certificate in Business Management' },
        { name: 'Certificate in Business Administration' },
        { name: 'Certificate in Banking and Finance' },
        { name: 'Certificate in Human Resource Management' },
        { name: 'Certificate in Marketing' },
        { name: 'Certificate in Procurement and Supply Chain Management' },
        { name: 'Certificate in Entrepreneurship' },
        { name: 'Certificate in Information Communication Technology', aliases: ['Certificate in ICT', 'Certificate in IT'] },
        { name: 'Certificate in Computer Applications' },
        { name: 'Certificate in Computer Programming' },
        { name: 'Certificate in Electrical Engineering' },
        { name: 'Certificate in Mechanical Engineering' },
        { name: 'Certificate in Automotive Engineering' },
        { name: 'Certificate in Building and Construction' },
        { name: 'Certificate in Environmental Studies' },
        { name: 'Certificate in Hospitality and Tourism Management' },
        { name: 'Certificate in Food and Beverage Service' },
        { name: 'Certificate in Early Childhood Development Education' },
        { name: 'Certificate in Community Health' },
        { name: 'Certificate in Nursing Assistant Studies' },
        { name: 'Certificate in Social Work and Community Development' },
        { name: 'Certificate in Legal Studies' },
        { name: 'Certificate in Mass Communication' },
        { name: 'Certificate in Journalism' },
        { name: 'Certificate in Fine Art and Design' },
        { name: 'Certificate in Fashion Design' },
        { name: 'Certificate in Graphic Design' },
        { name: 'Certificate in Sports Science' },
    ],

    'craft-certificate': [
        { name: 'Craft Certificate in Accounting' },
        { name: 'Craft Certificate in Business Management' },
        { name: 'Craft Certificate in Information Communication Technology', aliases: ['ICT Craft Certificate'] },
        { name: 'Craft Certificate in Electrical Installation' },
        { name: 'Craft Certificate in Mechanical Engineering' },
        { name: 'Craft Certificate in Automotive Engineering' },
        { name: 'Craft Certificate in Plumbing' },
        { name: 'Craft Certificate in Masonry' },
        { name: 'Craft Certificate in Carpentry and Joinery' },
        { name: 'Craft Certificate in Welding and Fabrication' },
        { name: 'Craft Certificate in Agriculture' },
        { name: 'Craft Certificate in Food and Beverage' },
        { name: 'Craft Certificate in Hospitality' },
        { name: 'Craft Certificate in Hairdressing and Beauty Therapy' },
        { name: 'Craft Certificate in Fashion Design' },
        { name: 'Craft Certificate in Social Work' },
    ],

    'artisan-certificate': [
        { name: 'Artisan Certificate in Electrical Installation' },
        { name: 'Artisan Certificate in Plumbing' },
        { name: 'Artisan Certificate in Masonry' },
        { name: 'Artisan Certificate in Carpentry and Joinery' },
        { name: 'Artisan Certificate in Welding and Fabrication' },
        { name: 'Artisan Certificate in Motor Vehicle Mechanics' },
        { name: 'Artisan Certificate in Hairdressing' },
        { name: 'Artisan Certificate in Food and Beverage Service' },
        { name: 'Artisan Certificate in Garment Making' },
        { name: 'Artisan Certificate in Agriculture' },
        { name: 'Artisan Certificate in Computer Applications' },
    ],

    'short-course': [
        { name: 'Computer Packages', aliases: ['Computer Applications'] },
        { name: 'Digital Marketing' },
        { name: 'Data Analysis' },
        { name: 'Web Development' },
        { name: 'Mobile Application Development' },
        { name: 'Graphic Design' },
        { name: 'Cybersecurity Fundamentals' },
        { name: 'Networking Fundamentals' },
        { name: 'Programming Fundamentals' },
        { name: 'Bookkeeping' },
        { name: 'QuickBooks Accounting' },
        { name: 'Project Management' },
        { name: 'Entrepreneurship Skills' },
        { name: 'Customer Service' },
        { name: 'First Aid' },
        { name: 'Food Safety and Hygiene' },
        { name: 'Driving and Motor Vehicle Operation' },
        { name: 'Electrical Installation Skills' },
        { name: 'Plumbing Skills' },
        { name: 'Welding Skills' },
    ],

    'retake-artisan': [
        { name: 'KCSE Retake Recommended', aliases: ['KCSE Retake', 'Repeat KCSE'] },
        { name: 'Artisan/Basic Skills Training in Airport Ground Handling' },
        { name: 'Artisan/Basic Skills Training in Bookkeeping' },
        { name: 'Artisan/Basic Skills Training in Community Development' },
        { name: 'Artisan/Basic Skills Training in Community Health Assistance' },
        { name: 'Artisan/Basic Skills Training in Computer Packages' },
        { name: 'Artisan/Basic Skills Training in Electrical Installation' },
        { name: 'Artisan/Basic Skills Training in Environmental Care' },
        { name: 'Artisan/Basic Skills Training in Food and Beverage Service' },
        { name: 'Artisan/Basic Skills Training in General Agriculture' },
        { name: 'Artisan/Basic Skills Training in Paralegal Studies' },
        { name: 'Artisan/Basic Skills Training in Sports Coaching' },
    ],
};

const normalize = (value: string): string =>
    value
        .toLowerCase()
        .replace(/&/g, ' and ')
        .replace(/[^a-z0-9]+/g, ' ')
        .trim()
        .replace(/\s+/g, ' ');

const levenshtein = (a: string, b: string): number => {
    const matrix = Array.from(
        { length: b.length + 1 },
        (_, i) => [i],
    );

    for (let j = 0; j <= a.length; j++) {
        matrix[0][j] = j;
    }

    for (let i = 1; i <= b.length; i++) {
        for (let j = 1; j <= a.length; j++) {
            matrix[i][j] = Math.min(
                matrix[i - 1][j] + 1,
                matrix[i][j - 1] + 1,
                matrix[i - 1][j - 1] + (b[i - 1] === a[j - 1] ? 0 : 1),
            );
        }
    }

    return matrix[b.length][a.length];
};

export const getCoursesForQualification = (
    qualification: string,
): string[] => {
    if (!Object.prototype.hasOwnProperty.call(courseCatalog, qualification)) {
        return [];
    }

    return courseCatalog[qualification as CourseQualification].map(
        (entry) => entry.name,
    );
};

export const findCourseMatches = (
    qualification: string,
    search: string,
): string[] => {
    const entries = courseCatalog[qualification as CourseQualification] ?? [];
    const query = normalize(search);

    if (!query) {
        return entries.map((entry) => entry.name);
    }

    const queryWords = query.split(' ');

    const scored = entries.map((entry) => {
        const searchable = [entry.name, ...(entry.aliases ?? [])]
            .map(normalize);

        let score = 0;

        for (const term of searchable) {
            if (term === query) score = Math.max(score, 100);
            else if (term.startsWith(query)) score = Math.max(score, 90);
            else if (term.includes(query)) score = Math.max(score, 80);

            const words = term.split(' ');

            if (queryWords.every((word) =>
                words.some((candidate) => candidate.startsWith(word)),
            )) {
                score = Math.max(score, 75);
            }

            if (query.length >= 4) {
                const distance = levenshtein(query, term);
                const allowedErrors = query.length >= 10 ? 2 : 1;

                if (distance <= allowedErrors) {
                    score = Math.max(score, 60 - distance);
                }
            }
        }

        return { name: entry.name, score };
    });

    return scored
        .filter((entry) => entry.score > 0)
        .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
        .map((entry) => entry.name);
};
