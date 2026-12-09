// Photo-based building blocks: banner, category circle, card and thumbnail.

import React from 'react';
import {
    Image,
    ImageBackground,
    Pressable,
    StyleProp,
    StyleSheet,
    Text,
    View,
    ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

import { PHOTOS, PhotoName } from './photos';
import { font, shadow, theme } from './theme';

/** Large promo banner: photo with a dark fade on the left and text on top. */
export function PhotoBanner({
    photo,
    tag,
    title,
    subtitle,
    cta,
    onPress,
    height = 200,
    style,
}: {
    photo: PhotoName;
    tag?: string;
    title: string;
    subtitle?: string;
    cta?: string;
    onPress?: () => void;
    height?: number;
    style?: StyleProp<ViewStyle>;
}) {
    return (
        <Pressable
            onPress={onPress}
            disabled={!onPress}
            style={({ pressed }) => [styles.bannerWrap, { height }, pressed && styles.pressed, style]}
            accessibilityRole={onPress ? 'button' : undefined}
        >
            <ImageBackground source={PHOTOS[photo]} style={styles.fill} imageStyle={styles.bannerImage} resizeMode="cover">
                <LinearGradient
                    colors={['rgba(14,20,64,0.92)', 'rgba(30,22,110,0.62)', 'rgba(14,20,64,0.05)']}
                    locations={[0, 0.5, 1]}
                    start={{ x: 0, y: 0.5 }}
                    end={{ x: 1, y: 0.5 }}
                    style={styles.bannerFade}
                >
                    {tag ? (
                        <View style={styles.bannerTag}>
                            <Text style={styles.bannerTagText}>{tag}</Text>
                        </View>
                    ) : null}
                    <Text style={styles.bannerTitle} numberOfLines={3}>
                        {title}
                    </Text>
                    {subtitle ? (
                        <Text style={styles.bannerSubtitle} numberOfLines={2}>
                            {subtitle}
                        </Text>
                    ) : null}
                    {cta ? (
                        <View style={styles.bannerCta}>
                            <Text style={styles.bannerCtaText} numberOfLines={1}>{cta}</Text>
                            <View style={styles.bannerCtaArrow}>
                                <Ionicons name="arrow-forward" size={13} color={theme.primary} />
                            </View>
                        </View>
                    ) : null}
                </LinearGradient>
            </ImageBackground>
        </Pressable>
    );
}

/** Round photo with a label underneath (category row). */
export function PhotoCircle({
    photo,
    label,
    selected,
    onPress,
    size = 62,
}: {
    photo: PhotoName;
    label: string;
    selected?: boolean;
    onPress?: () => void;
    size?: number;
}) {
    return (
        <Pressable
            onPress={onPress}
            style={({ pressed }) => [styles.circleItem, { width: size + 16 }, pressed && styles.pressed]}
            accessibilityRole="radio"
            accessibilityState={{ selected: !!selected }}
        >
            <View
                style={[
                    styles.circleRing,
                    { width: size + 6, height: size + 6, borderRadius: (size + 6) / 2 },
                    selected && styles.circleRingOn,
                ]}
            >
                <Image
                    source={PHOTOS[photo]}
                    style={{ width: size, height: size, borderRadius: size / 2 }}
                    resizeMode="cover"
                />
            </View>
            <Text style={[styles.circleLabel, selected && styles.circleLabelOn]} numberOfLines={2}>
                {label}
            </Text>
        </Pressable>
    );
}

type BadgeTone = 'primary' | 'gold' | 'red' | 'good';
const BADGE: Record<BadgeTone, string> = {
    primary: theme.primary,
    gold: theme.gold,
    red: theme.red,
    good: theme.good,
};

/** Card with a photo on top, a coloured badge, title and details. */
export function PhotoCard({
    photo,
    badge,
    badgeTone = 'primary',
    title,
    subtitle,
    meta,
    onPress,
    width = 158,
}: {
    photo: PhotoName;
    badge?: string;
    badgeTone?: BadgeTone;
    title: string;
    subtitle?: string;
    meta?: string;
    onPress?: () => void;
    width?: number;
}) {
    return (
        <Pressable
            onPress={onPress}
            style={({ pressed }) => [styles.card, { width }, pressed && styles.pressed]}
            accessibilityRole="button"
        >
            <View>
                <Image source={PHOTOS[photo]} style={styles.cardImage} resizeMode="cover" />
                {badge ? (
                    <View style={[styles.cardBadge, { backgroundColor: BADGE[badgeTone] }]}>
                        <Text style={styles.cardBadgeText}>{badge}</Text>
                    </View>
                ) : null}
            </View>
            <View style={styles.cardBody}>
                <Text style={styles.cardTitle} numberOfLines={2}>
                    {title}
                </Text>
                {subtitle ? (
                    <Text style={styles.cardSubtitle} numberOfLines={1}>
                        {subtitle}
                    </Text>
                ) : null}
                <View style={styles.cardFooter}>
                    <Text style={styles.cardMeta} numberOfLines={1}>
                        {meta ?? ''}
                    </Text>
                    <View style={styles.cardPlus}>
                        <Ionicons name="arrow-forward" size={14} color="#FFFFFF" />
                    </View>
                </View>
            </View>
        </Pressable>
    );
}

/** Plain rounded photo (header image or thumbnail). */
export function Photo({
    photo,
    height = 140,
    radius = 22,
    style,
    children,
}: {
    photo: PhotoName;
    height?: number;
    radius?: number;
    style?: StyleProp<ViewStyle>;
    children?: React.ReactNode;
}) {
    return (
        <View style={[{ height, borderRadius: radius, overflow: 'hidden', backgroundColor: theme.primarySoft }, style]}>
            <Image source={PHOTOS[photo]} style={styles.fill} resizeMode="cover" />
            {children}
        </View>
    );
}

const styles = StyleSheet.create({
    fill: { width: '100%', height: '100%' },
    pressed: { transform: [{ scale: 0.98 }], opacity: 0.95 },
    bannerWrap: { borderRadius: 24, overflow: 'hidden', backgroundColor: theme.navy, ...shadow.card },
    bannerImage: { borderRadius: 24 },
    bannerFade: { flex: 1, padding: 18, justifyContent: 'center', paddingRight: '30%' },
    bannerTag: {
        alignSelf: 'flex-start',
        backgroundColor: 'rgba(255,255,255,0.18)',
        borderRadius: 999,
        paddingHorizontal: 10,
        paddingVertical: 4,
        marginBottom: 8,
    },
    bannerTagText: { color: '#FFFFFF', fontSize: 9.5, letterSpacing: 0.8, fontFamily: font.semibold },
    bannerTitle: { color: '#FFFFFF', fontSize: 21, lineHeight: 26, fontFamily: font.bold },
    bannerSubtitle: { color: theme.onDarkMuted, fontSize: 11.5, lineHeight: 16, marginTop: 5, fontFamily: font.regular },
    bannerCta: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        alignSelf: 'flex-start',
        marginTop: 12,
        backgroundColor: theme.primary,
        borderRadius: 999,
        paddingLeft: 14,
        paddingRight: 5,
        paddingVertical: 5,
    },
    bannerCtaText: { color: '#FFFFFF', fontSize: 12, fontFamily: font.semibold },
    bannerCtaArrow: {
        width: 22,
        height: 22,
        borderRadius: 11,
        backgroundColor: '#FFFFFF',
        alignItems: 'center',
        justifyContent: 'center',
    },
    circleItem: { alignItems: 'center' },
    circleRing: {
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2.5,
        borderColor: 'transparent',
        backgroundColor: theme.card,
        ...shadow.soft,
    },
    circleRingOn: { borderColor: theme.primary },
    circleLabel: { marginTop: 6, fontSize: 10.5, lineHeight: 13, textAlign: 'center', color: theme.body, fontFamily: font.medium },
    circleLabelOn: { color: theme.primary, fontFamily: font.semibold },
    card: { backgroundColor: theme.card, borderRadius: 20, overflow: 'hidden', ...shadow.soft },
    cardImage: { width: '100%', height: 104 },
    cardBadge: { position: 'absolute', top: 8, left: 8, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 },
    cardBadgeText: { color: '#FFFFFF', fontSize: 9, letterSpacing: 0.4, fontFamily: font.bold },
    cardBody: { padding: 11 },
    cardTitle: { fontSize: 12.5, lineHeight: 16, color: theme.ink, fontFamily: font.semibold, minHeight: 32 },
    cardSubtitle: { fontSize: 10, color: theme.muted, marginTop: 2, fontFamily: font.regular },
    cardFooter: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
    cardMeta: { flex: 1, fontSize: 11, color: theme.primary, fontFamily: font.semibold },
    cardPlus: {
        width: 26,
        height: 26,
        borderRadius: 13,
        backgroundColor: theme.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
