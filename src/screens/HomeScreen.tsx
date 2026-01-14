import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, SafeAreaView, Text, Share, ActivityIndicator } from 'react-native';
import { STRINGS } from '../constants/strings';
import { supabase } from '../lib/supabase';
import QuoteCard from '../components/QuoteCard';
import { THEMES } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { useFavorites } from '../context/FavoritesContext';
import { requestWidgetUpdate } from 'react-native-android-widget';
import { QuoteWidget } from '../widgets/QuoteWidget';
import { getDailyQuoteIndex } from '../utils/dailyQuote';

const FALLBACK_QUOTES = [
    { id: '00000000-0000-0000-0000-000000000001', text: "The only way to do great work is to love what you do.", author: "Steve Jobs", category: "Motivation" },
    { id: '00000000-0000-0000-0000-000000000002', text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt", category: "Motivation" },
    { id: '00000000-0000-0000-0000-000000000003', text: "Act as if what you do makes a difference. It does.", author: "William James", category: "Life" },
];

export default function HomeScreen() {
    const { colors } = useTheme();
    const { isFavorite, addFavorite, removeFavorite } = useFavorites();

    // State
    const [currentQuote, setCurrentQuote] = useState<any>(null);
    const [nextQuote, setNextQuote] = useState<any>(null);
    const [currentTheme, setCurrentTheme] = useState(THEMES[1]); // Default to something nice
    const [isLoading, setIsLoading] = useState(true);
    const [isDaily, setIsDaily] = useState(true); // Track if showing QOTD

    useEffect(() => {
        fetchDailyQuote();
    }, []);

    // Update Widget whenever quote changes
    useEffect(() => {
        if (currentQuote) {
            updateWidget(currentQuote);
        }
    }, [currentQuote]);

    const updateWidget = async (quote: any) => {
        try {
            await requestWidgetUpdate({
                widgetName: 'Quote',
                renderWidget: () => (
                    <QuoteWidget
                        quote={quote.text}
                        author={quote.author}
                        themeColor="#1a1a2e"
                    />
                ),
            });
        } catch (e) {

        }
    };

    const fetchDailyQuote = async () => {
        setIsLoading(true);
        try {
            const countRes = await supabase.from('quotes').select('*', { count: 'exact', head: true });
            const count = countRes.count || 0;

            if (count > 0) {
                const dailyIndex = getDailyQuoteIndex(count);
                const { data } = await supabase.from('quotes').select('*').range(dailyIndex, dailyIndex).single();

                if (data) {
                    setCurrentQuote(data);
                    setIsDaily(true);
                } else {
                    setCurrentQuote(getFallback());
                }
            } else {
                setCurrentQuote(getFallback());
            }
        } catch (e) {
            setCurrentQuote(getFallback());
        } finally {
            setIsLoading(false);
            // Pre-fetch a random one for "Refresh" action
            const q = await fetchSingleRandomQuote();
            setNextQuote(q);
        }
    };

    const fetchSingleRandomQuote = async () => {
        try {
            const countRes = await supabase.from('quotes').select('*', { count: 'exact', head: true });
            const count = countRes.count || 0;
            if (count > 0) {
                const randomIndex = Math.floor(Math.random() * count);
                const { data } = await supabase.from('quotes').select('*').range(randomIndex, randomIndex).single();
                return data || getFallback();
            }
        } catch (e) { /* ignore */ }
        return getFallback();
    };

    const getFallback = () => FALLBACK_QUOTES[Math.floor(Math.random() * FALLBACK_QUOTES.length)];

    const handleRefresh = async () => {
        setIsDaily(false); // No longer QOTD if refreshed

        // Instant Swap
        if (nextQuote) {
            setCurrentQuote(nextQuote);
            // Randomize theme on swap
            setCurrentTheme(THEMES[Math.floor(Math.random() * THEMES.length)]);

            // Background fetch next
            const newNext = await fetchSingleRandomQuote();
            setNextQuote(newNext);
        } else {
            setIsLoading(true);
            const q = await fetchSingleRandomQuote();
            setCurrentQuote(q);
            setIsLoading(false);
        }
    };

    const toggleFavorite = () => {
        if (isFavorite(currentQuote.id)) {
            removeFavorite(currentQuote.id);
        } else {
            addFavorite(currentQuote);
        }
    };

    const handleShare = async () => {
        try {
            const result = await Share.share({
                message: `"${currentQuote.text}" — ${currentQuote.author}\n\nSent from Daily Quote App`,
            });
        } catch (error: any) {
            alert(error.message);
        }
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={styles.header}>
                <Text style={styles.dateText}>
                    {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).toUpperCase()}
                </Text>
                {isDaily && (
                    <View style={styles.badgeContainer}>
                        <Text style={styles.badgeText}>{STRINGS.home.quoteOfTheDay}</Text>
                    </View>
                )}
            </View>

            <View style={styles.main}>
                {isLoading && !currentQuote ? (
                    <ActivityIndicator size="large" color={colors.text} />
                ) : (
                    currentQuote && <QuoteCard
                        id={currentQuote.id}
                        quote={currentQuote.text}
                        author={currentQuote.author}
                        theme={currentTheme}
                        isFavorited={isFavorite(currentQuote.id)}
                        onToggleFavorite={toggleFavorite}
                        onShare={handleShare}
                        onRefresh={handleRefresh}
                        isLoading={isLoading}
                        transparent={true}
                    />
                )}
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { paddingVertical: 20, alignItems: 'center', gap: 8 },
    dateText: { fontSize: 14, fontWeight: '600', letterSpacing: 1.5, color: '#888' },
    badgeContainer: {
        backgroundColor: 'rgba(255, 64, 129, 0.1)',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'rgba(255, 64, 129, 0.3)',
    },
    badgeText: {
        fontSize: 10,
        fontWeight: 'bold',
        color: '#ff4081',
        letterSpacing: 1,
    },
    main: { flex: 1, justifyContent: 'center', paddingBottom: 50 },
});
