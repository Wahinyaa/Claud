import React, { useState } from 'react';
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { AppBackground } from '../../src/ui/kit';
import { Photo } from '../../src/ui/photo';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { File } from 'expo-file-system';

import { useOnboarding } from '../../src/context/OnboardingContext';
import { API_BASE_URL, getStoredToken } from '../services/api';

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const backgroundImage = require('../../assets/images/backgrounds/patterns3.jpeg');

const ACCEPTED_MIME_TYPES = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

type CVResponse = {
    message?: string;
    cv_id?: string;
    filename?: string;
    file_type?: string;
    status?: string;
    extracted_data?: Record<string, unknown>;
    analysis_results?: Record<string, unknown>;
    error?: string;
};

export default function CVUploadScreen() {
    const {
        journey,
        setCVAnalysis,
        cvFilename,
        cvAnalysisResults,
    } = useOnboarding();

    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    const applicantType =
        journey === 'graduate' ? 'graduate' : 'university_student';

    const pickDocument = async () => {
        setError('');

        try {
            const result = await File.pickFileAsync({
                mimeTypes: ACCEPTED_MIME_TYPES,
                multipleFiles: false,
            });

            if (result.canceled || !result.result) {
                return;
            }

            const file = result.result;
            const extension = file.name.split('.').pop()?.toLowerCase();

            if (!['pdf', 'docx'].includes(extension || '')) {
                setError('Please select a PDF or DOCX document.');
                return;
            }

            if (file.size <= 0) {
                setError('The selected document appears to be empty.');
                return;
            }

            if (file.size > MAX_FILE_SIZE) {
                setError('Your CV must not exceed 5 MB.');
                return;
            }

            setSelectedFile(file);
            setSuccess(false);
        } catch (err) {
            console.error('Document selection error:', err);
            setError(
                err instanceof Error
                    ? err.message
                    : 'Unable to select your CV. Please try again.'
            );
        }
    };

    const uploadCV = async () => {
        if (!selectedFile) {
            setError('Please select your CV first.');
            return;
        }

        setLoading(true);
        setError('');
        setSuccess(false);

        try {
            if (selectedFile.size <= 0) {
                throw new Error('The selected CV is empty.');
            }

            if (selectedFile.size > MAX_FILE_SIZE) {
                throw new Error('Your CV must not exceed 5 MB.');
            }

            const formData = new FormData();

            formData.append(
                'file',
                selectedFile,
                selectedFile.name
            );

            formData.append('applicant_type', applicantType);

            const token = await getStoredToken();

            if (!token) {
                throw new Error('Your session has expired. Please log in again.');
            }

            const response = await fetch(
                `${API_BASE_URL}/api/cv/upload/`,
                {
                    method: 'POST',
                    headers: {
                        Authorization: `Token ${token}`,
                    },
                    body: formData,
                }
            );

            let result: CVResponse;

            try {
                result = await response.json() as CVResponse;
            } catch {
                throw new Error(
                    'The server returned an invalid response.'
                );
            }

            if (!response.ok) {
                throw new Error(
                    result.error || 'CV upload failed. Please try again.'
                );
            }

            if (
                !result.cv_id ||
                !result.extracted_data ||
                !result.analysis_results
            ) {
                throw new Error(
                    'The server returned an incomplete CV analysis.'
                );
            }

            setCVAnalysis({
                cvId: result.cv_id,
                filename: result.filename || selectedFile.name,
                extractedData: result.extracted_data,
                analysisResults: result.analysis_results,
            });

            setSuccess(true);
        } catch (err) {
            console.error('CV upload error:', err);

            setError(
                err instanceof Error
                    ? err.message
                    : 'Unable to upload your CV. Check your connection and try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    const score = cvAnalysisResults?.total_score;
    const rating = cvAnalysisResults?.rating;
    const recommendations = cvAnalysisResults?.recommendations;

    const continueToRecommendations = () => {
        router.replace('/onboarding/recommendation');
    };

    return (
        <AppBackground
            source={backgroundImage}
            style={styles.background}
            resizeMode="cover"
        >
            <View style={styles.overlay}>
                <ScrollView
                    contentContainerStyle={styles.content}
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.header}>
                        <Pressable
                            style={styles.backButton}
                            onPress={() => router.back()}
                        >
                            <Ionicons
                                name="arrow-back"
                                size={21}
                                color="#FFFFFF"
                            />
                        </Pressable>

                        <View style={{ flex: 1 }}>
                            <Text style={styles.title}>
                                Upload your CV
                            </Text>
                            <Text style={styles.subtitle}>
                                Let us understand your skills, experience,
                                education and professional background.
                            </Text>
                        </View>
                    </View>

                    <Photo photo="professional" height={150} style={{ marginBottom: 16 }} />

                    <View style={styles.stepLabel}>
                        <Ionicons
                            name="document-text-outline"
                            size={18}
                            color="#5B47E0"
                        />
                        <Text style={styles.stepText}>
                            CV ANALYSIS
                        </Text>
                    </View>

                    <Text style={styles.sectionTitle}>
                        Your professional profile
                    </Text>

                    <Text style={styles.description}>
                        Upload your latest CV so we can evaluate its
                        completeness and identify the information it contains.
                    </Text>

                    <Pressable
                        onPress={pickDocument}
                        style={styles.uploadBox}
                    >
                        <View style={styles.uploadIcon}>
                            <Ionicons
                                name="cloud-upload-outline"
                                size={32}
                                color="#5B47E0"
                            />
                        </View>

                        <Text style={styles.uploadTitle}>
                            {selectedFile
                                ? 'Change selected document'
                                : 'Choose your CV'}
                        </Text>

                        <Text style={styles.uploadSubtitle}>
                            PDF or DOCX · Maximum 5 MB
                        </Text>

                        <View style={styles.chooseButton}>
                            <Text style={styles.chooseButtonText}>
                                Browse files
                            </Text>
                        </View>
                    </Pressable>

                    {selectedFile && (
                        <View style={styles.fileCard}>
                            <Ionicons
                                name="document-text"
                                size={27}
                                color="#5B47E0"
                            />

                            <View style={{ flex: 1 }}>
                                <Text style={styles.fileName}>
                                    {selectedFile.name}
                                </Text>

                                <Text style={styles.fileSize}>
                                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                                </Text>
                            </View>

                            <Pressable
                                onPress={() => {
                                    setSelectedFile(null);
                                    setSuccess(false);
                                    setError('');
                                }}
                                hitSlop={10}
                            >
                                <Ionicons
                                    name="close-circle"
                                    size={23}
                                    color="#8A869A"
                                />
                            </Pressable>
                        </View>
                    )}

                    {error !== '' && (
                        <View style={styles.errorBox}>
                            <Ionicons
                                name="alert-circle"
                                size={19}
                                color="#FFFFFF"
                            />
                            <Text style={styles.errorText}>
                                {error}
                            </Text>
                        </View>
                    )}

                    {!success && (
                        <Pressable
                            onPress={uploadCV}
                            disabled={!selectedFile || loading}
                            style={[
                                styles.primaryButton,
                                (!selectedFile || loading) &&
                                    styles.disabledButton,
                            ]}
                        >
                            {loading ? (
                                <>
                                    <ActivityIndicator
                                        color="#FFFFFF"
                                        size="small"
                                    />
                                    <Text style={styles.primaryButtonText}>
                                        Analysing your CV...
                                    </Text>
                                </>
                            ) : (
                                <>
                                    <Text style={styles.primaryButtonText}>
                                        Upload and analyse CV
                                    </Text>
                                    <Ionicons
                                        name="arrow-forward"
                                        size={19}
                                        color="#FFFFFF"
                                    />
                                </>
                            )}
                        </Pressable>
                    )}

                    {success && (
                        <View style={styles.resultCard}>
                            <View style={styles.successHeader}>
                                <Ionicons
                                    name="checkmark-circle"
                                    size={25}
                                    color="#5B47E0"
                                />
                                <Text style={styles.resultTitle}>
                                    CV analysis completed
                                </Text>
                            </View>

                            <Text style={styles.fileName}>
                                {cvFilename ||
                                    selectedFile?.name ||
                                    'CV uploaded'}
                            </Text>

                            {score !== undefined && (
                                <View style={styles.scoreContainer}>
                                    <Text style={styles.score}>
                                        {String(score)}/100
                                    </Text>
                                    <Text style={styles.rating}>
                                        {String(rating || 'Evaluated')}
                                    </Text>
                                </View>
                            )}

                            {Array.isArray(recommendations) &&
                                recommendations.length > 0 && (
                                    <View style={styles.recommendations}>
                                        <Text style={styles.recommendationTitle}>
                                            CV improvement recommendations
                                        </Text>

                                        {recommendations.map((item, index) => (
                                            <View
                                                key={index}
                                                style={styles.recommendationItem}
                                            >
                                                <Ionicons
                                                    name="checkmark-circle-outline"
                                                    size={17}
                                                    color="#5B47E0"
                                                />
                                                <Text style={styles.recommendationText}>
                                                    {String(item)}
                                                </Text>
                                            </View>
                                        ))}
                                    </View>
                                )}

                            <Text style={styles.nextStepText}>
                                Your CV analysis is complete. Continue
                                to receive career recommendations based
                                on your profile.
                            </Text>

                            <Pressable
                                onPress={continueToRecommendations}
                                style={styles.primaryButton}
                            >
                                <Text style={styles.primaryButtonText}>
                                    Continue to career recommendations
                                </Text>
                                <Ionicons
                                    name="arrow-forward"
                                    size={19}
                                    color="#FFFFFF"
                                />
                            </Pressable>
                        </View>
                    )}

                    <Text style={styles.footer}>
                        Your CV information will help build a more complete
                        picture of your academic and professional profile.
                    </Text>
                </ScrollView>
            </View>
        </AppBackground>
    );
}

const styles = StyleSheet.create({
    background: {
        flex: 1,
        backgroundColor: '#F5F3FA',
    },
    overlay: {
        flex: 1,
        backgroundColor: 'transparent',
    },
    content: {
        paddingHorizontal: 20,
        paddingTop: 52,
        paddingBottom: 40,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 28,
    },
    backButton: {
        width: 42,
        height: 42,
        borderRadius: 21,
        backgroundColor: '#5B47E0',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 13,
    },
    title: {
        fontSize: 25,
        lineHeight: 32,
        fontWeight: '700',
        color: '#1E1B2E',
        marginBottom: 7,
    },
    subtitle: {
        fontSize: 14,
        lineHeight: 21,
        color: '#8A869A',
    },
    stepLabel: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 12,
    },
    stepText: {
        color: '#5B47E0',
        fontSize: 11,
        fontWeight: '800',
        letterSpacing: 1,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#1E1B2E',
        marginBottom: 8,
    },
    description: {
        fontSize: 13,
        lineHeight: 20,
        color: '#8A869A',
        marginBottom: 22,
    },
    uploadBox: {
        borderWidth: 1.5,
        borderColor: '#5B47E0',
        borderStyle: 'dashed',
        borderRadius: 17,
        padding: 25,
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
    },
    uploadIcon: {
        width: 65,
        height: 65,
        borderRadius: 33,
        backgroundColor: '#EEEAFD',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 14,
    },
    uploadTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1E1B2E',
        marginBottom: 6,
        textAlign: 'center',
    },
    uploadSubtitle: {
        fontSize: 12,
        color: '#8A869A',
        marginBottom: 16,
    },
    chooseButton: {
        backgroundColor: '#5B47E0',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 10,
    },
    chooseButtonText: {
        color: '#FFFFFF',
        fontSize: 13,
        fontWeight: '700',
    },
    fileCard: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        padding: 14,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#ECE9F3',
        borderRadius: 13,
        marginTop: 16,
    },
    fileName: {
        fontSize: 13,
        fontWeight: '700',
        color: '#1E1B2E',
    },
    fileSize: {
        fontSize: 11,
        color: '#8A869A',
        marginTop: 4,
    },
    errorBox: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        padding: 12,
        backgroundColor: '#E0574A',
        borderRadius: 10,
        marginTop: 16,
    },
    errorText: {
        flex: 1,
        fontSize: 12,
        lineHeight: 18,
        color: '#FFFFFF',
    },
    primaryButton: {
        minHeight: 54,
        borderRadius: 14,
        backgroundColor: '#5B47E0',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 17,
        gap: 10,
        marginTop: 22,
    },
    disabledButton: {
        opacity: 0.45,
    },
    primaryButtonText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#FFFFFF',
        textAlign: 'center',
    },
    resultCard: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#ECE9F3',
        borderRadius: 16,
        padding: 17,
        marginTop: 22,
    },
    successHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 9,
        marginBottom: 12,
    },
    resultTitle: {
        fontSize: 17,
        fontWeight: '700',
        color: '#1E1B2E',
    },
    scoreContainer: {
        alignItems: 'center',
        padding: 18,
        backgroundColor: '#F7F6FB',
        borderWidth: 1,
        borderColor: '#ECE9F3',
        borderRadius: 13,
        marginTop: 15,
    },
    score: {
        fontSize: 32,
        fontWeight: '800',
        color: '#5B47E0',
    },
    rating: {
        fontSize: 13,
        fontWeight: '600',
        color: '#4C4860',
        marginTop: 4,
    },
    recommendations: {
        marginTop: 18,
    },
    recommendationTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#1E1B2E',
        marginBottom: 10,
    },
    recommendationItem: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 8,
        marginBottom: 10,
    },
    recommendationText: {
        flex: 1,
        fontSize: 12,
        lineHeight: 18,
        color: '#8A869A',
    },
    nextStepText: {
        fontSize: 12,
        lineHeight: 19,
        color: '#8A869A',
        marginTop: 18,
    },
    footer: {
        fontSize: 11,
        lineHeight: 18,
        color: '#8A869A',
        textAlign: 'center',
        marginTop: 20,
    },
});