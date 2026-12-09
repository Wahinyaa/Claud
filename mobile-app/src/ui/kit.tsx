// Shared building blocks for the light design.

import React from 'react';
import {
    Pressable,
    StyleProp,
    StyleSheet,
    Text,
    View,
    ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { SvgXml } from 'react-native-svg';

import { ART, ArtName } from './art';
import { font, gradients, shadow, theme } from './theme';

/** Light page background with two soft colour glows (replaces dark wallpapers). */
export function AppBackground({
    style,
    children,
}: {
    style?: StyleProp<ViewStyle>;
    children?: React.ReactNode;
    // Accept and ignore the old ImageBackground props.
    source?: unknown;
    resizeMode?: unknown;
    imageStyle?: unknown;
}) {
    return (
        <View style={[styles.background, style]}>
            <View pointerEvents="none" style={[styles.glow, styles.glowTop]} />
            <View pointerEvents="none" style={[styles.glow, styles.glowBottom]} />
            {children}
        </View>
    );
}

/** A rounded illustration card. */
export function Illustration({
    name,
    height = 130,
    rounded = true,
    style,
}: {
    name: ArtName;
    height?: number;
    rounded?: boolean;
    style?: StyleProp<ViewStyle>;
}) {
    const xml = React.useMemo(() => ART[name](), [name]);
    return (
        <View style={[{ height }, rounded && styles.illustration, style]}>
            <SvgXml xml={xml} width="100%" height="100%" />
        </View>
    );
}

/** Back button + gradient progress bar + "2/5" counter. */
export function StepHeader({
    onBack,
    progress,
    label,
    step,
    right,
}: {
    onBack?: () => void;
    progress?: number;
    label?: string;
    step?: string;
    right?: React.ReactNode;
}) {
    return (
        <View style={styles.stepHeader}>
            {onBack ? (
                <Pressable
                    onPress={onBack}
                    style={({ pressed }) => [styles.square, pressed && styles.pressed]}
                    accessibilityRole="button"
                    accessibilityLabel="Go back"
                    hitSlop={6}
                >
                    <Ionicons name="chevron-back" size={20} color={theme.ink} />
                </Pressable>
            ) : null}
            <View style={{ flex: 1 }}>
                {progress !== undefined ? (
                    <View style={styles.track}>
                        <LinearGradient
                            colors={gradients.progress}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={[styles.trackFill, { width: `${Math.round(progress * 100)}%` }]}
                        />
                    </View>
                ) : null}
                {label ? <Text style={styles.stepLabel}>{label}</Text> : null}
            </View>
            {step ? (
                <View style={styles.stepPill}>
                    <Text style={styles.stepPillText}>{step}</Text>
                </View>
            ) : null}
            {right}
        </View>
    );
}

export function Tag({ children }: { children: React.ReactNode }) {
    return (
        <View style={styles.tag}>
            <Text style={styles.tagText}>{children}</Text>
        </View>
    );
}

/** Big page title; text inside <Accent> is coloured. */
export function PageTitle({ children, size = 26 }: { children: React.ReactNode; size?: number }) {
    return <Text style={[styles.title, { fontSize: size, lineHeight: size * 1.27 }]}>{children}</Text>;
}
export function Accent({ children }: { children: React.ReactNode }) {
    return <Text style={{ color: theme.primary }}>{children}</Text>;
}

/** Gradient call-to-action button with a white arrow circle. */
export function PrimaryButton({
    title,
    onPress,
    disabled,
    loading,
    style,
}: {
    title: string;
    onPress: () => void;
    disabled?: boolean;
    loading?: boolean;
    style?: StyleProp<ViewStyle>;
}) {
    const off = disabled || loading;
    return (
        <Pressable
            onPress={onPress}
            disabled={off}
            style={({ pressed }) => [styles.ctaWrap, pressed && !off && styles.pressed, style]}
            accessibilityRole="button"
            accessibilityState={{ disabled: off }}
        >
            <LinearGradient
                colors={off ? ['#C9C5D8', '#C9C5D8'] : gradients.cta}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.cta}
            >
                <Text style={styles.ctaText}>{loading ? 'Please wait…' : title}</Text>
                <View style={styles.ctaArrow}>
                    <Ionicons name="arrow-forward" size={18} color={off ? '#A9A4BC' : theme.primary} />
                </View>
            </LinearGradient>
        </Pressable>
    );
}

/**
 * Bottom bar that stays on screen (outside the ScrollView), so the learner
 * never has to scroll to find Continue. Shows why it is disabled.
 */
export function StickyFooter({
    reason,
    children,
}: {
    reason?: string | null;
    children: React.ReactNode;
}) {
    return (
        <View style={styles.footer}>
            {reason ? (
                <View style={styles.reason}>
                    <Ionicons name="information-circle-outline" size={15} color="#8A5A00" />
                    <Text style={styles.reasonText}>{reason}</Text>
                </View>
            ) : null}
            {children}
        </View>
    );
}

export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
    return <View style={[styles.card, style]}>{children}</View>;
}

/** Dark navy feature card with the "path" illustration behind it. */
export function HeroCard({
    children,
    style,
    art = 'rec',
}: {
    children: React.ReactNode;
    style?: StyleProp<ViewStyle>;
    art?: ArtName | null;
}) {
    const xml = React.useMemo(() => (art ? ART[art]() : null), [art]);
    return (
        <LinearGradient colors={gradients.hero} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.hero, style]}>
            {xml ? (
                <View pointerEvents="none" style={styles.heroArt}>
                    <SvgXml xml={xml} width="100%" height="100%" />
                </View>
            ) : null}
            {children}
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    background: { flex: 1, backgroundColor: theme.bg, overflow: 'hidden' },
    glow: { position: 'absolute', width: 320, height: 320, borderRadius: 160 },
    glowTop: { top: -140, right: -120, backgroundColor: 'rgba(91,71,224,0.10)' },
    glowBottom: { bottom: -160, left: -140, backgroundColor: 'rgba(34,169,162,0.10)' },
    illustration: { borderRadius: 24, overflow: 'hidden', ...shadow.soft, backgroundColor: theme.card },

    stepHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
    square: {
        width: 42,
        height: 42,
        borderRadius: 14,
        backgroundColor: theme.card,
        alignItems: 'center',
        justifyContent: 'center',
        ...shadow.soft,
    },
    pressed: { transform: [{ scale: 0.97 }], opacity: 0.9 },
    track: { height: 6, borderRadius: 6, backgroundColor: '#E4E0F2', overflow: 'hidden' },
    trackFill: { height: '100%', borderRadius: 6 },
    stepLabel: { marginTop: 5, fontSize: 9, letterSpacing: 0.8, color: theme.muted, fontFamily: font.semibold },
    stepPill: { backgroundColor: theme.primarySoft, borderRadius: 10, paddingHorizontal: 9, paddingVertical: 6 },
    stepPillText: { color: theme.primary, fontSize: 11, fontFamily: font.semibold },

    tag: {
        alignSelf: 'flex-start',
        backgroundColor: theme.primarySoft,
        borderRadius: 999,
        paddingHorizontal: 10,
        paddingVertical: 4,
    },
    tagText: { color: theme.primary, fontSize: 9.5, letterSpacing: 1.2, fontFamily: font.semibold },
    title: { color: theme.ink, fontFamily: font.bold, marginTop: 10, letterSpacing: -0.3 },

    ctaWrap: { borderRadius: 18, overflow: 'hidden', ...shadow.card },
    cta: {
        height: 56,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingLeft: 20,
        paddingRight: 7,
    },
    ctaText: { color: '#FFFFFF', fontSize: 14, fontFamily: font.semibold },
    ctaArrow: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#FFFFFF',
        alignItems: 'center',
        justifyContent: 'center',
    },

    footer: {
        paddingHorizontal: 20,
        paddingTop: 10,
        paddingBottom: 14,
        backgroundColor: 'rgba(245,243,250,0.96)',
        borderTopWidth: 1,
        borderTopColor: theme.border,
    },
    reason: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: theme.goldSoft,
        borderRadius: 12,
        paddingHorizontal: 11,
        paddingVertical: 8,
        marginBottom: 8,
    },
    reasonText: { flex: 1, color: '#8A5A00', fontSize: 11, lineHeight: 16, fontFamily: font.regular },

    card: {
        backgroundColor: theme.card,
        borderRadius: 22,
        padding: 16,
        marginTop: 14,
        ...shadow.card,
    },
    hero: { borderRadius: 24, padding: 20, overflow: 'hidden', ...shadow.card },
    heroArt: { position: 'absolute', right: -40, top: 0, bottom: 0, width: '62%', opacity: 0.5 },
});
