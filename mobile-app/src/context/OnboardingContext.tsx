
import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
} from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { getStoredUserId } from '../../app/services/api';

export type JourneyType =
    | 'after-cbc'
    | 'after-kcse'
    | 'university'
    | 'graduate';

export type GenderType =
    | 'male'
    | 'female'
    | 'other'
    | 'prefer-not-to-say'
    | '';

export type QualificationType =
    | 'kcse'
    | 'degree'
    | 'higher-diploma'
    | 'diploma'
    | 'craft-certificate'
    | 'artisan-certificate'
    | 'short-course'
    | 'certificate'
    | 'retake-artisan'
    | '';

export type PersonalityAnswers = Record<string, string[]>;

export interface AcademicData {
    kcseGrade?: string;
    interestArea?: string;
    math?: string;
    english?: string;
    science?: string;
    communication?: string;
    leadership?: string;
    problemSolving?: string;
    currentCourse?: string;
    completedCourse?: string;
    yearOfStudy?: string;
    degreeClassification?: string;
    qualification?: QualificationType;
    subjects?: Record<string, string>;
    grades?: Record<string, string>;
    /** KCSE: subject id → letter grade (A … E) as on the certificate. */
    kcseSubjectGrades?: Record<string, string>;
    /** KCSE: mean grade as printed on the certificate (optional override). */
    kcseMeanGrade?: string;
    /** CBC Junior School: learning area id → KJSEA level (EE1 … BE2). */
    cbcLevels?: Record<string, string>;
    /** CBC: chosen Senior School pathway. */
    seniorPathway?: string;
    cluster?: string;
    interests?: string[];
    skills?: string[];
    [key: string]: unknown;
}

export interface CVAnalysisData {
    cvId: string;
    filename: string;
    extractedData: Record<string, unknown>;
    analysisResults: Record<string, unknown>;
}

export interface CareerRecommendationData {
    recommended_career: string;
    model_prediction: string;
    cv_evidence_assessment?: Record<string, unknown>;
    recommendation_method?: string;
    interpretation_note?: string;
}

interface PersistedOnboardingData {
    name: string;
    age: string;
    gender: GenderType;
    journey: JourneyType | null;
    qualification: QualificationType;
    course: string;
    yearOfStudy: string;
    kcseGrade: string;
    academic: AcademicData;
    personality: string[];
    personalityAnswers: PersonalityAnswers;
    personalityDescription: string;
    hobbies: string;
    cvId: string | null;
    cvFilename: string | null;
    cvExtractedData: Record<string, unknown> | null;
    cvAnalysisResults: Record<string, unknown> | null;
    recommendedCourse: string | null;
    careerRecommendationDetails: CareerRecommendationData | null;
    skillGapAssessment: Record<string, unknown> | null;
}

interface OnboardingContextType {
    name: string;
    age: string;
    gender: GenderType;
    setName: (value: string) => void;
    setAge: (value: string) => void;
    setGender: (value: GenderType) => void;

    journey: JourneyType | null;
    setJourney: (value: JourneyType) => void;

    qualification: QualificationType;
    course: string;
    yearOfStudy: string;
    kcseGrade: string;
    academic: AcademicData;

    setQualification: (value: QualificationType) => void;
    setCourse: (value: string) => void;
    setYearOfStudy: (value: string) => void;
    setKcseGrade: (value: string) => void;
    setAcademic: React.Dispatch<React.SetStateAction<AcademicData>>;

    personality: string[];
    personalityAnswers: PersonalityAnswers;
    personalityDescription: string;
    hobbies: string;

    setPersonality: (value: string[]) => void;
    setPersonalityAnswers: (value: PersonalityAnswers) => void;
    setPersonalityDescription: (value: string) => void;
    setHobbies: (value: string) => void;

    cvId: string | null;
    cvFilename: string | null;
    cvExtractedData: Record<string, unknown> | null;
    cvAnalysisResults: Record<string, unknown> | null;
    setCVAnalysis: (value: CVAnalysisData) => void;
    clearCVAnalysis: () => void;

    recommendedCourse: string | null;
    recommendedCareer: string | null;
    careerRecommendationDetails: CareerRecommendationData | null;
    skillGapAssessment: Record<string, unknown> | null;

    setRecommendedCourse: (value: string | null) => void;
    setCareerRecommendation: (
        value: CareerRecommendationData | null
    ) => void;
    setSkillGapAssessment: (
        value: Record<string, unknown> | null
    ) => void;
    clearRecommendations: () => void;

    resetOnboarding: () => void;
    loadAccount: (userId: number | string) => Promise<void>;
    deactivateAccount: () => void;
    isHydrated: boolean;
}

const STORAGE_PREFIX = '@career_intelligence_onboarding_v1_';

const OnboardingContext = createContext<
    OnboardingContextType | undefined
>(undefined);

export function OnboardingProvider({
    children,
}: {
    children: React.ReactNode;
}) {
    const [name, setName] = useState('');
    const [age, setAge] = useState('');
    const [gender, setGender] = useState<GenderType>('');
    const [journey, setJourney] = useState<JourneyType | null>(null);

    const [qualification, setQualificationState] =
        useState<QualificationType>('');

    const [course, setCourseState] = useState('');
    const [yearOfStudy, setYearOfStudyState] = useState('');
    const [kcseGrade, setKcseGradeState] = useState('');

    const [academic, setAcademic] = useState<AcademicData>({});

    const [personality, setPersonality] = useState<string[]>([]);
    const [personalityAnswers, setPersonalityAnswers] =
        useState<PersonalityAnswers>({});
    const [personalityDescription, setPersonalityDescription] =
        useState('');
    const [hobbies, setHobbies] = useState('');

    const [cvId, setCvId] = useState<string | null>(null);
    const [cvFilename, setCvFilename] = useState<string | null>(null);
    const [cvExtractedData, setCvExtractedData] =
        useState<Record<string, unknown> | null>(null);
    const [cvAnalysisResults, setCvAnalysisResults] =
        useState<Record<string, unknown> | null>(null);

    const [recommendedCourse, setRecommendedCourse] =
        useState<string | null>(null);
    const [careerRecommendationDetails, setCareerRecommendationDetails] =
        useState<CareerRecommendationData | null>(null);
    const [skillGapAssessmentState, setSkillGapAssessmentState] =
        useState<Record<string, unknown> | null>(null);

    const [activeUserId, setActiveUserId] = useState<string | null>(null);
    const [isHydrated, setIsHydrated] = useState(false);

    const resetState = useCallback(() => {
        setName('');
        setAge('');
        setGender('');
        setJourney(null);

        setQualificationState('');
        setCourseState('');
        setYearOfStudyState('');
        setKcseGradeState('');
        setAcademic({});

        setPersonality([]);
        setPersonalityAnswers({});
        setPersonalityDescription('');
        setHobbies('');

        setCvId(null);
        setCvFilename(null);
        setCvExtractedData(null);
        setCvAnalysisResults(null);

        setRecommendedCourse(null);
        setCareerRecommendationDetails(null);
        setSkillGapAssessmentState(null);
    }, []);

    const loadAccount = useCallback(async (userId: number | string) => {
        const normalizedId = String(userId).trim();

        if (!normalizedId) {
            throw new Error('A valid account ID is required.');
        }

        // Prevent the previous account from being written to the new key.
        setIsHydrated(false);
        resetState();
        setActiveUserId(normalizedId);

        try {
            const storageKey = `${STORAGE_PREFIX}${normalizedId}`;
            const storedData = await AsyncStorage.getItem(storageKey);

            if (storedData) {
                const saved =
                    JSON.parse(storedData) as Partial<PersistedOnboardingData>;

                setName(saved.name ?? '');
                setAge(saved.age ?? '');
                setGender(saved.gender ?? '');
                setJourney(saved.journey ?? null);

                setQualificationState(saved.qualification ?? '');
                setCourseState(saved.course ?? '');
                setYearOfStudyState(saved.yearOfStudy ?? '');
                setKcseGradeState(saved.kcseGrade ?? '');
                setAcademic(saved.academic ?? {});

                setPersonality(saved.personality ?? []);
                setPersonalityAnswers(saved.personalityAnswers ?? {});
                setPersonalityDescription(saved.personalityDescription ?? '');
                setHobbies(saved.hobbies ?? '');

                setCvId(saved.cvId ?? null);
                setCvFilename(saved.cvFilename ?? null);
                setCvExtractedData(saved.cvExtractedData ?? null);
                setCvAnalysisResults(saved.cvAnalysisResults ?? null);

                setRecommendedCourse(saved.recommendedCourse ?? null);
                setCareerRecommendationDetails(
                    saved.careerRecommendationDetails ?? null
                );
                setSkillGapAssessmentState(
                    saved.skillGapAssessment ?? null
                );
            }
        } catch (error) {
            console.error('Failed to load account onboarding data:', error);
            throw error;
        } finally {
            setIsHydrated(true);
        }
    }, [resetState]);

    const deactivateAccount = useCallback(() => {
        setIsHydrated(false);
        setActiveUserId(null);
        resetState();
        setIsHydrated(true);
    }, [resetState]);

    // Restore only the currently authenticated account.
    useEffect(() => {
        let cancelled = false;

        const restoreCurrentAccount = async () => {
            try {
                const userId = await getStoredUserId();

                if (!cancelled && userId) {
                    await loadAccount(userId);
                }
            } catch (error) {
                console.error('Failed to restore current account:', error);

                if (!cancelled) {
                    deactivateAccount();
                }
            } finally {
                if (!cancelled) {
                    setIsHydrated(true);
                }
            }
        };

        restoreCurrentAccount();

        return () => {
            cancelled = true;
        };
    }, [loadAccount, deactivateAccount]);

    // Persist data only when a verified account is active.
    useEffect(() => {
        if (!isHydrated || !activeUserId) {
            return;
        }

        const dataToSave: PersistedOnboardingData = {
            name,
            age,
            gender,
            journey,
            qualification,
            course,
            yearOfStudy,
            kcseGrade,
            academic,
            personality,
            personalityAnswers,
            personalityDescription,
            hobbies,
            cvId,
            cvFilename,
            cvExtractedData,
            cvAnalysisResults,
            recommendedCourse,
            careerRecommendationDetails,
            skillGapAssessment: skillGapAssessmentState,
        };

        const storageKey = `${STORAGE_PREFIX}${activeUserId}`;

        AsyncStorage.setItem(
            storageKey,
            JSON.stringify(dataToSave),
        ).catch(error => {
            console.error('Failed to save onboarding data:', error);
        });
    }, [
        isHydrated,
        activeUserId,
        name,
        age,
        gender,
        journey,
        qualification,
        course,
        yearOfStudy,
        kcseGrade,
        academic,
        personality,
        personalityAnswers,
        personalityDescription,
        hobbies,
        cvId,
        cvFilename,
        cvExtractedData,
        cvAnalysisResults,
        recommendedCourse,
        careerRecommendationDetails,
        skillGapAssessmentState,
    ]);

    const setQualification = useCallback(
        (value: QualificationType) => {
            setQualificationState(value);
            setAcademic(previous => ({
                ...previous,
                qualification: value,
            }));
        },
        [],
    );

    const setCourse = useCallback((value: string) => {
        setCourseState(value);
        setAcademic(previous => ({
            ...previous,
            currentCourse: value,
        }));
    }, []);

    const setYearOfStudy = useCallback((value: string) => {
        setYearOfStudyState(value);
        setAcademic(previous => ({
            ...previous,
            yearOfStudy: value,
        }));
    }, []);

    const setKcseGrade = useCallback((value: string) => {
        setKcseGradeState(value);
        setAcademic(previous => ({
            ...previous,
            kcseGrade: value,
        }));
    }, []);

    const setCVAnalysis = useCallback((value: CVAnalysisData) => {
        setCvId(value.cvId);
        setCvFilename(value.filename);
        setCvExtractedData(value.extractedData);
        setCvAnalysisResults(value.analysisResults);
    }, []);

    const clearCVAnalysis = useCallback(() => {
        setCvId(null);
        setCvFilename(null);
        setCvExtractedData(null);
        setCvAnalysisResults(null);
    }, []);

    const recommendedCareer =
        careerRecommendationDetails?.recommended_career ?? null;

    const setCareerRecommendation = useCallback(
        (value: CareerRecommendationData | null) => {
            setCareerRecommendationDetails(value);
        },
        [],
    );

    const setSkillGapAssessment = useCallback(
        (value: Record<string, unknown> | null) => {
            setSkillGapAssessmentState(value);
        },
        [],
    );

    const clearRecommendations = useCallback(() => {
        setRecommendedCourse(null);
        setCareerRecommendationDetails(null);
        setSkillGapAssessmentState(null);
    }, []);

    const resetOnboarding = useCallback(() => {
        resetState();
    }, [resetState]);

    const value = useMemo<OnboardingContextType>(
        () => ({
            name,
            age,
            gender,
            setName,
            setAge,
            setGender,

            journey,
            setJourney,

            qualification,
            course,
            yearOfStudy,
            kcseGrade,
            academic,

            setQualification,
            setCourse,
            setYearOfStudy,
            setKcseGrade,
            setAcademic,

            personality,
            personalityAnswers,
            personalityDescription,
            hobbies,

            setPersonality,
            setPersonalityAnswers,
            setPersonalityDescription,
            setHobbies,

            cvId,
            cvFilename,
            cvExtractedData,
            cvAnalysisResults,
            setCVAnalysis,
            clearCVAnalysis,

            recommendedCourse,
            recommendedCareer,
            careerRecommendationDetails,
            skillGapAssessment: skillGapAssessmentState,

            setRecommendedCourse,
            setCareerRecommendation,
            setSkillGapAssessment,
            clearRecommendations,

            resetOnboarding,
            loadAccount,
            deactivateAccount,
            isHydrated,
        }),
        [
            name,
            age,
            gender,
            journey,
            qualification,
            course,
            yearOfStudy,
            kcseGrade,
            academic,
            setQualification,
            setCourse,
            setYearOfStudy,
            setKcseGrade,
            personality,
            personalityAnswers,
            personalityDescription,
            hobbies,
            cvId,
            cvFilename,
            cvExtractedData,
            cvAnalysisResults,
            setCVAnalysis,
            clearCVAnalysis,
            recommendedCourse,
            recommendedCareer,
            careerRecommendationDetails,
            skillGapAssessmentState,
            setCareerRecommendation,
            setSkillGapAssessment,
            clearRecommendations,
            resetOnboarding,
            loadAccount,
            deactivateAccount,
            isHydrated,
        ],
    );

    return (
        <OnboardingContext.Provider value={value}>
            {children}
        </OnboardingContext.Provider>
    );
}

export function useOnboarding(): OnboardingContextType {
    const context = useContext(OnboardingContext);

    if (!context) {
        throw new Error(
            'useOnboarding must be used inside an OnboardingProvider',
        );
    }

    return context;
}
