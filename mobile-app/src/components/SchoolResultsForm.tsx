import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import {
    CBC_LEARNING_AREAS,
    CBC_LEVELS,
    cleanCbcLevels,
    cleanKcseGrades,
    effectiveMeanGrade,
    isKcseGrade,
    KCSE_GRADES,
    KCSE_GROUP_LABELS,
    KCSE_SUBJECTS,
    SENIOR_SCHOOL_PATHWAYS,
    summarizeCbc,
    summarizeKcse,
    type KcseGroup,
} from '../constants/kenyanGrading';
import { palette, radius, type } from '../constants/designSystem';
import type { AcademicData } from '../context/OnboardingContext';

type Props = {
    academic: AcademicData;
    setAcademic: React.Dispatch<React.SetStateAction<AcademicData>>;
};

/* ================================================================== */
/* KCSE — grades per subject, exactly as on the certificate            */
/* ================================================================== */

const COMPULSORY = ['english', 'kiswahili', 'mathematics'];
const OPTIONAL_GROUPS: KcseGroup[] = [
    'science',
    'humanity',
    'technical',
    'language-business',
];

export function KcseResultsForm({ academic, setAcademic }: Props) {
    const grades = cleanKcseGrades(academic.kcseSubjectGrades);
    const summary = summarizeKcse(grades);
    const certificateMean = isKcseGrade(academic.kcseMeanGrade)
        ? academic.kcseMeanGrade
        : null;
    const meanGrade = effectiveMeanGrade(grades, certificateMean);

    // Subjects the learner sat (graded or just added).
    const [taken, setTaken] = useState<string[]>(() =>
        Array.from(new Set([...COMPULSORY, ...Object.keys(grades)])),
    );

    const setGrade = (id: string, grade: string) =>
        setAcademic((previous) => ({
            ...previous,
            kcseSubjectGrades: {
                ...cleanKcseGrades(previous.kcseSubjectGrades),
                [id]: grade,
            },
        }));

    const toggleSubject = (id: string) => {
        if (COMPULSORY.includes(id)) return;

        if (taken.includes(id)) {
            setTaken((list) => list.filter((item) => item !== id));
            setAcademic((previous) => {
                const next = { ...cleanKcseGrades(previous.kcseSubjectGrades) };
                delete next[id];
                return { ...previous, kcseSubjectGrades: next };
            });
        } else {
            setTaken((list) => [...list, id]);
        }
    };

    const takenSubjects = KCSE_SUBJECTS.filter((subject) =>
        taken.includes(subject.id),
    );

    return (
        <View>
            <SummaryBanner
                title={meanGrade ? `Mean grade ${meanGrade}` : 'Mean grade'}
                detail={
                    summary.valid
                        ? certificateMean && certificateMean !== summary.meanGrade
                            ? `From your certificate · your subjects calculate to ${summary.meanGrade}`
                            : `${summary.totalPoints} points from your best 7 subjects`
                        : summary.problems[0]
                }
                complete={summary.valid && Boolean(meanGrade)}
            />

            <GradeRow
                title="Mean grade on your certificate"
                value={certificateMean ?? undefined}
                placeholder={
                    summary.meanGrade
                        ? `Calculated: ${summary.meanGrade}`
                        : 'Optional'
                }
                options={KCSE_GRADES.map((grade) => ({ value: grade, label: grade }))}
                onChange={(grade) =>
                    setAcademic((previous) => ({
                        ...previous,
                        kcseMeanGrade:
                            previous.kcseMeanGrade === grade ? '' : grade,
                    }))
                }
                style={styles.meanRow}
            />
            <Text style={styles.hint}>
                We calculate it from your subjects. Tap a grade only if your
                certificate shows a different mean grade (tap again to clear).
            </Text>

            <Text style={styles.label}>Subjects you sat</Text>
            <Text style={styles.hint}>
                English, Kiswahili and Mathematics are compulsory. Tap to add
                the other subjects on your certificate.
            </Text>

            {OPTIONAL_GROUPS.map((group) => (
                <View key={group} style={styles.groupBlock}>
                    <Text style={styles.groupLabel}>{KCSE_GROUP_LABELS[group]}</Text>
                    <View style={styles.chipWrap}>
                        {KCSE_SUBJECTS.filter((subject) => subject.group === group).map(
                            (subject) => {
                                const selected = taken.includes(subject.id);
                                return (
                                    <Pressable
                                        key={subject.id}
                                        onPress={() => toggleSubject(subject.id)}
                                        style={[styles.chip, selected && styles.chipSelected]}
                                    >
                                        <Ionicons
                                            name={selected ? 'checkmark' : 'add'}
                                            size={13}
                                            color={selected ? '#FFFFFF' : palette.muted}
                                        />
                                        <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                                            {subject.name}
                                        </Text>
                                    </Pressable>
                                );
                            },
                        )}
                    </View>
                </View>
            ))}

            <Text style={styles.label}>Grade for each subject</Text>
            <Text style={styles.hint}>
                Pick the letter grade printed on your KCSE certificate.
            </Text>

            {takenSubjects.map((subject) => (
                <GradeRow
                    key={subject.id}
                    title={subject.name}
                    value={grades[subject.id]}
                    options={KCSE_GRADES.map((grade) => ({ value: grade, label: grade }))}
                    onChange={(grade) => setGrade(subject.id, grade)}
                />
            ))}
        </View>
    );
}

/* ================================================================== */
/* CBC — KJSEA performance levels per learning area                   */
/* ================================================================== */

export function CbcResultsForm({ academic, setAcademic }: Props) {
    const levels = cleanCbcLevels(academic.cbcLevels);
    const summary = summarizeCbc(levels);
    const [showGuide, setShowGuide] = useState(false);

    const levelOptions = useMemo(
        () => CBC_LEVELS.map((level) => ({ value: level.code, label: level.code })),
        [],
    );

    const setLevel = (id: string, code: string) =>
        setAcademic((previous) => ({
            ...previous,
            cbcLevels: { ...cleanCbcLevels(previous.cbcLevels), [id]: code },
        }));

    return (
        <View>
            <SummaryBanner
                title={
                    summary.overallLevel
                        ? `Overall ${summary.overallLevel.code}`
                        : 'Overall performance'
                }
                detail={
                    summary.valid
                        ? `${summary.overallLevel?.label ?? ''} · average ${summary.averagePoints} of 8 points`
                        : `${summary.missing.length} learning area${summary.missing.length === 1 ? '' : 's'} still need a level`
                }
                complete={summary.valid}
            />

            <Pressable
                style={styles.guideToggle}
                onPress={() => setShowGuide((value) => !value)}
            >
                <Ionicons name="help-circle-outline" size={16} color={palette.primary} />
                <Text style={styles.guideToggleText}>
                    {showGuide ? 'Hide' : 'What do'} EE, ME, AE and BE mean?
                </Text>
            </Pressable>

            {showGuide && (
                <View style={styles.guide}>
                    {CBC_LEVELS.map((level) => (
                        <View key={level.code} style={styles.guideRow}>
                            <Text style={styles.guideCode}>{level.code}</Text>
                            <Text style={styles.guideLabel}>{level.label}</Text>
                            <Text style={styles.guideRange}>{level.range}</Text>
                        </View>
                    ))}
                </View>
            )}

            <Text style={styles.label}>Grade 9 KJSEA results</Text>
            <Text style={styles.hint}>
                Choose the performance level shown on your KJSEA result slip
                for each learning area.
            </Text>

            {CBC_LEARNING_AREAS.map((area) => (
                <GradeRow
                    key={area.id}
                    title={area.name}
                    value={levels[area.id]}
                    options={levelOptions}
                    onChange={(code) => setLevel(area.id, code)}
                />
            ))}

            <Text style={styles.label}>Senior School pathway</Text>
            <View style={styles.pathways}>
                {SENIOR_SCHOOL_PATHWAYS.map((pathway) => {
                    const selected = academic.seniorPathway === pathway.id;
                    return (
                        <Pressable
                            key={pathway.id}
                            onPress={() =>
                                setAcademic((previous) => ({
                                    ...previous,
                                    seniorPathway: pathway.id,
                                }))
                            }
                            style={[styles.pathway, selected && styles.pathwaySelected]}
                        >
                            <View style={[styles.radio, selected && styles.radioSelected]}>
                                {selected && <View style={styles.radioDot} />}
                            </View>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.pathwayTitle}>{pathway.label}</Text>
                                <Text style={styles.pathwayText}>{pathway.description}</Text>
                            </View>
                        </Pressable>
                    );
                })}
            </View>
        </View>
    );
}

/* ================================================================== */
/* Shared pieces                                                      */
/* ================================================================== */

export function RatingPicker({
    value,
    onChange,
    min,
    max,
}: {
    value: unknown;
    onChange: (value: string) => void;
    min: number;
    max: number;
}) {
    const current = String(value ?? '');
    const options = Array.from({ length: max - min + 1 }, (_, i) => String(min + i));

    return (
        <View style={styles.ratingRow}>
            {options.map((option) => {
                const selected = current === option;
                return (
                    <Pressable
                        key={option}
                        onPress={() => onChange(option)}
                        style={[styles.rating, selected && styles.ratingSelected]}
                    >
                        <Text style={[styles.ratingText, selected && styles.chipTextSelected]}>
                            {option}
                        </Text>
                    </Pressable>
                );
            })}
        </View>
    );
}

function GradeRow({
    title,
    value,
    options,
    onChange,
    placeholder = 'Not set',
    style,
}: {
    title: string;
    value?: string;
    options: { value: string; label: string }[];
    onChange: (value: string) => void;
    placeholder?: string;
    style?: object;
}) {
    return (
        <View style={[styles.gradeRow, style]}>
            <View style={styles.gradeHeader}>
                <Text style={styles.gradeTitle}>{title}</Text>
                {value ? (
                    <View style={styles.gradeValue}>
                        <Text style={styles.gradeValueText}>{value}</Text>
                    </View>
                ) : (
                    <Text style={styles.gradeMissing}>{placeholder}</Text>
                )}
            </View>
            {/* Every grade is visible (wraps onto a second row), A down to E. */}
            <View style={styles.gradeOptions}>
                {options.map((option) => {
                    const selected = option.value === value;
                    return (
                        <Pressable
                            key={option.value}
                            onPress={() => onChange(option.value)}
                            style={[styles.gradeChip, selected && styles.gradeChipSelected]}
                        >
                            <Text style={[styles.gradeChipText, selected && styles.chipTextSelected]}>
                                {option.label}
                            </Text>
                        </Pressable>
                    );
                })}
            </View>
        </View>
    );
}

function SummaryBanner({
    title,
    detail,
    complete,
}: {
    title: string;
    detail: string;
    complete: boolean;
}) {
    return (
        <View style={[styles.banner, complete && styles.bannerComplete]}>
            <View style={[styles.bannerIcon, complete && styles.bannerIconComplete]}>
                <Ionicons
                    name={complete ? 'ribbon' : 'ribbon-outline'}
                    size={18}
                    color={complete ? '#FFFFFF' : palette.primary}
                />
            </View>
            <View style={{ flex: 1 }}>
                <Text style={styles.bannerTitle}>{title}</Text>
                <Text style={styles.bannerDetail}>{detail}</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    label: {
        color: palette.ink,
        fontSize: 13,
        marginTop: 18,
        fontFamily: type.semibold,
    },
    hint: {
        color: palette.muted,
        fontSize: 11,
        lineHeight: 16,
        marginTop: 2,
        marginBottom: 8,
        fontFamily: type.regular,
    },

    banner: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 11,
        backgroundColor: palette.primarySoft,
        borderRadius: radius.md,
        padding: 12,
    },
    bannerComplete: { backgroundColor: palette.accentSoft },
    bannerIcon: {
        width: 36,
        height: 36,
        borderRadius: 12,
        backgroundColor: '#FFFFFF',
        alignItems: 'center',
        justifyContent: 'center',
    },
    bannerIconComplete: { backgroundColor: palette.accent },
    bannerTitle: { color: palette.ink, fontSize: 14, fontFamily: type.semibold },
    bannerDetail: {
        color: palette.body,
        fontSize: 11,
        lineHeight: 16,
        marginTop: 1,
        fontFamily: type.regular,
    },

    groupBlock: { marginTop: 8 },
    groupLabel: {
        color: palette.body,
        fontSize: 11,
        marginBottom: 6,
        fontFamily: type.medium,
    },
    chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
    chip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 11,
        paddingVertical: 8,
        borderRadius: radius.pill,
        backgroundColor: palette.surfaceAlt,
        borderWidth: 1,
        borderColor: palette.border,
    },
    chipSelected: { backgroundColor: palette.primary, borderColor: palette.primary },
    chipText: { color: palette.body, fontSize: 12, fontFamily: type.medium },
    chipTextSelected: { color: '#FFFFFF' },

    gradeRow: {
        backgroundColor: palette.surfaceAlt,
        borderRadius: radius.md,
        paddingVertical: 10,
        marginBottom: 8,
    },
    gradeHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 12,
        marginBottom: 8,
    },
    gradeTitle: {
        flex: 1,
        color: palette.ink,
        fontSize: 13,
        fontFamily: type.medium,
    },
    gradeValue: {
        backgroundColor: palette.primary,
        borderRadius: 8,
        paddingHorizontal: 8,
        paddingVertical: 1,
    },
    gradeValueText: { color: '#FFFFFF', fontSize: 12, fontFamily: type.semibold },
    gradeMissing: { color: palette.muted, fontSize: 11, fontFamily: type.regular },
    gradeOptions: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
        paddingHorizontal: 12,
    },
    meanRow: {
        marginTop: 12,
        marginBottom: 4,
        borderWidth: 1,
        borderColor: palette.border,
    },
    gradeChip: {
        width: '15%',
        height: 36,
        paddingHorizontal: 8,
        borderRadius: 10,
        backgroundColor: palette.surface,
        borderWidth: 1,
        borderColor: palette.border,
        alignItems: 'center',
        justifyContent: 'center',
    },
    gradeChipSelected: { backgroundColor: palette.primary, borderColor: palette.primary },
    gradeChipText: { color: palette.body, fontSize: 13, fontFamily: type.semibold },

    guideToggle: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        marginTop: 10,
    },
    guideToggleText: { color: palette.primary, fontSize: 12, fontFamily: type.medium },
    guide: {
        marginTop: 8,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: palette.border,
        overflow: 'hidden',
    },
    guideRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: palette.border,
    },
    guideCode: { width: 42, color: palette.primary, fontSize: 12, fontFamily: type.semibold },
    guideLabel: { flex: 1, color: palette.body, fontSize: 11, fontFamily: type.regular },
    guideRange: { color: palette.muted, fontSize: 11, fontFamily: type.medium },

    pathways: { gap: 8, marginTop: 8 },
    pathway: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 11,
        padding: 12,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: palette.border,
        backgroundColor: palette.surfaceAlt,
    },
    pathwaySelected: { borderColor: palette.primary, backgroundColor: palette.primarySoft },
    radio: {
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: palette.border,
        alignItems: 'center',
        justifyContent: 'center',
    },
    radioSelected: { borderColor: palette.primary },
    radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: palette.primary },
    pathwayTitle: { color: palette.ink, fontSize: 13, fontFamily: type.semibold },
    pathwayText: { color: palette.muted, fontSize: 11, marginTop: 1, fontFamily: type.regular },

    ratingRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
    rating: {
        width: 38,
        height: 38,
        borderRadius: 19,
        backgroundColor: palette.surfaceAlt,
        borderWidth: 1,
        borderColor: palette.border,
        alignItems: 'center',
        justifyContent: 'center',
    },
    ratingSelected: { backgroundColor: palette.accent, borderColor: palette.accent },
    ratingText: { color: palette.body, fontSize: 13, fontFamily: type.semibold },
});
