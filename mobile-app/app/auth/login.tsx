
import React, { useState } from 'react';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { AppBackground } from '../../src/ui/kit';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { useOnboarding } from '../../src/context/OnboardingContext';

import {
    loginStudent,
    getStudentProfile,
    getStoredToken,
    getLatestCV,
} from '../services/api';

import type {
    GenderType,
    JourneyType,
    QualificationType,
    PersonalityAnswers,
} from '../../src/context/OnboardingContext';

const backgroundImage = require('../../assets/images/backgrounds/patterns3.jpeg');

const COLORS = {
    background: '#F5F3FA',
    surface: '#FFFFFF',
    input: '#F7F6FB',
    teal: '#5B47E0',
    tealLight: '#22A9A2',
    paleTeal: '#22A9A2',
    gold: '#D08E00',
    white: '#1E1B2E',
    muted: '#8A869A',
    border: '#ECE9F3',
    error: '#E0574A',
    onAccent: '#FFFFFF',
};

const VALID_JOURNEYS: JourneyType[] = [
    'after-cbc',
    'after-kcse',
    'university',
    'graduate',
];

const VALID_GENDERS: GenderType[] = [
    'male',
    'female',
    'other',
    'prefer-not-to-say',
    '',
];

const VALID_QUALIFICATIONS: QualificationType[] = [
    'kcse',
    'degree',
    'higher-diploma',
    'diploma',
    'craft-certificate',
    'artisan-certificate',
    'short-course',
    'certificate',
    'retake-artisan',
    '',
];

export default function LoginScreen() {
    const router = useRouter();

    const {
        setName,
        setAge,
        setGender,
        setJourney,
        setQualification,
        setCourse,
        setYearOfStudy,
        setKcseGrade,
        setAcademic,
        setPersonality,
        setPersonalityAnswers,
        setPersonalityDescription,
        setHobbies,
        setCVAnalysis,
        clearCVAnalysis,
        setSkillGapAssessment,
        loadAccount,
    } = useOnboarding();

    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const restoreStudentProfile = async () => {
        const token = await getStoredToken();

        if (!token) {
            throw new Error(
                'Authentication token was not saved. Please sign in again.'
            );
        }

        const profile = await getStudentProfile(token);

        setName(profile.full_name || '');

        setAge(
            profile.age !== null && profile.age !== undefined
                ? String(profile.age)
                : ''
        );

        const gender = VALID_GENDERS.includes(profile.gender as GenderType)
            ? (profile.gender as GenderType)
            : '';

        setGender(gender);

        const journey =
            profile.journey &&
            VALID_JOURNEYS.includes(profile.journey as JourneyType)
                ? (profile.journey as JourneyType)
                : null;

        if (journey) {
            setJourney(journey);
        }

        const qualification = VALID_QUALIFICATIONS.includes(
            profile.qualification as QualificationType
        )
            ? (profile.qualification as QualificationType)
            : '';

        setQualification(qualification);
        setCourse(profile.course || '');
        setYearOfStudy(profile.year_of_study || '');
        setKcseGrade(profile.kcse_grade || '');

        const academicInformation =
            profile.academic_information &&
            typeof profile.academic_information === 'object'
                ? profile.academic_information
                : {};

        setAcademic({
            ...academicInformation,
            qualification,
            currentCourse: profile.course || '',
            yearOfStudy: profile.year_of_study || '',
            kcseGrade: profile.kcse_grade || '',
            interests: Array.isArray(profile.interests)
                ? profile.interests
                : [],
            skills: Array.isArray(profile.skills)
                ? profile.skills
                : [],
        });

        const personalityResults = profile.personality_results || {};
        const traits = personalityResults.traits;
        const answers = personalityResults.answers;
        const description = personalityResults.description;

        setPersonality(
            Array.isArray(traits)
                ? traits.filter(
                    (item): item is string => typeof item === 'string'
                )
                : []
        );

        setPersonalityAnswers(
            answers &&
            typeof answers === 'object' &&
            !Array.isArray(answers)
                ? (answers as PersonalityAnswers)
                : {}
        );

        setPersonalityDescription(
            typeof description === 'string' ? description : ''
        );

        setHobbies(
            Array.isArray(profile.hobbies)
                ? profile.hobbies.join(', ')
                : profile.hobbies || ''
        );

        clearCVAnalysis();
        setSkillGapAssessment(null);

        try {
            const latestCV = await getLatestCV(token);

            if (latestCV.cv) {
                setCVAnalysis({
                    cvId: latestCV.cv.id,
                    filename: latestCV.cv.filename,
                    extractedData: latestCV.cv.extracted_data || {},
                    analysisResults: latestCV.cv.analysis_results || {},
                });
            }

            setSkillGapAssessment(
                latestCV.skill_gap_assessment || null
            );
        } catch {
            clearCVAnalysis();
            setSkillGapAssessment(null);
        }

        return {
            age: profile.age,
            gender,
            journey,
        };
    };

    const handleLogin = async () => {
        const cleanIdentifier = identifier.trim();

        if (!cleanIdentifier || !password) {
            setError(
                'Please enter your username or email address and password.'
            );
            return;
        }

        setError('');
        setLoading(true);

        try {
            // Authenticate the student.
            const loginResult = await loginStudent({
                identifier: cleanIdentifier,
                password,
            });

            // Load only this student's locally saved information.
            await loadAccount(loginResult.user.id);

            // Restore the authoritative backend profile and CV.
            const profileStatus = await restoreStudentProfile();

            if (
                profileStatus.age === null ||
                profileStatus.age === undefined ||
                !profileStatus.gender
            ) {
                router.replace('/onboarding/profile');
            } else if (!profileStatus.journey) {
                router.replace('/onboarding/journey');
            } else {
                router.replace('/(tabs)');
            }
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Login failed. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <AppBackground
            source={backgroundImage}
            style={styles.background}
            resizeMode="cover"
        >
            <View style={styles.overlay} />

            <KeyboardAvoidingView
                style={styles.container}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.topRow}>
                        <Pressable
                            style={styles.backButton}
                            onPress={() => router.back()}
                            hitSlop={8}
                        >
                            <Ionicons
                                name="arrow-back"
                                size={19}
                                color={COLORS.white}
                            />
                        </Pressable>

                        <View style={styles.secureLabel}>
                            <Ionicons
                                name="shield-checkmark-outline"
                                size={13}
                                color={COLORS.paleTeal}
                            />
                            <Text style={styles.secureText}>
                                SECURE ACCESS
                            </Text>
                        </View>
                    </View>

                    <View style={styles.brandSection}>
                        <View style={styles.logo}>
                            <Ionicons
                                name="bulb-outline"
                                size={30}
                                color={COLORS.onAccent}
                            />
                            <View style={styles.logoAccent} />
                        </View>

                        <Text style={styles.brand}>
                            CAREER INTELLIGENCE
                        </Text>

                        <Text style={styles.tagline}>
                            Discover your potential. Define your future.
                        </Text>
                    </View>

                    <View style={styles.formCard}>
                        <View style={styles.headingRow}>
                            <View style={styles.headingAccent} />
                            <Text style={styles.title}>
                                Welcome back.
                            </Text>
                        </View>

                        <Text style={styles.subtitle}>
                            Sign in to continue building your academic
                            and career journey.
                        </Text>

                        <View style={styles.form}>
                            <Text style={styles.label}>
                                USERNAME OR EMAIL ADDRESS
                            </Text>

                            <View style={styles.inputContainer}>
                                <Ionicons
                                    name="mail-outline"
                                    size={18}
                                    color={COLORS.tealLight}
                                />

                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter your username or email"
                                    placeholderTextColor="#8299A3"
                                    value={identifier}
                                    onChangeText={setIdentifier}
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    editable={!loading}
                                />
                            </View>

                            <Text style={styles.label}>
                                PASSWORD
                            </Text>

                            <View style={styles.inputContainer}>
                                <Ionicons
                                    name="lock-closed-outline"
                                    size={18}
                                    color={COLORS.tealLight}
                                />

                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter your password"
                                    placeholderTextColor="#8299A3"
                                    value={password}
                                    onChangeText={setPassword}
                                    secureTextEntry={!showPassword}
                                    autoCapitalize="none"
                                    editable={!loading}
                                    autoComplete="current-password"
                                />

                                <Pressable
                                    onPress={() =>
                                        setShowPassword(previous => !previous)
                                    }
                                    disabled={loading}
                                    hitSlop={8}
                                >
                                    <Ionicons
                                        name={
                                            showPassword
                                                ? 'eye-off-outline'
                                                : 'eye-outline'
                                        }
                                        size={19}
                                        color={COLORS.muted}
                                    />
                                </Pressable>
                            </View>

                            {error ? (
                                <View style={styles.errorContainer}>
                                    <Ionicons
                                        name="alert-circle-outline"
                                        size={18}
                                        color={COLORS.error}
                                    />
                                    <Text style={styles.errorText}>
                                        {error}
                                    </Text>
                                </View>
                            ) : null}

                            <Pressable
                                style={[
                                    styles.loginButton,
                                    loading && styles.disabledButton,
                                ]}
                                onPress={handleLogin}
                                disabled={loading}
                            >
                                {loading ? (
                                    <ActivityIndicator color={COLORS.onAccent} />
                                ) : (
                                    <>
                                        <Text style={styles.loginButtonText}>
                                            Sign In
                                        </Text>
                                        <Ionicons
                                            name="arrow-forward"
                                            size={18}
                                            color={COLORS.onAccent}
                                        />
                                    </>
                                )}
                            </Pressable>
                        </View>

                        <View style={styles.dividerRow}>
                            <View style={styles.divider} />
                            <Text style={styles.dividerText}>
                                NEW HERE?
                            </Text>
                            <View style={styles.divider} />
                        </View>

                        <Pressable
                            style={styles.createAccountButton}
                            onPress={() =>
                                router.replace('/auth/register')
                            }
                            disabled={loading}
                        >
                            <Text style={styles.createAccountText}>
                                Create an account
                            </Text>
                            <Ionicons
                                name="arrow-forward"
                                size={17}
                                color={COLORS.paleTeal}
                            />
                        </Pressable>
                    </View>

                    <View style={styles.footer}>
                        <Text style={styles.footerText}>
                            CAREER INTELLIGENCE
                        </Text>
                        <View style={styles.footerDot} />
                        <Text style={styles.footerText}>
                            YOUR FUTURE, IN FOCUS
                        </Text>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </AppBackground>
    );
}

const styles = StyleSheet.create({
    background: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    overlay: {
        ...StyleSheet.absoluteFill,
        backgroundColor: 'transparent',
    },
    container: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        paddingHorizontal: 23,
        paddingTop: 28,
        paddingBottom: 30,
    },
    topRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 28,
    },
    backButton: {
        width: 39,
        height: 39,
        borderRadius: 12,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: COLORS.border,
        alignItems: 'center',
        justifyContent: 'center',
    },
    secureLabel: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        borderWidth: 1,
        borderColor: COLORS.border,
        paddingHorizontal: 11,
        paddingVertical: 7,
    },
    secureText: {
        color: COLORS.paleTeal,
        fontSize: 8,
        fontWeight: '700',
        letterSpacing: 1,
    },
    brandSection: {
        alignItems: 'center',
        marginBottom: 25,
    },
    logo: {
        width: 59,
        height: 59,
        borderRadius: 19,
        backgroundColor: COLORS.teal,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 14,
        borderWidth: 1,
        borderColor: COLORS.tealLight,
    },
    logoAccent: {
        position: 'absolute',
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: COLORS.gold,
        top: 8,
        right: 8,
    },
    brand: {
        color: COLORS.paleTeal,
        fontSize: 11,
        fontWeight: '800',
        letterSpacing: 2.2,
    },
    tagline: {
        color: COLORS.muted,
        fontSize: 10,
        marginTop: 7,
        textAlign: 'center',
    },
    formCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 22,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: 20,
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.25,
        shadowRadius: 18,
        elevation: 8,
    },
    headingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    headingAccent: {
        width: 4,
        height: 28,
        borderRadius: 3,
        backgroundColor: COLORS.gold,
    },
    title: {
        color: COLORS.white,
        fontSize: 25,
        fontWeight: '800',
        letterSpacing: -0.5,
    },
    subtitle: {
        color: COLORS.muted,
        fontSize: 11,
        lineHeight: 18,
        marginTop: 9,
        marginBottom: 22,
    },
    form: {
        width: '100%',
    },
    label: {
        color: COLORS.paleTeal,
        fontSize: 9,
        fontWeight: '700',
        letterSpacing: 1,
        marginBottom: 8,
        marginTop: 15,
    },
    inputContainer: {
        minHeight: 52,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 12,
        paddingHorizontal: 13,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        backgroundColor: COLORS.input,
    },
    input: {
        flex: 1,
        minHeight: 50,
        color: COLORS.white,
        fontSize: 12,
        paddingVertical: 0,
    },
    errorContainer: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 8,
        backgroundColor: '#FDE5E3',
        borderWidth: 1,
        borderColor: '#F3C3BE',
        padding: 11,
        borderRadius: 10,
        marginTop: 14,
    },
    errorText: {
        flex: 1,
        color: COLORS.error,
        fontSize: 10,
        lineHeight: 16,
    },
    loginButton: {
        minHeight: 51,
        backgroundColor: COLORS.teal,
        borderRadius: 12,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 10,
        marginTop: 24,
    },
    disabledButton: {
        opacity: 0.6,
    },
    loginButtonText: {
        color: COLORS.onAccent,
        fontSize: 12,
        fontWeight: '800',
        letterSpacing: 0.4,
    },
    dividerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginTop: 22,
        marginBottom: 15,
    },
    divider: {
        flex: 1,
        height: 1,
        backgroundColor: COLORS.border,
    },
    dividerText: {
        color: COLORS.muted,
        fontSize: 8,
        fontWeight: '700',
        letterSpacing: 1.2,
    },
    createAccountButton: {
        minHeight: 45,
        borderRadius: 11,
        borderWidth: 1,
        borderColor: COLORS.teal,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: '#EEEAFD',
    },
    createAccountText: {
        color: COLORS.paleTeal,
        fontSize: 11,
        fontWeight: '700',
    },
    footer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        marginTop: 24,
    },
    footerText: {
        color: '#8A869A',
        fontSize: 7,
        fontWeight: '700',
        letterSpacing: 1,
    },
    footerDot: {
        width: 3,
        height: 3,
        borderRadius: 2,
        backgroundColor: COLORS.gold,
    },
});
