
import React, { useState } from 'react';
import {
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
    Accent,
    AppBackground,
    Card,
    PageTitle,
    PrimaryButton,
    StepHeader,
    StickyFooter,
    Tag,
} from '../../src/ui/kit';
import { Photo } from '../../src/ui/photo';
import { font, theme } from '../../src/ui/theme';

import { useOnboarding } from '../../src/context/OnboardingContext';
import {
    getStoredToken,
    updateStudentProfile,
} from '../services/api';


const personalityTraits = [
    { name: 'Adaptable', description: 'Adjusts easily to change and new situations.' },
    { name: 'Ambitious', description: 'Driven to achieve goals and grow.' },
    { name: 'Analytical', description: 'Enjoys examining information and solving problems.' },
    { name: 'Confident', description: 'Trusts their abilities and decisions.' },
    { name: 'Creative', description: 'Enjoys original ideas and new approaches.' },
    { name: 'Curious', description: 'Enjoys learning and exploring new things.' },
    { name: 'Detail-Oriented', description: 'Pays close attention to accuracy and details.' },
    { name: 'Disciplined', description: 'Stays focused and follows through on tasks.' },
    { name: 'Empathetic', description: 'Understands and considers other people’s feelings.' },
    { name: 'Friendly', description: 'Enjoys interacting and building relationships.' },
    { name: 'Hardworking', description: 'Puts consistent effort into responsibilities.' },
    { name: 'Independent', description: 'Prefers working confidently on their own.' },
    { name: 'Innovative', description: 'Looks for better and new ways to do things.' },
    { name: 'Logical', description: 'Uses reasoning to make decisions.' },
    { name: 'Observant', description: 'Notices details and patterns around them.' },
    { name: 'Organized', description: 'Plans and structures work effectively.' },
    { name: 'Patient', description: 'Remains calm and persistent when facing challenges.' },
    { name: 'Persuasive', description: 'Can influence and convince others.' },
    { name: 'Practical', description: 'Prefers realistic and workable solutions.' },
    { name: 'Reflective', description: 'Thinks carefully about experiences and decisions.' },
    { name: 'Resourceful', description: 'Finds ways to solve problems with available resources.' },
    { name: 'Responsible', description: 'Takes ownership of actions and commitments.' },
    { name: 'Sociable', description: 'Enjoys meeting and interacting with people.' },
    { name: 'Team-Oriented', description: 'Enjoys collaborating towards shared goals.' },
];

export default function PersonalityScreen() {
    const {
        journey,
        setPersonality,
        setPersonalityAnswers,
        setPersonalityDescription,
    } = useOnboarding();

    const [selectedTraits, setSelectedTraits] = useState<string[]>([]);
    const [primaryTrait, setPrimaryTrait] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    const toggleTrait = (trait: string) => {
        setSelectedTraits((previous) => {
            if (previous.includes(trait)) {
                const updated = previous.filter((item) => item !== trait);

                if (primaryTrait === trait) {
                    setPrimaryTrait(updated[0] || '');
                }

                return updated;
            }

            if (previous.length >= 3) {
                return previous;
            }

            if (previous.length === 0) {
                setPrimaryTrait(trait);
            }

            return [...previous, trait];
        });
    };

    const handleContinue = async () => {
        if (
            selectedTraits.length === 0 ||
            !primaryTrait ||
            isSaving
        ) {
            return;
        }

        setIsSaving(true);

        const answers = {
            personality_traits: selectedTraits,
            primary_personality: [primaryTrait],
        };

        const primaryDescription = personalityTraits.find(
            (trait) => trait.name === primaryTrait,
        )?.description;

        const otherTraits = selectedTraits.filter(
            (trait) => trait !== primaryTrait,
        );

        const personalityDescription = [
            `Your primary personality trait is ${primaryTrait}.`,
            primaryDescription || '',
            otherTraits.length > 0
                ? `Other selected traits: ${otherTraits.join(', ')}.`
                : '',
        ]
            .filter(Boolean)
            .join(' ');

        try {
            const token = await getStoredToken();

            if (!token) {
                throw new Error(
                    'Your session has expired. Please log in again.',
                );
            }

            await updateStudentProfile(token, {
                personality_results: {
                    traits: selectedTraits,
                    primary_trait: primaryTrait,
                    answers,
                    description: personalityDescription,
                },
            });

            setPersonality(selectedTraits);
            setPersonalityAnswers(answers);
            setPersonalityDescription(personalityDescription);

            if (journey === 'university' || journey === 'graduate') {
                router.push('/onboarding/cv-upload');
            } else {
                router.push('/onboarding/recommendation');
            }
        } catch (error) {
            Alert.alert(
                'Personality assessment not saved',
                error instanceof Error
                    ? error.message
                    : 'Something went wrong. Please try again.',
            );
        } finally {
            setIsSaving(false);
        }
    };

    const full = selectedTraits.length >= 3;
    const reason =
        selectedTraits.length === 0
            ? 'Pick at least one trait to continue.'
            : !primaryTrait
              ? 'Choose your primary trait.'
              : null;

    return (
        <AppBackground>
            <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
                <View style={styles.header}>
                    <StepHeader onBack={() => router.back()} progress={0.8} label="STEP 4 OF 5" step="4/5" />
                </View>
                <ScrollView
                    contentContainerStyle={styles.content}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    <Photo photo="students-group" height={150} />
                    <View style={{ marginTop: 16 }}>
                        <Tag>PERSONALITY</Tag>
                    </View>
                    <PageTitle>
                        What describes you <Accent>best?</Accent>
                    </PageTitle>
                    <Text style={styles.subtitle}>
                        Choose up to three traits that genuinely reflect who you are.
                        There are no right or wrong answers.
                    </Text>

                    <Card>
                        <View style={styles.selectionHeader}>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.sectionTitle}>Your personality traits</Text>
                                <Text style={styles.helper}>{personalityTraits.length} to choose from</Text>
                            </View>
                            <View style={styles.counter}>
                                <Text style={styles.counterText}>{selectedTraits.length}/3</Text>
                            </View>
                        </View>

                        <View style={styles.traitsContainer}>
                            {personalityTraits.map((trait) => {
                                const isSelected = selectedTraits.includes(trait.name);
                                return (
                                    <Pressable
                                        key={trait.name}
                                        onPress={() => toggleTrait(trait.name)}
                                        accessibilityRole="checkbox"
                                        accessibilityState={{ checked: isSelected }}
                                        style={[
                                            styles.trait,
                                            isSelected && styles.traitSelected,
                                            full && !isSelected && styles.traitDimmed,
                                        ]}
                                    >
                                        <View style={styles.traitContent}>
                                            <Text style={[styles.traitName, isSelected && styles.traitNameSelected]}>
                                                {trait.name}
                                            </Text>
                                            <Text style={styles.traitDescription}>{trait.description}</Text>
                                        </View>
                                        <Ionicons
                                            name={isSelected ? 'checkmark-circle' : 'ellipse-outline'}
                                            size={20}
                                            color={isSelected ? theme.primary : '#C9C5D8'}
                                        />
                                    </Pressable>
                                );
                            })}
                        </View>
                    </Card>

                    {selectedTraits.length > 0 && (
                        <Card>
                            <Text style={styles.sectionTitle}>Your primary trait</Text>
                            <Text style={styles.helper}>
                                Which one describes you best? This is used for your recommendation.
                            </Text>
                            <View style={styles.primaryRow}>
                                {selectedTraits.map((trait) => {
                                    const on = primaryTrait === trait;
                                    return (
                                        <Pressable
                                            key={trait}
                                            onPress={() => setPrimaryTrait(trait)}
                                            style={[styles.primaryChip, on && styles.primaryChipOn]}
                                            accessibilityRole="radio"
                                            accessibilityState={{ selected: on }}
                                        >
                                            {on && <Ionicons name="star" size={13} color="#FFFFFF" />}
                                            <Text style={[styles.primaryChipText, on && styles.primaryChipTextOn]}>{trait}</Text>
                                        </Pressable>
                                    );
                                })}
                            </View>
                        </Card>
                    )}
                </ScrollView>

                <StickyFooter reason={reason}>
                    <PrimaryButton
                        title={isSaving ? 'Saving…' : 'Continue'}
                        onPress={handleContinue}
                        disabled={selectedTraits.length === 0 || !primaryTrait}
                        loading={isSaving}
                    />
                </StickyFooter>
            </SafeAreaView>
        </AppBackground>
    );
}

const styles = StyleSheet.create({
    header: { paddingHorizontal: 20 },
    content: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 24 },
    subtitle: { marginTop: 6, fontSize: 13, lineHeight: 20, color: theme.muted, fontFamily: font.regular },
    selectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
    sectionTitle: { fontSize: 15, color: theme.ink, fontFamily: font.semibold },
    helper: { fontSize: 11, color: theme.muted, marginTop: 2, lineHeight: 16, fontFamily: font.regular },
    counter: { backgroundColor: theme.primarySoft, borderRadius: 12, paddingHorizontal: 11, paddingVertical: 6 },
    counterText: { color: theme.primary, fontSize: 13, fontFamily: font.bold },
    traitsContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
    trait: {
        width: '48.5%',
        minHeight: 88,
        borderWidth: 1.5,
        borderColor: theme.border,
        borderRadius: 15,
        padding: 11,
        marginBottom: 9,
        backgroundColor: theme.alt,
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 4,
    },
    traitSelected: { backgroundColor: '#F3F1FD', borderColor: theme.primary },
    traitDimmed: { opacity: 0.45 },
    traitContent: { flex: 1 },
    traitName: { fontSize: 12.5, color: theme.ink, marginBottom: 3, fontFamily: font.semibold },
    traitNameSelected: { color: theme.primary },
    traitDescription: { fontSize: 10.5, lineHeight: 14, color: theme.muted, fontFamily: font.regular },
    primaryRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
    primaryChip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        paddingHorizontal: 13,
        paddingVertical: 9,
        borderRadius: 999,
        borderWidth: 1,
        borderColor: theme.border,
        backgroundColor: theme.alt,
    },
    primaryChipOn: { backgroundColor: theme.primary, borderColor: theme.primary },
    primaryChipText: { fontSize: 12.5, color: theme.body, fontFamily: font.medium },
    primaryChipTextOn: { color: '#FFFFFF', fontFamily: font.semibold },
});
