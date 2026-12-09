// Light design system used across the app (matches the interactive demo).

export const theme = {
    bg: '#F5F3FA',
    card: '#FFFFFF',
    ink: '#1E1B2E',
    body: '#4C4860',
    muted: '#8A869A',
    border: '#ECE9F3',
    alt: '#F7F6FB',
    primary: '#5B47E0',
    primarySoft: '#EEEAFD',
    accent: '#22A9A2',
    accentSoft: '#E2F5F3',
    gold: '#F2A900',
    goldSoft: '#FFF4DA',
    red: '#E0574A',
    redSoft: '#FDE5E3',
    good: '#14855F',
    goodSoft: '#E2F6EF',
    warn: '#B46514',
    warnSoft: '#FDEEDC',
    navy: '#0E1440',
    navy2: '#2B1F86',
    onDark: '#FFFFFF',
    onDarkMuted: '#CFCBF2',
} as const;

export const gradients = {
    cta: ['#4B3BD6', '#6B55EA', '#22A9A2'] as const,
    hero: ['#0E1440', '#2B1F86'] as const,
    progress: ['#5B47E0', '#22A9A2'] as const,
};

export const shadow = {
    card: {
        shadowColor: '#2B1F86',
        shadowOpacity: 0.12,
        shadowRadius: 16,
        shadowOffset: { width: 0, height: 8 },
        elevation: 3,
    },
    soft: {
        shadowColor: '#2B1F86',
        shadowOpacity: 0.1,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 3 },
        elevation: 2,
    },
};

export const font = {
    regular: 'Poppins_400Regular',
    medium: 'Poppins_500Medium',
    semibold: 'Poppins_600SemiBold',
    bold: 'Poppins_700Bold',
};
