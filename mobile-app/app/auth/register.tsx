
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
import { registerStudent } from '../services/api';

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

export default function RegisterScreen() {
    const router = useRouter();

    const { setName, loadAccount } = useOnboarding();

    const [fullName, setFullName] = useState('');
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleRegister = async () => {
        setError('');

        const cleanName = fullName.trim();
        const cleanUsername = username.trim().toLowerCase();
        const cleanEmail = email.trim().toLowerCase();

        if (!cleanName || !cleanUsername || !password || !confirmPassword) {
            setError(
                'Please complete your name, username and password fields.'
            );
            return;
        }

        if (!/^[a-zA-Z0-9._]{3,30}$/.test(cleanUsername)) {
            setError(
                'Username must be 3–30 characters and use only letters, numbers, dots or underscores.'
            );
            return;
        }

        if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
            setError(
                'Please enter a valid email address or leave it blank.'
            );
            return;
        }

        if (password.length < 8) {
            setError(
                'Your password must contain at least 8 characters.'
            );
            return;
        }

        if (password !== confirmPassword) {
            setError('Your passwords do not match.');
            return;
        }

        try {
            setLoading(true);

            const result = await registerStudent({
                full_name: cleanName,
                username: cleanUsername,
                email: cleanEmail,
                password,
                confirm_password: confirmPassword,
            });

            // Load a separate local record for the newly registered student.
            await loadAccount(result.user.id);

            // Set the student's name after account restoration.
            setName(result.user.full_name);

            router.replace('/onboarding/profile');
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Registration failed. Please try again.'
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
                                CREATE YOUR PROFILE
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
                            Your journey to a more informed future starts here.
                        </Text>
                    </View>

                    <View style={styles.formCard}>
                        <View style={styles.headingRow}>
                            <View style={styles.headingAccent} />
                            <Text style={styles.title}>
                                Create your account.
                            </Text>
                        </View>

                        <Text style={styles.subtitle}>
                            Set up your account to explore your strengths,
                            academic interests and career opportunities.
                        </Text>

                        <View style={styles.form}>
                            <Text style={styles.label}>
                                FULL NAME
                            </Text>

                            <View style={styles.inputContainer}>
                                <Ionicons
                                    name="person-outline"
                                    size={18}
                                    color={COLORS.tealLight}
                                />

                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter your full name"
                                    placeholderTextColor="#8299A3"
                                    value={fullName}
                                    onChangeText={setFullName}
                                    autoCapitalize="words"
                                    autoCorrect={false}
                                    editable={!loading}
                                    autoComplete="name"
                                />
                            </View>

                            <Text style={styles.label}>
                                USERNAME
                            </Text>

                            <View style={styles.inputContainer}>
                                <Ionicons
                                    name="at-outline"
                                    size={18}
                                    color={COLORS.tealLight}
                                />

                                <TextInput
                                    style={styles.input}
                                    placeholder="Choose a username"
                                    placeholderTextColor="#8299A3"
                                    value={username}
                                    onChangeText={setUsername}
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    editable={!loading}
                                />
                            </View>

                            <Text style={styles.label}>
                                EMAIL ADDRESS (OPTIONAL)
                            </Text>

                            <View style={styles.inputContainer}>
                                <Ionicons
                                    name="mail-outline"
                                    size={18}
                                    color={COLORS.tealLight}
                                />

                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter your email if you have one"
                                    placeholderTextColor="#8299A3"
                                    value={email}
                                    onChangeText={setEmail}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    editable={!loading}
                                    autoComplete="email"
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
                                    placeholder="At least 8 characters"
                                    placeholderTextColor="#8299A3"
                                    value={password}
                                    onChangeText={setPassword}
                                    secureTextEntry={!showPassword}
                                    autoCapitalize="none"
                                    editable={!loading}
                                    autoComplete="new-password"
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

                            <Text style={styles.passwordHint}>
                                Use at least 8 characters for your password.
                            </Text>

                            <Text style={styles.label}>
                                CONFIRM PASSWORD
                            </Text>

                            <View style={styles.inputContainer}>
                                <Ionicons
                                    name="shield-checkmark-outline"
                                    size={18}
                                    color={COLORS.tealLight}
                                />

                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter your password again"
                                    placeholderTextColor="#8299A3"
                                    value={confirmPassword}
                                    onChangeText={setConfirmPassword}
                                    secureTextEntry={!showConfirmPassword}
                                    autoCapitalize="none"
                                    editable={!loading}
                                    autoComplete="new-password"
                                />

                                <Pressable
                                    onPress={() =>
                                        setShowConfirmPassword(
                                            previous => !previous
                                        )
                                    }
                                    disabled={loading}
                                    hitSlop={8}
                                >
                                    <Ionicons
                                        name={
                                            showConfirmPassword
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
                                    styles.registerButton,
                                    loading && styles.disabledButton,
                                ]}
                                onPress={handleRegister}
                                disabled={loading}
                            >
                                {loading ? (
                                    <ActivityIndicator color={COLORS.onAccent} />
                                ) : (
                                    <>
                                        <Text style={styles.buttonText}>
                                            Create account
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
                                ALREADY REGISTERED?
                            </Text>
                            <View style={styles.divider} />
                        </View>

                        <Pressable
                            style={styles.loginButton}
                            onPress={() => router.replace('/auth/login')}
                            disabled={loading}
                        >
                            <Text style={styles.loginButtonText}>
                                Sign in to your account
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
        paddingHorizontal: 23,
        paddingTop: 25,
        paddingBottom: 28,
    },
    topRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 23,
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
        letterSpacing: 0.8,
    },
    brandSection: {
        alignItems: 'center',
        marginBottom: 21,
    },
    logo: {
        width: 55,
        height: 55,
        borderRadius: 18,
        backgroundColor: COLORS.teal,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
        borderWidth: 1,
        borderColor: COLORS.tealLight,
    },
    logoAccent: {
        position: 'absolute',
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: COLORS.gold,
        top: 7,
        right: 7,
    },
    brand: {
        color: COLORS.paleTeal,
        fontSize: 11,
        fontWeight: '800',
        letterSpacing: 2.2,
    },
    tagline: {
        color: COLORS.muted,
        fontSize: 9,
        marginTop: 6,
        textAlign: 'center',
    },
    formCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 22,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: 19,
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
        height: 27,
        borderRadius: 3,
        backgroundColor: COLORS.gold,
    },
    title: {
        color: COLORS.white,
        fontSize: 22,
        fontWeight: '800',
        letterSpacing: -0.4,
        flex: 1,
    },
    subtitle: {
        color: COLORS.muted,
        fontSize: 10,
        lineHeight: 17,
        marginTop: 8,
        marginBottom: 14,
    },
    form: {
        width: '100%',
    },
    label: {
        color: COLORS.paleTeal,
        fontSize: 9,
        fontWeight: '700',
        letterSpacing: 1,
        marginBottom: 7,
        marginTop: 13,
    },
    inputContainer: {
        minHeight: 49,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 12,
        paddingHorizontal: 12,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 9,
        backgroundColor: COLORS.input,
    },
    input: {
        flex: 1,
        minHeight: 47,
        color: COLORS.white,
        fontSize: 11,
        paddingVertical: 0,
    },
    passwordHint: {
        color: '#8A869A',
        fontSize: 8,
        marginTop: 6,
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
    registerButton: {
        minHeight: 50,
        backgroundColor: COLORS.teal,
        borderRadius: 12,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 10,
        marginTop: 21,
    },
    disabledButton: {
        opacity: 0.6,
    },
    buttonText: {
        color: COLORS.onAccent,
        fontSize: 11,
        fontWeight: '800',
        letterSpacing: 0.3,
    },
    dividerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginTop: 20,
        marginBottom: 13,
    },
    divider: {
        flex: 1,
        height: 1,
        backgroundColor: COLORS.border,
    },
    dividerText: {
        color: COLORS.muted,
        fontSize: 7,
        fontWeight: '700',
        letterSpacing: 0.9,
    },
    loginButton: {
        minHeight: 44,
        borderRadius: 11,
        borderWidth: 1,
        borderColor: COLORS.teal,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: '#EEEAFD',
    },
    loginButtonText: {
        color: COLORS.paleTeal,
        fontSize: 10,
        fontWeight: '700',
    },
    footer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        marginTop: 20,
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
