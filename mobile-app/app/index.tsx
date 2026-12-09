import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppBackground, PrimaryButton, StickyFooter, Tag } from '../src/ui/kit';
import { Photo, PhotoBanner } from '../src/ui/photo';
import { PhotoName } from '../src/ui/photos';
import { font, shadow, theme } from '../src/ui/theme';

const TILES: { photo: PhotoName; title: string; subtitle: string }[] = [
    { photo: 'campus', title: 'Universities', subtitle: 'Public & private' },
    { photo: 'engineering', title: 'TVETs', subtitle: 'Polytechnics · TVCs' },
    { photo: 'healthcare', title: 'Colleges', subtitle: 'KMTC · TTCs' },
    { photo: 'graduates-group', title: 'Graduates', subtitle: 'Career readiness' },
];

const FEATURES: { icon: keyof typeof Ionicons.glyphMap; title: string; text: string }[] = [
    {
        icon: 'compass-outline',
        title: 'Discover where you belong',
        text: 'CBC levels and KCSE grades matched to courses',
    },
    {
        icon: 'school-outline',
        title: 'See where to study',
        text: 'Universities, TVETs and colleges, and whether you qualify',
    },
    {
        icon: 'trending-up-outline',
        title: 'Get employment-ready',
        text: 'CV checks, skill gaps and a readiness score',
    },
];

export default function WelcomeScreen() {
    return (
        <AppBackground>
            <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.content}
                >
                    <PhotoBanner
                        photo="graduate-hero"
                        tag="YOUR FUTURE STARTS HERE"
                        title="Find the course that fits you"
                        subtitle="CBC & KCSE results matched to Kenyan courses"
                        cta="Get started"
                        onPress={() => router.push('/auth/register')}
                        height={230}
                    />

                    <View style={{ marginTop: 18 }}>
                        <Tag>● CAREER GUIDANCE · KENYA</Tag>
                    </View>
                    <Text style={styles.title}>
                        Career <Text style={{ color: theme.primary }}>Intelligence</Text> &{' '}
                        <Text style={{ color: theme.accent }}>Employability Readiness</Text>
                    </Text>
                    <Text style={styles.description}>
                        Discover your strengths, explore Kenyan pathways and prepare
                        for the world of work.
                    </Text>

                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.tiles}
                        style={styles.tilesScroller}
                    >
                        {TILES.map((tile) => (
                            <View key={tile.title} style={styles.tile}>
                                <Photo photo={tile.photo} height={78} radius={14} style={styles.tileArt} />
                                <Text style={styles.tileTitle}>{tile.title}</Text>
                                <Text style={styles.tileSubtitle}>{tile.subtitle}</Text>
                            </View>
                        ))}
                    </ScrollView>

                    <Text style={styles.section}>What awaits you</Text>
                    {FEATURES.map((feature) => (
                        <View key={feature.title} style={styles.feature}>
                            <View style={styles.featureIcon}>
                                <Ionicons name={feature.icon} size={19} color={theme.primary} />
                            </View>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.featureTitle}>{feature.title}</Text>
                                <Text style={styles.featureText}>{feature.text}</Text>
                            </View>
                        </View>
                    ))}
                </ScrollView>

                <StickyFooter>
                    <PrimaryButton
                        title="Get started"
                        onPress={() => router.push('/auth/register')}
                    />
                    <Pressable
                        onPress={() => router.push('/auth/login')}
                        style={styles.accountButton}
                        accessibilityRole="button"
                    >
                        <Text style={styles.accountText}>
                            I already have an account · <Text style={styles.accountLink}>Log in</Text>
                        </Text>
                    </Pressable>
                </StickyFooter>
            </SafeAreaView>
        </AppBackground>
    );
}

const styles = StyleSheet.create({
    content: { paddingHorizontal: 18, paddingTop: 10, paddingBottom: 20 },
    title: {
        marginTop: 10,
        fontSize: 26,
        lineHeight: 33,
        color: theme.ink,
        fontFamily: font.bold,
        letterSpacing: -0.3,
    },
    description: {
        marginTop: 6,
        fontSize: 13,
        lineHeight: 20,
        color: theme.muted,
        fontFamily: font.regular,
    },
    tilesScroller: { marginHorizontal: -18, marginTop: 16 },
    tiles: { paddingHorizontal: 18, gap: 12, paddingBottom: 8 },
    tile: {
        width: 128,
        backgroundColor: theme.card,
        borderRadius: 20,
        padding: 10,
        alignItems: 'center',
        ...shadow.soft,
    },
    tileArt: { width: '100%', borderRadius: 14, overflow: 'hidden' },
    tileTitle: { marginTop: 8, fontSize: 12, color: theme.ink, fontFamily: font.semibold },
    tileSubtitle: { fontSize: 9.5, color: theme.muted, fontFamily: font.regular },
    section: { marginTop: 18, fontSize: 16, color: theme.ink, fontFamily: font.semibold },
    feature: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        backgroundColor: theme.card,
        borderRadius: 18,
        padding: 13,
        marginTop: 10,
        ...shadow.soft,
    },
    featureIcon: {
        width: 40,
        height: 40,
        borderRadius: 13,
        backgroundColor: theme.primarySoft,
        alignItems: 'center',
        justifyContent: 'center',
    },
    featureTitle: { fontSize: 13, color: theme.ink, fontFamily: font.semibold },
    featureText: { fontSize: 11, color: theme.muted, lineHeight: 16, fontFamily: font.regular },
    accountButton: { alignItems: 'center', paddingTop: 12 },
    accountText: { fontSize: 12, color: theme.muted, fontFamily: font.regular },
    accountLink: { color: theme.primary, fontFamily: font.semibold },
});
