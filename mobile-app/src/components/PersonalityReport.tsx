
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface PersonalityReportProps {
    traits: string[];
    description: string;
}

const traitGuidance: Record<string, {
    strengths: string;
    work: string;
    development: string;
}> = {
    Adaptable: {
        strengths: 'Adjusting to change and responding to new situations.',
        work: 'May appreciate environments where flexibility is important.',
        development: 'Build consistency while remaining open to change.',
    },
    Ambitious: {
        strengths: 'Goal orientation, motivation and personal growth.',
        work: 'May enjoy environments with opportunities for progression.',
        development: 'Set realistic milestones and measure progress.',
    },
    Analytical: {
        strengths: 'Examining information and solving problems.',
        work: 'May enjoy research, analysis and evidence-based tasks.',
        development: 'Practise communicating complex findings clearly.',
    },
    Confident: {
        strengths: 'Trusting personal abilities and making decisions.',
        work: 'May be comfortable taking initiative and responsibility.',
        development: 'Remain receptive to feedback and alternative views.',
    },
    Creative: {
        strengths: 'Generating original ideas and exploring alternatives.',
        work: 'May enjoy environments that encourage innovation.',
        development: 'Turn ideas into practical, measurable outcomes.',
    },
    Curious: {
        strengths: 'Exploring new information and continuous learning.',
        work: 'May enjoy roles involving discovery and learning.',
        development: 'Develop focus and complete learning objectives.',
    },
    'Detail-Oriented': {
        strengths: 'Accuracy, careful observation and attention to detail.',
        work: 'May appreciate structured tasks requiring precision.',
        development: 'Balance accuracy with efficiency and deadlines.',
    },
    Disciplined: {
        strengths: 'Consistency, focus and following through on tasks.',
        work: 'May appreciate clear goals and structured responsibilities.',
        development: 'Practise adapting when plans or priorities change.',
    },
    Empathetic: {
        strengths: "Understanding other people's feelings and perspectives.",
    work: 'May appreciate collaborative and people-focused environments.',
        development: 'Maintain healthy boundaries while supporting others.',
    },
    Friendly: {
        strengths: 'Building positive relationships and interacting with others.',
        work: 'May enjoy collaborative and relationship-oriented activities.',
        development: 'Strengthen professional communication and listening.',
    },
    Hardworking: {
        strengths: 'Consistent effort and commitment to responsibilities.',
        work: 'May appreciate environments that value dedication.',
        development: 'Balance commitment with rest and prioritisation.',
    },
    Independent: {
        strengths: 'Self-direction and confidence working independently.',
        work: 'May appreciate autonomy and individual responsibility.',
        development: 'Build collaboration and seek feedback when needed.',
    },
    Innovative: {
        strengths: 'Identifying improvements and exploring new approaches.',
        work: 'May enjoy environments focused on improvement and change.',
        development: 'Evaluate ideas against evidence and feasibility.',
    },
    Logical: {
        strengths: 'Reasoning and structured decision-making.',
        work: 'May enjoy tasks involving clear reasoning and problem-solving.',
        development: 'Consider human and contextual factors alongside logic.',
    },
    Observant: {
        strengths: 'Noticing details, patterns and changes.',
        work: 'May appreciate tasks involving monitoring and evaluation.',
        development: 'Practise turning observations into useful conclusions.',
    },
    Organized: {
        strengths: 'Planning, prioritisation and structuring activities.',
        work: 'May appreciate environments with clear processes.',
        development: 'Remain flexible when unexpected priorities arise.',
    },
    Patient: {
        strengths: 'Remaining calm and persistent when facing challenges.',
        work: 'May appreciate tasks requiring sustained attention.',
        development: 'Recognise when a different approach is needed.',
    },
    Persuasive: {
        strengths: 'Influencing others and presenting convincing arguments.',
        work: 'May enjoy communication and negotiation activities.',
        development: 'Practise ethical influence and evidence-based persuasion.',
    },
    Practical: {
        strengths: 'Finding realistic and workable solutions.',
        work: 'May appreciate hands-on and implementation-focused tasks.',
        development: 'Combine practical action with long-term planning.',
    },
    Reflective: {
        strengths: 'Thinking carefully about experiences and decisions.',
        work: 'May appreciate opportunities for evaluation and learning.',
        development: 'Translate reflection into timely action.',
    },
    Resourceful: {
        strengths: 'Finding solutions using available resources.',
        work: 'May enjoy challenging situations requiring initiative.',
        development: 'Identify when additional expertise or support is needed.',
    },
    Responsible: {
        strengths: 'Taking ownership of actions and commitments.',
        work: 'May appreciate roles involving accountability.',
        development: 'Delegate appropriately and manage competing priorities.',
    },
    Sociable: {
        strengths: 'Meeting people and developing relationships.',
        work: 'May enjoy interaction and relationship-building activities.',
        development: 'Develop independent working and focused listening.',
    },
    'Team-Oriented': {
        strengths: 'Collaborating towards shared objectives.',
        work: 'May appreciate cooperative and team-based environments.',
        development: 'Strengthen individual accountability and decision-making.',
    },
};

export default function PersonalityReport({
    traits,
    description,
}: PersonalityReportProps) {
    const validTraits = Array.isArray(traits)
        ? traits.filter(
            (trait): trait is string =>
                typeof trait === 'string' && Boolean(trait.trim()),
        )
        : [];

    const primaryMatch = description.match(
        /primary personality trait is ([^.]+)/i,
    );

    const primaryTrait = primaryMatch?.[1]?.trim() || '';

    const secondaryTraits = validTraits.filter(
        trait => trait !== primaryTrait,
    );

    const primaryGuidance = traitGuidance[primaryTrait];

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.eyebrow}>YOUR PERSONALITY PROFILE</Text>
                <Text style={styles.heading}>Understand your strengths</Text>
                <Text style={styles.intro}>
                    Your selected characteristics provide additional context
                    for understanding your learning and career preferences.
                </Text>
            </View>

            {validTraits.length === 0 ? (
                <View style={styles.emptyCard}>
                    <Text style={styles.emptyTitle}>
                        Personality assessment not completed
                    </Text>
                    <Text style={styles.body}>
                        Complete your personality assessment to receive your
                        personal report.
                    </Text>
                </View>
            ) : (
                <>
                    <View style={styles.primaryCard}>
                        <Text style={styles.label}>PRIMARY PERSONALITY TRAIT</Text>
                        <Text style={styles.primaryTitle}>
                            {primaryTrait || validTraits[0]}
                        </Text>
                        <Text style={styles.body}>
                            {primaryGuidance
                                ? primaryGuidance.strengths
                                : 'Your primary selected personality characteristic.'}
                        </Text>
                    </View>

                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Other selected traits</Text>
                        <View style={styles.traitList}>
                            {secondaryTraits.length > 0 ? (
                                secondaryTraits.map(trait => (
                                    <View key={trait} style={styles.traitChip}>
                                        <Text style={styles.traitText}>{trait}</Text>
                                    </View>
                                ))
                            ) : (
                                <Text style={styles.body}>
                                    No additional traits selected.
                                </Text>
                            )}
                        </View>
                    </View>

                    {primaryGuidance && (
                        <>
                            <View style={styles.section}>
                                <Text style={styles.sectionTitle}>Your strengths</Text>
                                <Text style={styles.body}>
                                    {primaryGuidance.strengths}
                                </Text>
                            </View>

                            <View style={styles.section}>
                                <Text style={styles.sectionTitle}>
                                    Potential work preferences
                                </Text>
                                <Text style={styles.body}>
                                    {primaryGuidance.work}
                                </Text>
                            </View>

                            <View style={styles.section}>
                                <Text style={styles.sectionTitle}>
                                    Development guidance
                                </Text>
                                <Text style={styles.body}>
                                    {primaryGuidance.development}
                                </Text>
                            </View>
                        </>
                    )}

                    <View style={styles.descriptionCard}>
                        <Text style={styles.sectionTitle}>
                            Your assessment summary
                        </Text>
                        <Text style={styles.body}>
                            {description ||
                                `Your selected traits are ${validTraits.join(', ')}.`}
                        </Text>
                    </View>
                </>
            )}

            <Text style={styles.disclaimer}>
                This report is based on your self-selected characteristics.
                It is intended for career guidance and reflection, not as a
                psychological diagnosis or a definitive measure of ability.
                Personality traits do not determine which career you can pursue.
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: 22,
    },
    header: {
        marginBottom: 14,
    },
    eyebrow: {
        color: '#D08E00',
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 1.5,
        marginBottom: 7,
    },
    heading: {
        color: '#1E1B2E',
        fontSize: 20,
        fontWeight: '800',
        marginBottom: 7,
    },
    intro: {
        color: '#8A869A',
        fontSize: 13,
        lineHeight: 20,
    },
    primaryCard: {
        backgroundColor: '#EEEAFD',
        borderColor: '#5B47E0',
        borderWidth: 1,
        borderRadius: 15,
        padding: 17,
        marginBottom: 13,
    },
    label: {
        color: '#5B47E0',
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 1,
        marginBottom: 9,
    },
    primaryTitle: {
        color: '#1E1B2E',
        fontSize: 23,
        fontWeight: '800',
        marginBottom: 8,
    },
    section: {
        backgroundColor: '#FFFFFF',
        borderColor: '#ECE9F3',
        borderWidth: 1,
        borderRadius: 14,
        padding: 15,
        marginBottom: 10,
    },
    sectionTitle: {
        color: '#1E1B2E',
        fontSize: 15,
        fontWeight: '800',
        marginBottom: 8,
    },
    body: {
        color: '#8A869A',
        fontSize: 13,
        lineHeight: 21,
    },
    traitList: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    traitChip: {
        backgroundColor: '#E2F5F3',
        borderRadius: 20,
        paddingHorizontal: 12,
        paddingVertical: 7,
    },
    traitText: {
        color: '#5B47E0',
        fontSize: 12,
        fontWeight: '700',
    },
    descriptionCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 14,
        borderWidth: 1,
        borderColor: '#ECE9F3',
        padding: 15,
    },
    emptyCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 14,
        borderWidth: 1,
        borderColor: '#ECE9F3',
        padding: 17,
    },
    emptyTitle: {
        color: '#1E1B2E',
        fontSize: 15,
        fontWeight: '800',
        marginBottom: 7,
    },
    disclaimer: {
        color: '#8A869A',
        fontSize: 11,
        lineHeight: 18,
        marginTop: 13,
    },
});
