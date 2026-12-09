/**
 * Shared design tokens for Career Intelligence.
 * Built from the welcome screen's brand colours (purple, teal, navy) so
 * every screen reads as one app.
 */

export const palette = {
    // Brand
    primary: '#6247D5',
    primaryDark: '#4B34B8',
    primarySoft: '#EEEAFD',
    accent: '#2BB3AC',
    accentSoft: '#E3F6F4',

    // Dark backdrop (welcome, headers)
    night: '#070D26',
    nightRaised: '#121A3A',
    nightBorder: 'rgba(164, 137, 255, 0.28)',
    onNight: '#FFFFFF',
    onNightMuted: '#B9BCD0',
    lavender: '#B8A7FF',

    // Light surfaces (cards, forms)
    canvas: '#F4F3FA',
    surface: '#FFFFFF',
    surfaceAlt: '#F6F5FB',
    border: '#E4E1EE',

    // Text on light
    ink: '#1E1B2E',
    body: '#4C4860',
    muted: '#8A869A',

    // Status
    success: '#22A06B',
    successSoft: '#E5F6EE',
    warning: '#C98A1B',
    warningSoft: '#FBF1DD',
    danger: '#D64545',
    dangerSoft: '#FBE7E7',
} as const;

export const radius = {
    sm: 10,
    md: 14,
    lg: 20,
    pill: 999,
} as const;

export const gradients = {
    brand: ['#5148E8', '#7957E8', '#42B8B2'] as const,
    night: ['#0B1438', '#070D26'] as const,
};

export const type = {
    regular: 'Poppins_400Regular',
    medium: 'Poppins_500Medium',
    semibold: 'Poppins_600SemiBold',
    bold: 'Poppins_700Bold',
} as const;
