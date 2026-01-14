import React, { useRef, useState } from 'react';
import { View, Text, Modal, StyleSheet, TouchableOpacity, ScrollView, Platform, Dimensions, Share, Alert, Image } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { X, Share2, Download, Copy, Image as ImageIcon } from 'lucide-react-native';
import ViewShot, { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import * as MediaLibrary from 'expo-media-library';
import { LinearGradient } from 'expo-linear-gradient';
import * as htmlToImage from 'html-to-image';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width * 0.85;

interface SharePreviewModalProps {
    visible: boolean;
    onClose: () => void;
    quote: string;
    author: string;
}

const TEMPLATES = [
    { id: 'classic', name: 'Classic' },
    { id: 'modern', name: 'Modern' },
    { id: 'bold', name: 'Bold' },
];

export default function SharePreviewModal({ visible, onClose, quote, author }: SharePreviewModalProps) {
    const { colors, isDarkMode } = useTheme();
    const viewShotRef = useRef<any>(null);
    const [templateId, setTemplateId] = useState('classic');
    const [processing, setProcessing] = useState(false);

    const handleShareText = async () => {
        try {
            if (Platform.OS === 'web') {
                if (navigator.share) {
                    await navigator.share({
                        title: 'Daily Quote',
                        text: `"${quote}" - ${author}\n\nShared via Daily Quote`,
                    });
                } else {
                    // Fallback: copy to clipboard
                    await navigator.clipboard.writeText(`"${quote}" - ${author}\n\nShared via Daily Quote`);
                    alert('Quote copied to clipboard!');
                }
            } else {
                await Share.share({
                    message: `"${quote}" - ${author}\n\nShared via Daily Quote`,
                });
            }
        } catch (error) {
            console.error(error);
        }
    };

    const captureImage = async () => {
        if (!viewShotRef.current) {
            console.error('ViewShot ref not found');
            alert('Error: Unable to capture image (ref not found)');
            return null;
        }
        try {
            console.log('Attempting to capture image...');

            if (Platform.OS === 'web') {
                // Use html-to-image for web
                const dataUrl = await htmlToImage.toPng(viewShotRef.current as any);
                console.log('Image captured successfully (web)');
                return dataUrl;
            } else {
                // Use react-native-view-shot for mobile
                const uri = await captureRef(viewShotRef, {
                    format: 'png',
                    quality: 1,
                    result: 'tmpfile'
                });
                console.log('Image captured successfully (mobile)');
                return uri;
            }
        } catch (e) {
            console.error('Capture error:', e);
            alert(`Failed to generate image: ${e}`);
            return null;
        }
    };

    const handleShareImage = async () => {
        setProcessing(true);
        const uri = await captureImage();
        if (uri) {
            try {
                if (Platform.OS === 'web') {
                    // On web, just download the image
                    const link = document.createElement('a');
                    link.href = uri;
                    link.download = `quote-${Date.now()}.png`;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    alert('Quote image downloaded!');
                } else {
                    await Sharing.shareAsync(uri);
                }
            } catch (e) {
                console.error(e);
                alert('Failed to share/download image.');
            }
        }
        setProcessing(false);
    };

    const handleSaveImage = async () => {
        console.log('Save image clicked, platform:', Platform.OS);
        setProcessing(true);

        if (Platform.OS === 'web') {
            // Web: download the image
            console.log('Starting web download...');
            const uri = await captureImage();
            console.log('Captured URI:', uri ? 'Got URI' : 'No URI');
            if (uri) {
                try {
                    // Create download link directly from data URI
                    const link = document.createElement('a');
                    link.href = uri;
                    link.download = `daily-quote-${Date.now()}.png`;
                    console.log('Created download link, triggering download...');
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    console.log('Download triggered successfully');
                    alert('Quote image saved to downloads!');
                } catch (e) {
                    console.error('Download error:', e);
                    alert('Failed to save image. Error: ' + e);
                }
            } else {
                alert('Failed to capture image. Please try again.');
            }
        } else {
            // Mobile: save to library
            const { status } = await MediaLibrary.requestPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert("Permission needed", "We need permission to save to your gallery.");
                setProcessing(false);
                return;
            }

            const uri = await captureImage();
            if (uri) {
                try {
                    await MediaLibrary.saveToLibraryAsync(uri);
                    Alert.alert("Saved!", "Quote saved to your gallery.");
                } catch (e) {
                    console.error(e);
                    Alert.alert("Error", "Failed to save image.");
                }
            }
        }
        setProcessing(false);
    };

    const renderPreviewCard = () => {
        // We render different styles based on templateId
        // This View needs collapsable={false} for Android capture
        return (
            <View collapsable={false} ref={viewShotRef} style={[styles.cardWrapper, { backgroundColor: isDarkMode ? '#000' : '#fff' }]}>
                {templateId === 'classic' && (
                    <LinearGradient
                        colors={['#FF9A9E', '#FECFEF']}
                        style={styles.cardInner}
                    >
                        <View style={styles.quoteContainer}>
                            <Text style={styles.classicQuote}>"{quote}"</Text>
                            <Text style={styles.classicAuthor}>— {author}</Text>
                        </View>
                        <Text style={styles.branding}>Daily Quote</Text>
                    </LinearGradient>
                )}

                {templateId === 'modern' && (
                    <View style={[styles.cardInner, { backgroundColor: '#1a1a1a' }]}>
                        <View style={styles.quoteContainer}>
                            <Text style={styles.modernQuote}>{quote}</Text>
                            <View style={styles.modernDivider} />
                            <Text style={styles.modernAuthor}>{author.toUpperCase()}</Text>
                        </View>
                        <Text style={[styles.branding, { color: '#666' }]}>Daily Quote</Text>
                    </View>
                )}

                {templateId === 'bold' && (
                    <View style={[styles.cardInner, { backgroundColor: '#FFD700' }]}>
                        <View style={styles.quoteContainer}>
                            <Text style={styles.boldQuote}>"{quote}"</Text>
                            <Text style={styles.boldAuthor}>{author}</Text>
                        </View>
                        <Text style={[styles.branding, { color: '#000', fontWeight: '900' }]}>DAILY QUOTE</Text>
                    </View>
                )}
            </View>
        );
    };

    return (
        <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
            <View style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center' }}>
                <View style={[styles.container, { backgroundColor: colors.background, width: '100%', maxWidth: 480 }]}>
                    <View style={[styles.header, { borderBottomColor: colors.border }]}>
                        <Text style={[styles.title, { color: colors.text }]}>Share Quote</Text>
                        <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                            <X size={24} color={colors.text} />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.previewContainer}>
                        {renderPreviewCard()}
                    </View>

                    <View style={styles.templatesContainer}>
                        <Text style={[styles.sectionTitle, { color: colors.subtext }]}>Choose Style</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.templateList}>
                            {TEMPLATES.map(t => (
                                <TouchableOpacity
                                    key={t.id}
                                    onPress={() => setTemplateId(t.id)}
                                    style={[
                                        styles.templateOption,
                                        { borderColor: templateId === t.id ? colors.favorite : colors.border },
                                        templateId === t.id && { backgroundColor: colors.favorite + '20' }
                                    ]}
                                >
                                    <Text style={[
                                        styles.templateText,
                                        { color: templateId === t.id ? colors.favorite : colors.text }
                                    ]}>{t.name}</Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>

                    <View style={[styles.actions, { borderTopColor: colors.border }]}>
                        <TouchableOpacity style={styles.actionBtn} onPress={handleShareText}>
                            <View style={[styles.iconBox, { backgroundColor: colors.card }]}>
                                <Share2 size={24} color={colors.text} />
                            </View>
                            <Text style={[styles.actionText, { color: colors.text }]}>Share Text</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.actionBtn} onPress={handleShareImage} disabled={processing}>
                            <View style={[styles.iconBox, { backgroundColor: colors.card }]}>
                                <ImageIcon size={24} color={colors.text} />
                            </View>
                            <Text style={[styles.actionText, { color: colors.text }]}>Share Image</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.actionBtn} onPress={handleSaveImage} disabled={processing}>
                            <View style={[styles.iconBox, { backgroundColor: colors.card }]}>
                                <Download size={24} color={colors.text} />
                            </View>
                            <Text style={[styles.actionText, { color: colors.text }]}>Save Image</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 15,
        borderBottomWidth: 1,
    },
    title: { fontSize: 18, fontWeight: '600' },
    closeBtn: { position: 'absolute', right: 15 },
    previewContainer: {
        flex: 1,
        // alignItems: 'center', // Center content horizontally
        justifyContent: 'center', // Center content vertically
        padding: 20
    },
    cardWrapper: {
        width: '100%',
        aspectRatio: 1, // Square for Instagram etc
        borderRadius: 20,
        overflow: 'hidden',
        elevation: 10,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
    },
    cardInner: {
        flex: 1,
        padding: 30,
        justifyContent: 'center',
        alignItems: 'center',
    },
    quoteContainer: {
        alignItems: 'center',
        width: '100%',
    },
    branding: {
        position: 'absolute',
        bottom: 20,
        fontSize: 12,
        fontWeight: '600',
        color: 'rgba(255,255,255,0.6)',
        letterSpacing: 1
    },
    // Classic Style
    classicQuote: {
        fontSize: 26,
        fontWeight: '600',
        color: '#fff',
        textAlign: 'center',
        fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
        marginBottom: 20,
        lineHeight: 38
    },
    classicAuthor: {
        fontSize: 18,
        color: 'rgba(255,255,255,0.9)',
        fontStyle: 'italic',
        fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    },
    // Modern Style
    modernQuote: {
        fontSize: 32,
        fontWeight: '800',
        color: '#fff',
        textAlign: 'left',
        letterSpacing: -0.5,
        lineHeight: 40,
        alignSelf: 'stretch'
    },
    modernDivider: {
        width: 40,
        height: 4,
        backgroundColor: '#fff',
        marginVertical: 20,
        alignSelf: 'flex-start'
    },
    modernAuthor: {
        fontSize: 14,
        fontWeight: '900',
        color: 'rgba(255,255,255,0.7)',
        alignSelf: 'flex-start',
        letterSpacing: 2
    },
    // Bold Style
    boldQuote: {
        fontSize: 30,
        fontWeight: 'bold',
        color: '#000',
        textAlign: 'center',
        marginBottom: 15
    },
    boldAuthor: {
        fontSize: 20,
        fontWeight: '500',
        color: '#000',
        textDecorationLine: 'underline'
    },

    templatesContainer: {
        paddingVertical: 20,
    },
    sectionTitle: {
        marginLeft: 20,
        marginBottom: 10,
        fontSize: 13,
        fontWeight: '600',
        letterSpacing: 1,
        textTransform: 'uppercase'
    },
    templateList: {
        paddingHorizontal: 20,
        gap: 10
    },
    templateOption: {
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 20,
        borderWidth: 1,
    },
    templateText: { fontWeight: '600' },

    actions: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        paddingVertical: 20,
        paddingHorizontal: 10,
        paddingBottom: 40, // Safe area ish
        borderTopWidth: 1,
    },
    actionBtn: { alignItems: 'center', gap: 8 },
    iconBox: {
        width: 50,
        height: 50,
        borderRadius: 25,
        alignItems: 'center',
        justifyContent: 'center',
    },
    actionText: { fontSize: 12, fontWeight: '500' }
});
