
import React, { useState } from 'react';

import {
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
    Accent,
    AppBackground,
    PageTitle,
    PrimaryButton,
    StepHeader,
    StickyFooter,
    Tag,
} from '../../src/ui/kit';
import { Photo } from '../../src/ui/photo';
import { PhotoName } from '../../src/ui/photos';
import { font, shadow, theme } from '../../src/ui/theme';

import {
    useOnboarding,
    JourneyType,
} from '../../src/context/OnboardingContext';

import {
    getStoredToken,
    updateStudentProfile,
} from '../services/api';

type JourneyOption = {
    id: JourneyType;
    number: string;
    title: string;
    subtitle: string;
    description: string;
    photo: PhotoName;
};

const journeyOptions: JourneyOption[] = [
    {
        id: 'after-cbc',
        number: '01',
        title: 'After CBC Junior School',
        subtitle: 'Completed Grade 9 (KJSEA)',
        description:
            'Use your KJSEA performance levels and Senior School pathway to explore future courses.',
        photo: 'cbc-classroom',
    },
    {
        id: 'after-kcse',
        number: '02',
        title: 'After KCSE',
        subtitle: 'Have your KCSE certificate',
        description:
            'Enter your subject grades exactly as on your certificate to find suitable courses and where to study them.',
        photo: 'kcse-student',
    },
    {
        id: 'university',
        number: '03',
        title: 'University Student',
        subtitle: 'Already pursuing higher education',
        description:
            'Understand your strengths, build relevant skills and prepare for your career.',
        photo: 'university-student',
    },
    {
        id: 'graduate',
        number: '04',
        title: 'Graduate',
        subtitle: 'Ready for the world of work',
        description:
            'Explore career paths, strengthen your skills and prepare for employment.',
        photo: 'graduate-celebrate',
    },
];

export default function JourneyScreen() {
    const { journey, setJourney } = useOnboarding();

    const [isSaving, setIsSaving] = useState(false);

    /*
     * SAVE JOURNEY AND CONTINUE
     */
    const handleContinue = async () => {
        if (!journey || isSaving) {
            return;
        }

        setIsSaving(true);

        try {
            const token = await getStoredToken();

            if (!token) {
                throw new Error(
                    'Your session has expired. Please log in again.'
                );
            }

            await updateStudentProfile(token, {
                journey: journey,
            });

            router.push('/onboarding/academic');

        } catch (error) {
            Alert.alert(
                'Journey not saved',
                error instanceof Error
                    ? error.message
                    : 'Something went wrong. Please try again.'
            );
        } finally {
            setIsSaving(false);
        }
    };

    const message: Record<JourneyType, [string, string]> = {
        'after-cbc': ['Starting your next chapter', 'We will help you explore your strengths, interests and possible future directions.'],
        'after-kcse': ['Planning your next step', 'Your results, interests and personality will help us find courses and where you qualify to study.'],
        university: ['Building your career direction', 'We will connect your course, strengths, personality and skills with your career direction.'],
        graduate: ['Ready for the world of work', 'We will connect your education, strengths, interests and skills with suitable career opportunities.'],
    };

    return (
        <AppBackground>
            <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
                <View style={styles.header}>
                    <StepHeader
                        onBack={() => router.back()}
                        progress={0.2}
                        label="STEP 1 OF 5"
                        step="1/5"
                    />
                </View>

                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.content}
                >
                    <Tag>YOUR JOURNEY</Tag>
                    <PageTitle>
                        Where are you <Accent>right now?</Accent>
                    </PageTitle>
                    <Text style={styles.subtitle}>
                        Choose the option that best describes your current stage.
                    </Text>

                    <View style={styles.options}>
                        {journeyOptions.map((option) => {
                            const selected = journey === option.id;

                            return (
                                <Pressable
                                    key={option.id}
                                    onPress={() => setJourney(option.id)}
                                    disabled={isSaving}
                                    style={({ pressed }) => [
                                        styles.card,
                                        selected && styles.cardSelected,
                                        pressed && styles.pressed,
                                    ]}
                                    accessibilityRole="radio"
                                    accessibilityState={{ selected }}
                                >
                                    <View style={styles.thumb}>
                                        <Photo photo={option.photo} height={80} radius={15} />
                                        <View style={styles.numberBadge}>
                                            <Text style={styles.numberText}>{option.number}</Text>
                                        </View>
                                    </View>

                                    <View style={styles.cardContent}>
                                        <Text style={[styles.cardTitle, selected && styles.cardTitleSelected]}>
                                            {option.title}
                                        </Text>
                                        <Text style={styles.cardSubtitle}>{option.subtitle}</Text>
                                        <Text style={styles.cardDescription}>{option.description}</Text>
                                    </View>

                                    <View style={[styles.radio, selected && styles.radioSelected]}>
                                        {selected && <View style={styles.radioDot} />}
                                    </View>
                                </Pressable>
                            );
                        })}
                    </View>

                    {journey && (
                        <View style={styles.messageBox}>
                            <View style={styles.messageIcon}>
                                <Ionicons name="sparkles-outline" size={17} color={theme.primary} />
                            </View>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.messageTitle}>{message[journey][0]}</Text>
                                <Text style={styles.messageText}>{message[journey][1]}</Text>
                            </View>
                        </View>
                    )}
                </ScrollView>

                <StickyFooter reason={journey ? null : 'Choose your journey to continue.'}>
                    <PrimaryButton
                        title={isSaving ? 'Saving…' : 'Continue'}
                        onPress={handleContinue}
                        disabled={!journey}
                        loading={isSaving}
                    />
                </StickyFooter>
            </SafeAreaView>
        </AppBackground>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { paddingHorizontal: 20 },
    content: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 24 },
    subtitle: { marginTop: 6, fontSize: 13, lineHeight: 20, color: theme.muted, fontFamily: font.regular },
    options: { marginTop: 18, gap: 12 },
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        backgroundColor: theme.card,
        borderRadius: 20,
        padding: 10,
        borderWidth: 1.5,
        borderColor: 'transparent',
        ...shadow.soft,
    },
    cardSelected: { borderColor: theme.primary },
    pressed: { transform: [{ scale: 0.98 }] },
    thumb: { width: 80, height: 80, borderRadius: 15, overflow: 'hidden' },
    numberBadge: {
        position: 'absolute',
        top: 5,
        left: 5,
        backgroundColor: 'rgba(14,20,64,0.85)',
        borderRadius: 6,
        paddingHorizontal: 5,
        paddingVertical: 1,
    },
    numberText: { color: '#FFFFFF', fontSize: 9, fontFamily: font.bold },
    cardContent: { flex: 1 },
    cardTitle: { fontSize: 14.5, color: theme.ink, fontFamily: font.semibold },
    cardTitleSelected: { color: theme.primary },
    cardSubtitle: { fontSize: 11, color: theme.body, marginTop: 1, fontFamily: font.semibold },
    cardDescription: { fontSize: 10.5, lineHeight: 15, color: theme.muted, marginTop: 2, fontFamily: font.regular },
    radio: {
        width: 22,
        height: 22,
        borderRadius: 11,
        borderWidth: 2,
        borderColor: '#CFCBDD',
        alignItems: 'center',
        justifyContent: 'center',
    },
    radioSelected: { borderColor: theme.primary },
    radioDot: { width: 11, height: 11, borderRadius: 6, backgroundColor: theme.primary },
    messageBox: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 16,
        backgroundColor: theme.primarySoft,
        borderRadius: 18,
        padding: 14,
    },
    messageIcon: {
        width: 34,
        height: 34,
        borderRadius: 11,
        backgroundColor: theme.card,
        alignItems: 'center',
        justifyContent: 'center',
    },
    messageTitle: { fontSize: 13.5, color: theme.ink, fontFamily: font.semibold },
    messageText: { fontSize: 11.5, lineHeight: 17, color: theme.body, marginTop: 2, fontFamily: font.regular },
});
