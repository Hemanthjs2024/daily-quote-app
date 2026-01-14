import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, SafeAreaView, FlatList, ActivityIndicator, Share } from 'react-native';
import { supabase } from '../lib/supabase';
import { Search, ChevronRight, X } from 'lucide-react-native';
import { STRINGS } from '../constants/strings';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';
import { handleError } from '../utils/errorHandler';
import QuoteCard from '../components/QuoteCard';
import { THEMES } from '../constants/theme';
import { useFavorites } from '../context/FavoritesContext';

const CATEGORIES = [
    { id: 'motivation', name: 'Motivation', color: '#FF9A9E', icon: '🔥' },
    { id: 'love', name: 'Love', color: '#fbc2eb', icon: '❤️' },
    { id: 'success', name: 'Success', color: '#a8edea', icon: '🏆' },
    { id: 'wisdom', name: 'Wisdom', color: '#a18cd1', icon: '🦉' },
    { id: 'humor', name: 'Humor', color: '#84fab0', icon: '😂' },
    { id: 'life', name: 'Life', color: '#fad0c4', icon: '🌱' },
];

export default function BrowseScreen() {
    const [searchQuery, setSearchQuery] = useState('');
    const [quotes, setQuotes] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const navigation = useNavigation();
    const { colors, isDarkMode } = useTheme();
    const { isFavorite, addFavorite, removeFavorite } = useFavorites();

    useEffect(() => {
        if (searchQuery.length > 2) {
            searchQuotes();
        } else {
            setQuotes([]);
        }
    }, [searchQuery]);

    const searchQuotes = async () => {
        setLoading(true);
        try {
            // Search in both quote text and author name
            const { data, error } = await supabase
                .from('quotes')
                .select('*')
                .or(`text.ilike.%${searchQuery}%,author.ilike.%${searchQuery}%`)
                .limit(20);

            if (error) throw error;
            setQuotes(data || []);
        } catch (error) {
            // Silent fail for search typing
            console.log('Search error:', error);
            setQuotes([]);
        } finally {
            setLoading(false);
        }
    };

    const renderCategoryItem = ({ item: cat }: { item: any }) => (
        <TouchableOpacity
            key={cat.id}
            style={[styles.gridItem, { backgroundColor: cat.color + '30' }]}
            onPress={() => {
                // @ts-ignore
                navigation.navigate('Category', { categoryId: cat.id, categoryName: cat.name });
            }}
        >
            <Text style={styles.gridIcon}>{cat.icon}</Text>
            <Text style={[styles.gridLabel, { color: isDarkMode ? '#fff' : '#333' }]}>{cat.name}</Text>
        </TouchableOpacity>
    );

    const renderQuoteItem = ({ item: quote, index }: { item: any, index: number }) => {
        const theme = THEMES[index % THEMES.length];
        const favorited = isFavorite(quote.id);

        return (
            <View style={styles.cardContainer}>
                <QuoteCard
                    id={quote.id}
                    quote={quote.text}
                    author={quote.author}
                    theme={theme}
                    isFavorited={favorited}
                    onToggleFavorite={() => {
                        if (favorited) removeFavorite(quote.id);
                        else addFavorite(quote);
                    }}
                    onShare={async () => {
                        try {
                            await Share.share({
                                message: `"${quote.text}" — ${quote.author}\n\nSent from Daily Quote App`,
                            });
                        } catch (error) {
                            // ignore
                        }
                    }}
                />
            </View>
        );
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={styles.header}>
                <Text style={[styles.headerTitle, { color: colors.text }]}>{STRINGS.browse.explore}</Text>
                <Text style={[styles.headerSubtitle, { color: colors.subtext }]}>{STRINGS.browse.subtitle}</Text>
            </View>
            <View style={styles.searchContainer}>
                <View style={[styles.searchBox, { backgroundColor: isDarkMode ? '#333' : '#f5f5f5' }]}>
                    <Search color={colors.subtext} size={20} style={styles.searchIcon} />
                    <TextInput
                        style={[styles.input, { color: colors.text }]}
                        placeholder={STRINGS.browse.searchPlaceholder}
                        placeholderTextColor={colors.subtext}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        returnKeyType="search"
                    />
                    {searchQuery.length > 0 && (
                        <TouchableOpacity onPress={() => setSearchQuery('')}>
                            <X color={colors.subtext} size={18} />
                        </TouchableOpacity>
                    )}
                </View>
            </View>


            {searchQuery ? (
                // Search Results View
                loading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color={colors.text} />
                    </View>
                ) : (
                    <FlatList
                        data={quotes}
                        keyExtractor={(item) => item.id}
                        renderItem={renderQuoteItem}
                        contentContainerStyle={styles.listContent}
                        ListEmptyComponent={
                            <View style={styles.emptyContainer}>
                                <Text style={[styles.emptyText, { color: colors.subtext }]}>{STRINGS.browse.noQuotesFound}</Text>
                                <Text style={[styles.emptySubtext, { color: colors.subtext }]}>{STRINGS.browse.adjustSearch}</Text>
                            </View>
                        }
                        showsVerticalScrollIndicator={false}
                    />
                )
            ) : (
                // Categories View
                <>
                    <FlatList
                        data={CATEGORIES}
                        keyExtractor={(item) => item.id}
                        renderItem={renderCategoryItem}
                        contentContainerStyle={styles.listContent}
                        ListHeaderComponent={
                            <Text style={[styles.sectionTitle, { color: colors.text }]}>{STRINGS.browse.browseCategories}</Text>
                        }
                        numColumns={2}
                        columnWrapperStyle={styles.grid}
                        showsVerticalScrollIndicator={false}
                    />
                    <View>
                        <Text style={[styles.sectionTitle, { color: colors.text, marginLeft: 20 }]}>Popular Authors</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.authorScroll}>
                            {['Steve Jobs', 'Maya Angelou', 'Einstein', 'Rumi', 'Confucius'].map((author, index) => (
                                <TouchableOpacity
                                    key={index}
                                    style={[styles.authorChip, { backgroundColor: isDarkMode ? '#333' : '#f0f0f0' }]}
                                    onPress={() => {
                                        // @ts-ignore
                                        navigation.navigate('Category', { categoryId: 'author', categoryName: author });
                                    }}
                                >
                                    <Text style={[styles.authorName, { color: colors.text }]}>{author}</Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>
                </>
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 10,
    },
    headerTitle: {
        fontSize: 32,
        fontWeight: 'bold',
    },
    headerSubtitle: {
        fontSize: 16,
        marginTop: 4,
    },
    searchContainer: {
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    searchBox: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 12,
        paddingHorizontal: 12,
        height: 50,
    },
    searchIcon: {
        marginRight: 10,
    },
    input: {
        flex: 1,
        fontSize: 16,
        height: '100%',
        outlineStyle: 'none' as any, // Remove white outline on web
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: '600',
        marginBottom: 15,
        marginTop: 10,
    },
    listContent: {
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    grid: {
        justifyContent: 'space-between',
    },
    gridItem: {
        width: '48%',
        aspectRatio: 1.4,
        borderRadius: 20,
        padding: 15,
        justifyContent: 'space-between',
        marginBottom: 15,
    },
    gridIcon: {
        fontSize: 30,
    },
    gridLabel: {
        fontSize: 18,
        fontWeight: '600',
    },
    cardContainer: {
        marginBottom: 0, // QuoteCard has its own margin
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 50,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 50,
    },
    emptyText: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    emptySubtext: {
        fontSize: 14,
    },
    authorScroll: {
        paddingHorizontal: 20,
        paddingBottom: 40,
    },
    authorChip: {
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 25,
        marginRight: 10,
    },
    authorName: {
        fontSize: 15,
        fontWeight: '500',
    }
});
