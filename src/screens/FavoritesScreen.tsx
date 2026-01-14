import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, RefreshControl, TouchableOpacity } from 'react-native';
import { STRINGS } from '../constants/strings';
import { COLORS } from '../constants/theme';
import { Trash2 } from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import { useFavorites } from '../context/FavoritesContext';

export default function FavoritesScreen() {
    const { colors, isDarkMode } = useTheme();
    const { favorites, removeFavorite } = useFavorites();
    const [refreshing, setRefreshing] = useState(false);

    // Pull-to-refresh is less relevant with real-time context, but we can simulate it
    const onRefresh = async () => {
        setRefreshing(true);
        // In a real app we might force-re-fetch context here, but for now just wait
        setTimeout(() => setRefreshing(false), 500);
    };

    const renderItem = ({ item }: { item: any }) => (
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.cardContent}>
                <Text style={[styles.quoteText, { color: colors.text }]} numberOfLines={3}>"{item.text}"</Text>
                <Text style={[styles.quoteAuthor, { color: colors.subtext }]}>— {item.author}</Text>
            </View>
            <TouchableOpacity onPress={() => removeFavorite(item.id)} style={styles.deleteBtn}>
                <Trash2 size={20} color="#ff4444" />
            </TouchableOpacity>
        </View>
    );

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={[styles.header, { borderBottomColor: colors.border }]}>
                <Text style={[styles.headerTitle, { color: colors.text }]}>{STRINGS.favorites.title}</Text>
            </View>

            <FlatList
                data={favorites}
                renderItem={renderItem}
                keyExtractor={(item) => item.fav_id || item.id}
                contentContainerStyle={styles.listContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.text} />}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={[styles.emptyText, { color: colors.subtext }]}>{STRINGS.favorites.empty}</Text>
                        <Text style={[styles.emptySubtext, { color: colors.subtext }]}>{STRINGS.favorites.startAdding}</Text>
                    </View>
                }
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        padding: 20,
        borderBottomWidth: 1,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
    },
    listContent: {
        padding: 20,
    },
    card: {
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        flexDirection: 'row',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 2,
        borderWidth: 1,
    },
    cardContent: {
        flex: 1,
        paddingRight: 10,
    },
    quoteText: {
        fontSize: 16,
        lineHeight: 22,
        marginBottom: 6,
        fontStyle: 'italic',
    },
    quoteAuthor: {
        fontSize: 14,
        fontWeight: '600',
    },
    deleteBtn: {
        padding: 10,
    },
    emptyState: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 40,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 100,
    },
    emptyText: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    emptySubtext: {
        fontSize: 16,
        textAlign: 'center',
    }
});
