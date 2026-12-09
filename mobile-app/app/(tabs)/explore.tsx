import React, { useMemo, useState } from 'react';
import {
    Pressable,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { AppBackground } from '../../src/ui/kit';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useOnboarding } from '../../src/context/OnboardingContext';

const backgroundImage = require('../../assets/images/backgrounds/patterns3.jpeg');

const COLORS = {
    background: '#F5F3FA',
    surface: '#FFFFFF',
    card: '#FFFFFF',
    cardLight: '#F7F6FB',
    teal: '#5B47E0',
    tealLight: '#22A9A2',
    paleTeal: '#22A9A2',
    gold: '#D08E00',
    white: '#1E1B2E',
    muted: '#8A869A',
    border: '#ECE9F3',
    success: '#14855F',
    onAccent: '#FFFFFF',
};

type SkillAssessment = {
    desired_career?: string;
    demonstrated_skills?: string[];
    not_evidenced_skills?: string[];
    development_recommendations?: Array<{
        skill_to_develop?: string;
        recommended_certification?: string;
    }>;
    summary?: {
        demonstrated_skills?: number;
        skills_not_evidenced?: number;
    };
};

const PATHWAY_STAGES = [
    {
        number: '01',
        title: 'Build your foundation',
        description: 'Complete relevant education or training and develop the core knowledge required for your chosen field.',
        icon: 'school-outline' as const,
    },
    {
        number: '02',
        title: 'Gain practical experience',
        description: 'Look for internships, attachments, projects, volunteering or supervised entry-level experience.',
        icon: 'briefcase-outline' as const,
    },
    {
        number: '03',
        title: 'Develop and specialize',
        description: 'Strengthen role-specific skills, build a portfolio of evidence and pursue relevant professional development.',
        icon: 'trending-up-outline' as const,
    },
    {
        number: '04',
        title: 'Progress your career',
        description: 'Work towards senior responsibilities, specialist practice, management, consulting or entrepreneurship where relevant.',
        icon: 'ribbon-outline' as const,
    },
];

const PATHWAY_ACTIONS = [
    {
        actions: [
            'Identify the qualifications required for your chosen career.',
            'Complete relevant academic or professional training.',
            'Build a strong foundation in your career field.',
        ],
        milestone: 'Relevant education or training completed.',
    },
    {
        actions: [
            'Apply for internships and industrial attachments.',
            'Participate in practical projects and volunteering.',
            'Gain experience applying your knowledge.',
        ],
        milestone: 'Practical experience and evidence of work gained.',
    },
    {
        actions: [
            'Identify technical and professional skills to improve.',
            'Complete relevant certifications and short courses.',
            'Build a portfolio demonstrating your competencies.',
        ],
        milestone: 'Specialised skills and professional evidence developed.',
    },
    {
        actions: [
            'Apply for opportunities aligned with your qualifications.',
            'Build professional networks and industry connections.',
            'Work towards specialist, senior or management roles.',
        ],
        milestone: 'Progression into your intended career role.',
    },
];

export default function ExploreScreen() {
    const router = useRouter();
    const [expandedStage, setExpandedStage] = useState<number | null>(0);

    const {
        journey,
        academic,
        recommendedCourse,
        recommendedCareer,
        careerRecommendationDetails,
        skillGapAssessment,
    } = useOnboarding();

    const assessment = skillGapAssessment as SkillAssessment | null;

    const isUniversityOrGraduate =
        journey === 'university' || journey === 'graduate';

    const demonstratedSkills = useMemo(
        () =>
            Array.isArray(assessment?.demonstrated_skills)
                ? assessment.demonstrated_skills.filter(Boolean)
                : [],
        [assessment],
    );

    const missingSkills = useMemo(
        () =>
            Array.isArray(assessment?.not_evidenced_skills)
                ? assessment.not_evidenced_skills.filter(Boolean)
                : [],
        [assessment],
    );

    const developmentRecommendations = useMemo(
        () =>
            Array.isArray(assessment?.development_recommendations)
                ? assessment.development_recommendations.filter(
                      item => item?.skill_to_develop,
                  )
                : [],
        [assessment],
    );

    const career = recommendedCareer || '';
    const course = recommendedCourse || '';
    const hasCareer = Boolean(career);

    const currentCourse = String(
        academic.currentCourse || academic.completedCourse || '',
    ).trim();

    const openCareerRecommendation = () => {
        router.push('/onboarding/recommendation');
    };

    const openSkillAssessment = () => {
        router.push('/onboarding/skill-gap');
    };

    return (
        <AppBackground
            source={backgroundImage}
            style={styles.background}
            resizeMode="cover"
        >
            <SafeAreaView style={styles.safeArea}>
                <StatusBar
                    barStyle="dark-content"
                    backgroundColor={COLORS.background}
                />

                <View style={styles.overlay} />

                <ScrollView
                    contentContainerStyle={styles.content}
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.topBar}>
                        <Pressable
                            style={styles.backButton}
                            onPress={() => router.back()}
                        >
                            <Ionicons
                                name="arrow-back"
                                size={19}
                                color={COLORS.white}
                            />
                        </Pressable>

                        <Text style={styles.eyebrow}>
                            CAREER INTELLIGENCE
                        </Text>
                    </View>

                    <Text style={styles.heading}>Explore your career</Text>

                    <Text style={styles.subtitle}>
                        Understand your recommended direction, identify
                        skills to build and plan practical next steps.
                    </Text>

                    {isUniversityOrGraduate ? (
                        <>
                            <View style={styles.recommendationCard}>
                                <View style={styles.cardHeader}>
                                    <View style={styles.iconCircle}>
                                        <Ionicons
                                            name="compass-outline"
                                            size={24}
                                            color={COLORS.paleTeal}
                                        />
                                    </View>

                                    <View style={styles.flexOne}>
                                        <Text style={styles.cardEyebrow}>
                                            YOUR DATA-DRIVEN CAREER PREDICTION
                                        </Text>

                                        <Text style={styles.cardTitle}>
                                            {hasCareer
                                                ? career
                                                : 'Your career direction is waiting'}
                                        </Text>
                                    </View>
                                </View>

                                {hasCareer ? (
                                    <>
                                        <Text style={styles.bodyText}>
                                            This career was predicted using
                                            your academic profile, area of
                                            interest, personality and
                                            employability attributes through
                                            the Dataset 2 career-prediction
                                            model.
                                        </Text>

                                        {careerRecommendationDetails?.interpretation_note ? (
                                            <Text style={styles.noteText}>
                                                {careerRecommendationDetails.interpretation_note}
                                            </Text>
                                        ) : null}

                                        <Pressable
                                            style={styles.primaryButton}
                                            onPress={openCareerRecommendation}
                                        >
                                            <Text style={styles.primaryButtonText}>
                                                Refresh career prediction
                                            </Text>
                                            <Ionicons
                                                name="refresh-outline"
                                                size={18}
                                                color={COLORS.background}
                                            />
                                        </Pressable>
                                    </>
                                ) : (
                                    <>
                                        <Text style={styles.bodyText}>
                                            Complete your career
                                            recommendation to generate a
                                            prediction from Dataset 2. Your
                                            existing academic and personality
                                            information will be used by the
                                            recommendation workflow.
                                        </Text>

                                        <Pressable
                                            style={styles.primaryButton}
                                            onPress={openCareerRecommendation}
                                        >
                                            <Text style={styles.primaryButtonText}>
                                                Generate career prediction
                                            </Text>
                                            <Ionicons
                                                name="arrow-forward"
                                                size={18}
                                                color={COLORS.background}
                                            />
                                        </Pressable>
                                    </>
                                )}
                            </View>

                            {hasCareer ? (
                                <>
                                    <View style={styles.sectionHeadingRow}>
                                        <Text style={styles.sectionTitle}>
                                            Your career development pathway
                                        </Text>
                                        <Text style={styles.sectionTag}>
                                            INTERACTIVE GUIDE
                                        </Text>
                                    </View>

                                    <Text style={styles.sectionDescription}>
                                        A general development framework for
                                        {` ${career}`}. Exact qualifications,
                                        licensing and role requirements depend
                                        on the profession and employer.
                                    </Text>

                                    <View style={styles.pathwayCard}>
                                        {PATHWAY_STAGES.map((stage, index) => {
                                            const isExpanded =
                                                expandedStage === index;
                                            const pathway =
                                                PATHWAY_ACTIONS[index];

                                            return (
                                                <View
                                                    key={stage.number}
                                                    style={styles.stageRow}
                                                >
                                                    <View style={styles.stageRail}>
                                                        <View style={styles.stageIcon}>
                                                            <Ionicons
                                                                name={stage.icon}
                                                                size={19}
                                                                color={COLORS.paleTeal}
                                                            />
                                                        </View>

                                                        {index !==
                                                        PATHWAY_STAGES.length - 1 ? (
                                                            <View
                                                                style={styles.stageLine}
                                                            />
                                                        ) : null}
                                                    </View>

                                                    <View style={styles.stageContent}>
                                                        <Pressable
                                                            onPress={() =>
                                                                setExpandedStage(
                                                                    isExpanded
                                                                        ? null
                                                                        : index,
                                                                )
                                                            }
                                                            style={styles.stageToggle}
                                                            accessibilityRole="button"
                                                            accessibilityState={{
                                                                expanded: isExpanded,
                                                            }}
                                                        >
                                                            <View style={styles.stageHeading}>
                                                                <Text style={styles.stageNumber}>
                                                                    STAGE {stage.number}
                                                                </Text>
                                                                <Text style={styles.stageTitle}>
                                                                    {stage.title}
                                                                </Text>
                                                            </View>

                                                            <Ionicons
                                                                name={
                                                                    isExpanded
                                                                        ? 'chevron-up'
                                                                        : 'chevron-down'
                                                                }
                                                                size={20}
                                                                color={COLORS.tealLight}
                                                            />
                                                        </Pressable>

                                                        <Text style={styles.stageDescription}>
                                                            {stage.description}
                                                        </Text>

                                                        {isExpanded ? (
                                                            <View style={styles.stageDetails}>
                                                                <Text style={styles.actionHeading}>
                                                                    WHAT YOU SHOULD DO
                                                                </Text>

                                                                {pathway.actions.map(
                                                                    (action, actionIndex) => (
                                                                        <View
                                                                            key={actionIndex}
                                                                            style={styles.actionRow}
                                                                        >
                                                                            <Ionicons
                                                                                name="checkmark-circle-outline"
                                                                                size={16}
                                                                                color={COLORS.tealLight}
                                                                            />
                                                                            <Text style={styles.actionText}>
                                                                                {action}
                                                                            </Text>
                                                                        </View>
                                                                    ),
                                                                )}

                                                                <View style={styles.milestoneBox}>
                                                                    <Text style={styles.milestoneLabel}>
                                                                        MILESTONE
                                                                    </Text>
                                                                    <Text style={styles.milestoneText}>
                                                                        {pathway.milestone}
                                                                    </Text>
                                                                </View>
                                                            </View>
                                                        ) : null}
                                                    </View>
                                                </View>
                                            );
                                        })}
                                    </View>

                                    <View style={styles.sectionHeadingRow}>
                                        <Text style={styles.sectionTitle}>
                                            Your skills profile
                                        </Text>
                                    </View>

                                    {assessment ? (
                                        <View style={styles.skillsCard}>
                                            <View style={styles.metricsRow}>
                                                <View style={styles.metricBox}>
                                                    <Text style={styles.metricValue}>
                                                        {demonstratedSkills.length}
                                                    </Text>
                                                    <Text style={styles.metricLabel}>
                                                        Demonstrated
                                                    </Text>
                                                </View>

                                                <View style={styles.metricBox}>
                                                    <Text style={styles.metricValue}>
                                                        {missingSkills.length}
                                                    </Text>
                                                    <Text style={styles.metricLabel}>
                                                        Not evidenced
                                                    </Text>
                                                </View>
                                            </View>

                                            {demonstratedSkills.length > 0 ? (
                                                <View style={styles.skillGroup}>
                                                    <Text style={styles.skillGroupTitle}>
                                                        Skills demonstrated in your CV
                                                    </Text>

                                                    <View style={styles.chipWrap}>
                                                        {demonstratedSkills.map(skill => (
                                                            <View
                                                                key={skill}
                                                                style={styles.skillChip}
                                                            >
                                                                <Ionicons
                                                                    name="checkmark-circle"
                                                                    size={14}
                                                                    color={COLORS.success}
                                                                />
                                                                <Text style={styles.skillChipText}>
                                                                    {skill}
                                                                </Text>
                                                            </View>
                                                        ))}
                                                    </View>
                                                </View>
                                            ) : null}

                                            {missingSkills.length > 0 ? (
                                                <View style={styles.skillGroup}>
                                                    <Text style={styles.skillGroupTitle}>
                                                        Skills not yet evidenced
                                                    </Text>

                                                    <View style={styles.chipWrap}>
                                                        {missingSkills.map(skill => (
                                                            <View
                                                                key={skill}
                                                                style={styles.missingChip}
                                                            >
                                                                <Ionicons
                                                                    name="add-circle-outline"
                                                                    size={14}
                                                                    color={COLORS.gold}
                                                                />
                                                                <Text style={styles.skillChipText}>
                                                                    {skill}
                                                                </Text>
                                                            </View>
                                                        ))}
                                                    </View>
                                                </View>
                                            ) : null}

                                            {developmentRecommendations.length > 0 ? (
                                                <View style={styles.skillGroup}>
                                                    <Text style={styles.skillGroupTitle}>
                                                        Suggested development actions
                                                    </Text>

                                                    {developmentRecommendations
                                                        .slice(0, 5)
                                                        .map((item, index) => (
                                                            <View
                                                                key={`${item.skill_to_develop}-${index}`}
                                                                style={styles.recommendationRow}
                                                            >
                                                                <Ionicons
                                                                    name="arrow-up-circle-outline"
                                                                    size={17}
                                                                    color={COLORS.tealLight}
                                                                />

                                                                <View style={styles.flexOne}>
                                                                    <Text style={styles.recommendationSkill}>
                                                                        {item.skill_to_develop}
                                                                    </Text>

                                                                    {item.recommended_certification ? (
                                                                        <Text style={styles.certificationText}>
                                                                            Possible certification:{' '}
                                                                            {item.recommended_certification}
                                                                        </Text>
                                                                    ) : null}
                                                                </View>
                                                            </View>
                                                        ))}
                                                </View>
                                            ) : null}

                                            <Text style={styles.noteText}>
                                                “Not evidenced” means the CV
                                                assessment did not find
                                                supporting evidence. It does
                                                not prove that you lack the
                                                skill.
                                            </Text>

                                            <Pressable
                                                style={styles.secondaryButton}
                                                onPress={openSkillAssessment}
                                            >
                                                <Text style={styles.secondaryButtonText}>
                                                    Review full skills assessment
                                                </Text>
                                                <Ionicons
                                                    name="arrow-forward"
                                                    size={17}
                                                    color={COLORS.paleTeal}
                                                />
                                            </Pressable>
                                        </View>
                                    ) : (
                                        <View style={styles.emptyCard}>
                                            <Ionicons
                                                name="document-text-outline"
                                                size={25}
                                                color={COLORS.tealLight}
                                            />

                                            <Text style={styles.emptyTitle}>
                                                No career skills assessment yet
                                            </Text>

                                            <Text style={styles.bodyText}>
                                                Assess your CV against {career}
                                                {' '}to see which relevant skills
                                                are evidenced and which areas
                                                may need development.
                                            </Text>

                                            <Pressable
                                                style={styles.primaryButton}
                                                onPress={openSkillAssessment}
                                            >
                                                <Text style={styles.primaryButtonText}>
                                                    Assess my career skills
                                                </Text>
                                                <Ionicons
                                                    name="arrow-forward"
                                                    size={18}
                                                    color={COLORS.background}
                                                />
                                            </Pressable>
                                        </View>
                                    )}
                                </>
                            ) : null}
                        </>
                    ) : (
                        <View style={styles.recommendationCard}>
                            <View style={styles.iconCircle}>
                                <Ionicons
                                    name="school-outline"
                                    size={24}
                                    color={COLORS.paleTeal}
                                />
                            </View>

                            <Text style={styles.cardTitle}>
                                Start with your learning pathway
                            </Text>

                            <Text style={styles.bodyText}>
                                Your current journey is focused on choosing a
                                suitable course or programme. Complete the
                                course recommendation first; career prediction
                                through Dataset 2 is designed for university
                                students and graduates.
                            </Text>

                            {course ? (
                                <View style={styles.courseHighlight}>
                                    <Text style={styles.cardEyebrow}>
                                        YOUR COURSE RECOMMENDATION
                                    </Text>
                                    <Text style={styles.courseTitle}>
                                        {course}
                                    </Text>
                                </View>
                            ) : null}

                            <Pressable
                                style={styles.primaryButton}
                                onPress={openCareerRecommendation}
                            >
                                <Text style={styles.primaryButtonText}>
                                    {course
                                        ? 'Review course recommendation'
                                        : 'Get course recommendation'}
                                </Text>
                                <Ionicons
                                    name="arrow-forward"
                                    size={18}
                                    color={COLORS.background}
                                />
                            </Pressable>
                        </View>
                    )}

                    <View style={styles.footerNote}>
                        <Ionicons
                            name="information-circle-outline"
                            size={17}
                            color={COLORS.tealLight}
                        />
                        <Text style={styles.footerText}>
                            A model prediction is guidance, not a guaranteed
                            outcome or a substitute for checking current
                            professional and regulatory requirements.
                        </Text>
                    </View>

                    <Text style={styles.profileLine}>
                        {currentCourse
                            ? `Profile course: ${currentCourse}`
                            : 'Career guidance adapts as you complete your profile.'}
                    </Text>
                </ScrollView>
            </SafeAreaView>
        </AppBackground>
    );
}

const styles = StyleSheet.create({
    background: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    safeArea: {
        flex: 1,
    },
    overlay: {
        ...StyleSheet.absoluteFill,
        backgroundColor: 'transparent',
    },
    content: {
        paddingHorizontal: 20,
        paddingTop: 12,
        paddingBottom: 110,
    },
    topBar: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 22,
    },
    backButton: {
        width: 38,
        height: 38,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    eyebrow: {
        color: COLORS.tealLight,
        fontSize: 11,
        fontWeight: '800',
        letterSpacing: 1.5,
    },
    heading: {
        color: COLORS.white,
        fontSize: 29,
        fontWeight: '800',
        letterSpacing: -0.5,
    },
    subtitle: {
        color: COLORS.muted,
        fontSize: 14,
        lineHeight: 21,
        marginTop: 8,
        marginBottom: 22,
    },
    recommendationCard: {
        backgroundColor: COLORS.surface,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: 18,
        marginBottom: 25,
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 13,
        marginBottom: 12,
    },
    iconCircle: {
        width: 48,
        height: 48,
        borderRadius: 16,
        backgroundColor: '#EEEAFD',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
    },
    flexOne: {
        flex: 1,
    },
    cardEyebrow: {
        color: COLORS.tealLight,
        fontSize: 9,
        fontWeight: '800',
        letterSpacing: 1.1,
        marginBottom: 5,
    },
    cardTitle: {
        color: COLORS.white,
        fontSize: 21,
        lineHeight: 27,
        fontWeight: '800',
        marginBottom: 8,
    },
    bodyText: {
        color: COLORS.muted,
        fontSize: 13,
        lineHeight: 20,
        marginBottom: 14,
    },
    noteText: {
        color: '#8A869A',
        fontSize: 11,
        lineHeight: 17,
        fontStyle: 'italic',
        marginTop: 12,
    },
    primaryButton: {
        backgroundColor: COLORS.gold,
        borderRadius: 13,
        paddingVertical: 13,
        paddingHorizontal: 15,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 9,
        marginTop: 12,
    },
    primaryButtonText: {
        color: COLORS.background,
        fontSize: 13,
        fontWeight: '800',
    },
    sectionHeadingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 8,
        marginTop: 4,
    },
    sectionTitle: {
        color: COLORS.white,
        fontSize: 18,
        fontWeight: '800',
        flex: 1,
    },
    sectionTag: {
        color: COLORS.tealLight,
        fontSize: 9,
        fontWeight: '800',
        letterSpacing: 1.1,
    },
    sectionDescription: {
        color: COLORS.muted,
        fontSize: 12,
        lineHeight: 18,
        marginBottom: 13,
    },
    pathwayCard: {
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 18,
        padding: 16,
        marginBottom: 23,
    },
    stageRow: {
        flexDirection: 'row',
        minHeight: 105,
    },
    stageRail: {
        width: 43,
        alignItems: 'center',
    },
    stageIcon: {
        width: 35,
        height: 35,
        borderRadius: 12,
        backgroundColor: '#EEEAFD',
        alignItems: 'center',
        justifyContent: 'center',
    },
    stageLine: {
        width: 2,
        flex: 1,
        backgroundColor: COLORS.border,
        marginVertical: 5,
    },
    stageContent: {
        flex: 1,
        paddingLeft: 10,
        paddingBottom: 19,
    },
    stageToggle: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
    },
    stageHeading: {
        flex: 1,
    },
    stageDetails: {
        marginTop: 12,
        padding: 12,
        backgroundColor: COLORS.cardLight,
        borderRadius: 12,
    },
    actionHeading: {
        color: COLORS.gold,
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 1,
        marginBottom: 10,
    },
    actionRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 8,
        marginBottom: 10,
    },
    actionText: {
        flex: 1,
        color: COLORS.white,
        fontSize: 11,
        lineHeight: 17,
    },
    milestoneBox: {
        marginTop: 5,
        padding: 10,
        borderRadius: 9,
        backgroundColor: '#E2F6EF',
    },
    milestoneLabel: {
        color: COLORS.tealLight,
        fontSize: 9,
        fontWeight: '800',
        marginBottom: 5,
    },
    milestoneText: {
        color: COLORS.white,
        fontSize: 11,
        lineHeight: 16,
    },
    stageNumber: {
        color: COLORS.gold,
        fontSize: 9,
        fontWeight: '800',
        letterSpacing: 1.1,
        marginBottom: 4,
    },
    stageTitle: {
        color: COLORS.white,
        fontSize: 14,
        fontWeight: '800',
        marginBottom: 5,
    },
    stageDescription: {
        color: COLORS.muted,
        fontSize: 12,
        lineHeight: 18,
    },
    skillsCard: {
        backgroundColor: COLORS.surface,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: 16,
        marginBottom: 20,
    },
    metricsRow: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 18,
    },
    metricBox: {
        flex: 1,
        backgroundColor: COLORS.cardLight,
        borderRadius: 13,
        padding: 13,
    },
    metricValue: {
        color: COLORS.white,
        fontSize: 23,
        fontWeight: '800',
    },
    metricLabel: {
        color: COLORS.muted,
        fontSize: 10,
        marginTop: 3,
    },
    skillGroup: {
        marginBottom: 17,
    },
    skillGroupTitle: {
        color: COLORS.white,
        fontSize: 12,
        fontWeight: '800',
        marginBottom: 9,
    },
    chipWrap: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 7,
    },
    skillChip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        backgroundColor: '#E2F6EF',
        borderRadius: 20,
        paddingHorizontal: 10,
        paddingVertical: 7,
    },
    missingChip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        backgroundColor: '#FFF4DA',
        borderRadius: 20,
        paddingHorizontal: 10,
        paddingVertical: 7,
    },
    skillChipText: {
        color: COLORS.white,
        fontSize: 10,
        fontWeight: '600',
    },
    recommendationRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 9,
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    recommendationSkill: {
        color: COLORS.white,
        fontSize: 12,
        fontWeight: '700',
    },
    certificationText: {
        color: COLORS.muted,
        fontSize: 10,
        lineHeight: 15,
        marginTop: 3,
    },
    secondaryButton: {
        borderWidth: 1,
        borderColor: COLORS.teal,
        borderRadius: 12,
        paddingVertical: 12,
        paddingHorizontal: 14,
        marginTop: 15,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    secondaryButtonText: {
        color: COLORS.paleTeal,
        fontSize: 12,
        fontWeight: '800',
    },
    emptyCard: {
        backgroundColor: COLORS.surface,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: 17,
        marginBottom: 20,
    },
    emptyTitle: {
        color: COLORS.white,
        fontSize: 15,
        fontWeight: '800',
        marginTop: 10,
        marginBottom: 7,
    },
    courseHighlight: {
        backgroundColor: COLORS.cardLight,
        borderRadius: 13,
        padding: 13,
        marginTop: 5,
    },
    courseTitle: {
        color: COLORS.white,
        fontSize: 16,
        fontWeight: '800',
    },
    footerNote: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 8,
        padding: 13,
        borderRadius: 13,
        backgroundColor: '#F7F6FB',
        marginTop: 4,
    },
    footerText: {
        color: COLORS.muted,
        fontSize: 10,
        lineHeight: 16,
        flex: 1,
    },
    profileLine: {
        color: '#8A869A',
        fontSize: 10,
        textAlign: 'center',
        marginTop: 15,
    },
});