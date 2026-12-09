// Real photos bundled with the app (Unsplash License, see assets/images/photos/CREDITS.md).

export const PHOTOS = {
    'graduate-hero': require('../../assets/images/photos/graduate-hero.jpg'),
    'graduate-celebrate': require('../../assets/images/photos/graduate-celebrate.jpg'),
    'graduates-group': require('../../assets/images/photos/graduates-group.jpg'),
    'cbc-classroom': require('../../assets/images/photos/cbc-classroom.jpg'),
    'kcse-student': require('../../assets/images/photos/kcse-student.jpg'),
    'school-girl': require('../../assets/images/photos/school-girl.jpg'),
    'university-student': require('../../assets/images/photos/university-student.jpg'),
    'students-group': require('../../assets/images/photos/students-group.jpg'),
    'laptop-study': require('../../assets/images/photos/laptop-study.jpg'),
    campus: require('../../assets/images/photos/campus.jpg'),
    technology: require('../../assets/images/photos/technology.jpg'),
    business: require('../../assets/images/photos/business.jpg'),
    engineering: require('../../assets/images/photos/engineering.jpg'),
    healthcare: require('../../assets/images/photos/healthcare.jpg'),
    agriculture: require('../../assets/images/photos/agriculture.jpg'),
    education: require('../../assets/images/photos/education.jpg'),
    professional: require('../../assets/images/photos/professional.jpg'),
} as const;

export type PhotoName = keyof typeof PHOTOS;

/** Pick a photo that fits a course or career name. */
export function photoForField(text: string | null | undefined): PhotoName {
    const t = String(text ?? '').toLowerCase();
    if (/nurs|medic|clinic|health|pharm|dental|surg|lab|nutrition|physio/.test(t)) return 'healthcare';
    if (/engineer|electric|mechanic|civil|construct|architect|plumb|weld|automotive/.test(t)) return 'engineering';
    if (/comput|software|informat|\bit\b|data|tech|cyber|network/.test(t)) return 'technology';
    if (/agri|farm|food science|animal|horticult|environment|forest/.test(t)) return 'agriculture';
    if (/educat|teach|ecde|p1|ttc/.test(t)) return 'education';
    if (/business|commerce|account|financ|econom|market|procure|hospitality|hotel|tourism|law|human resource|management/.test(t)) return 'business';
    return 'campus';
}
