import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Heart, Share, RefreshCw, Bookmark } from 'lucide-react-native';
import { THEMES } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import AddToCollectionModal from './AddToCollectionModal';
import SharePreviewModal from './SharePreviewModal';



interface QuoteCardProps {
    id: string;
    quote: string;
    author: string;
    theme: typeof THEMES[0];
    isFavorited: boolean;
    onToggleFavorite: () => void;
    onShare?: () => void; // Made optional as we handle it internally now, but keeping for compatibility
    onRefresh?: () => void;
    isLoading?: boolean;
    transparent?: boolean;
}

export default function QuoteCard({
    id,
    quote,
    author,
    theme,
    isFavorited,
    onToggleFavorite,
    onShare,
    onRefresh,
    isLoading,
    transparent = false
}: QuoteCardProps) {
    const { fontSize, colors } = useTheme();
    const [showCollectionModal, setShowCollectionModal] = useState(false);
    const [showShareModal, setShowShareModal] = useState(false);

    const getFontSize = () => {
        switch (fontSize) {
            case 'small': return 20;
            case 'large': return 34;
            default: return 28;
        }
    };

    const textFontSize = getFontSize();
    const lineHeight = textFontSize * 1.4;

    // Dynamic colors based on transparency
    const textColor = transparent ? colors.text : '#ffffff';
    const subTextColor = transparent ? colors.subtext : 'rgba(255, 255, 255, 0.9)';
    const iconColor = transparent ? colors.text : '#ffffff';
    const dividerColor = transparent ? colors.border : 'rgba(255, 255, 255, 0.2)';
    const buttonBg = transparent ? colors.border : 'rgba(255, 255, 255, 0.2)';

    const handleSharePress = () => {
        setShowShareModal(true);
    };

    const CardContent = () => (
        <>
            <View style={styles.contentContainer}>
                <Text style={[styles.quoteText, { fontSize: textFontSize, lineHeight, color: textColor }]}>"{quote}"</Text>
                <Text style={[styles.authorText, { color: subTextColor }]}>— {author}</Text>
            </View>

            <View style={[styles.actionsContainer, { borderTopColor: dividerColor }]}>
                <TouchableOpacity onPress={onToggleFavorite} style={[styles.actionButton, { backgroundColor: buttonBg }]}>
                    <Heart
                        size={24}
                        color={isFavorited ? "#ff4081" : iconColor}
                        fill={isFavorited ? "#ff4081" : "transparent"}
                    />
                </TouchableOpacity>

                <TouchableOpacity onPress={() => setShowCollectionModal(true)} style={[styles.actionButton, { backgroundColor: buttonBg }]}>
                    <Bookmark size={24} color={iconColor} />
                </TouchableOpacity>

                <TouchableOpacity onPress={handleSharePress} style={[styles.actionButton, { backgroundColor: buttonBg }]}>
                    <Share size={24} color={iconColor} />
                </TouchableOpacity>

                {onRefresh && (
                    <TouchableOpacity onPress={onRefresh} style={[styles.actionButton, { backgroundColor: buttonBg }]} disabled={isLoading}>
                        <RefreshCw size={24} color={iconColor} style={isLoading ? { opacity: 0.5 } : {}} />
                    </TouchableOpacity>
                )}
            </View>

            <AddToCollectionModal
                visible={showCollectionModal}
                onClose={() => setShowCollectionModal(false)}
                quote={{
                    id: id,
                    text: quote,
                    author: author
                }}
            />

            <SharePreviewModal
                visible={showShareModal}
                onClose={() => setShowShareModal(false)}
                quote={quote}
                author={author}
            />
        </>
    );

    return (
        <View style={[styles.container, transparent && styles.transparentContainer]}>
            {transparent ? (
                <View style={[styles.card, styles.transparentCard]}>
                    <CardContent />
                </View>
            ) : (
                <LinearGradient
                    colors={theme.colors as [string, string]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.card}
                >
                    <CardContent />
                </LinearGradient>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: '90%', // Use relative width
        maxWidth: 400, // Ensure it doesn't get too wide on large screens/web
        alignSelf: 'center',
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.30,
        shadowRadius: 4.65,
        elevation: 8,
        marginVertical: 20,
        borderRadius: 24,
    },
    transparentContainer: {
        shadowOpacity: 0,
        elevation: 0,
        backgroundColor: 'transparent',
    },
    card: {
        borderRadius: 24,
        padding: 30,
        minHeight: 400,
        justifyContent: 'space-between',
    },
    transparentCard: {
        backgroundColor: 'transparent',
    },
    contentContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    quoteText: {
        fontFamily: 'System', // iOS Default, verify for Android or use generic
        fontWeight: '600',
        color: '#ffffff',
        textAlign: 'center',
        marginBottom: 20,
        textShadowColor: 'rgba(0, 0, 0, 0.1)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 2,
    },
    authorText: {
        fontSize: 18,
        color: 'rgba(255, 255, 255, 0.9)',
        fontStyle: 'italic',
        textAlign: 'center',
    },
    actionsContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 30,
        marginTop: 30,
        paddingTop: 20,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255, 255, 255, 0.2)',
    },
    actionButton: {
        padding: 8,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        borderRadius: 50,
        width: 44,
        height: 44,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
