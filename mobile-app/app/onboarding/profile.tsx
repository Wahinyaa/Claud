
import React, { useState } from 'react';

import {
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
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

import {
    useOnboarding,
    GenderType,
} from '../../src/context/OnboardingContext';

import {
    getStoredToken,
    updateStudentProfile,
} from '../services/api';


const genderOptions: GenderType[] = [
    'male',
    'female',
    'other',
    'prefer-not-to-say',
];

export default function ProfileScreen() {
    const {
        name,
        age,
        gender,
        setName,
        setAge,
        setGender,
    } = useOnboarding();

    const [isSaving, setIsSaving] = useState(false);

    /*
     * NAME VALIDATION
     * Allows:
     * - A-Z / a-z
     * - spaces
     * - apostrophes
     * - hyphens
     *
     * Rejects:
     * - numbers
     * - emojis
     * - symbols
     */
    const isValidName = (value: string) => {
        const trimmed = value.trim();

        if (trimmed.length < 2) {
            return false;
        }

        return /^[\p{L}\p{M}' -]+$/u.test(trimmed);
    };

    /*
     * AGE VALIDATION
     * Must be a whole number between 13 and 100.
     */
    const numericAge = Number(age);

    const isValidAge =
        age.trim().length > 0 &&
        /^\d+$/.test(age.trim()) &&
        numericAge >= 13 &&
        numericAge <= 100;

    const isComplete =
        isValidName(name) &&
        isValidAge &&
        gender !== '';

    /*
     * NAME INPUT
     * Remove anything that is not:
     * - a letter
     * - a space
     * - an apostrophe
     * - a hyphen
     */
    const handleNameChange = (text: string) => {
        const filteredText = text.replace(/[^\p{L}\p{M}' -]/gu, '');

        setName(filteredText);
    };

    /*
     * AGE INPUT
     * Remove anything that is not a number.
     */
    const handleAgeChange = (text: string) => {
        const filteredText = text.replace(/\D/g, '');

        setAge(filteredText);
    };

    const getGenderLabel = (item: GenderType) => {
        switch (item) {
            case 'male':
                return 'Male';

            case 'female':
                return 'Female';

            case 'other':
                return 'Other';

            case 'prefer-not-to-say':
                return 'Prefer not to say';

            default:
                return '';
        }
    };

    /*
     * SAVE PROFILE AND CONTINUE
     */
    const handleContinue = async () => {
        if (!isComplete || isSaving) {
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
                full_name: name.trim(),
                age: numericAge,
                gender: gender,
            });

            router.push('/onboarding/journey');

        } catch (error) {
            Alert.alert(
                'Profile not saved',
                error instanceof Error
                    ? error.message
                    : 'Something went wrong. Please try again.'
            );
        } finally {
            setIsSaving(false);
        }
    };

    const reason = !name.trim()
        ? 'Enter your name to continue.'
        : !isValidName(name)
          ? 'Use letters only for your name.'
          : !age
            ? 'Enter your age to continue.'
            : !isValidAge
              ? 'Age must be between 13 and 100.'
              : !gender
                ? 'Choose your gender to continue.'
                : null;

    return (
        <AppBackground>
            <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
                <View style={styles.header}>
                    <StepHeader onBack={() => router.back()} progress={0.1} label="ABOUT YOU" />
                </View>

                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    <Photo photo="laptop-study" height={150} />
                    <View style={{ marginTop: 16 }}>
                        <Tag>ABOUT YOU</Tag>
                    </View>
                    <PageTitle>
                        Tell us <Accent>about you</Accent>
                    </PageTitle>
                    <Text style={styles.subtitle}>
                        This helps us personalise your career recommendations.
                    </Text>

                    <Card>
                        <Text style={styles.label}>What is your name?</Text>
                        <TextInput
                            value={name}
                            onChangeText={handleNameChange}
                            placeholder="Enter your name"
                            placeholderTextColor={theme.muted}
                            style={[styles.input, name.length > 0 && !isValidName(name) && styles.inputError]}
                            autoCapitalize="words"
                            autoCorrect={false}
                            keyboardType="default"
                            maxLength={80}
                        />
                        {name.length > 0 && !isValidName(name) && (
                            <Text style={styles.errorText}>Please enter a valid name using letters only.</Text>
                        )}

                        <Text style={[styles.label, styles.spaced]}>How old are you?</Text>
                        <TextInput
                            value={age}
                            onChangeText={handleAgeChange}
                            placeholder="Enter your age"
                            placeholderTextColor={theme.muted}
                            style={[styles.input, age.length > 0 && !isValidAge && styles.inputError]}
                            keyboardType="number-pad"
                            maxLength={3}
                        />
                        {age.length > 0 && !isValidAge && (
                            <Text style={styles.errorText}>Please enter an age between 13 and 100.</Text>
                        )}

                        <Text style={[styles.label, styles.spaced]}>What is your gender?</Text>
                        <View style={styles.optionsContainer}>
                            {genderOptions.map((item) => {
                                const selected = gender === item;
                                return (
                                    <Pressable
                                        key={item}
                                        onPress={() => setGender(item)}
                                        style={[styles.option, selected && styles.optionSelected]}
                                        accessibilityRole="radio"
                                        accessibilityState={{ selected }}
                                    >
                                        <Text style={[styles.optionText, selected && styles.optionTextSelected]}>
                                            {getGenderLabel(item)}
                                        </Text>
                                    </Pressable>
                                );
                            })}
                        </View>
                    </Card>
                </ScrollView>

                <StickyFooter reason={reason}>
                    <PrimaryButton
                        title={isSaving ? 'Saving…' : 'Continue'}
                        onPress={handleContinue}
                        disabled={!isComplete}
                        loading={isSaving}
                    />
                </StickyFooter>
            </SafeAreaView>
        </AppBackground>
    );
}

const styles = StyleSheet.create({
    header: { paddingHorizontal: 20 },
    scrollContent: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 24 },
    subtitle: { marginTop: 6, fontSize: 13, lineHeight: 20, color: theme.muted, fontFamily: font.regular },
    label: { fontSize: 13, color: theme.ink, fontFamily: font.semibold },
    spaced: { marginTop: 16 },
    input: {
        marginTop: 7,
        height: 50,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: theme.border,
        backgroundColor: theme.alt,
        paddingHorizontal: 14,
        fontSize: 14,
        color: theme.ink,
        fontFamily: font.regular,
    },
    inputError: { borderColor: theme.red },
    errorText: { marginTop: 5, fontSize: 11, color: theme.red, fontFamily: font.regular },
    optionsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
    option: {
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 13,
        borderWidth: 1,
        borderColor: theme.border,
        backgroundColor: theme.alt,
    },
    optionSelected: { backgroundColor: theme.primary, borderColor: theme.primary },
    optionText: { fontSize: 12.5, color: theme.body, fontFamily: font.medium },
    optionTextSelected: { color: '#FFFFFF' },
});
