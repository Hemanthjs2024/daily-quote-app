import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, SafeAreaView, Alert, ActivityIndicator } from 'react-native';
import { STRINGS } from '../constants/strings';
import { handleError } from '../utils/errorHandler';
import { useTheme } from '../context/ThemeContext';
import { supabase } from '../lib/supabase';
import { Trash2, ChevronLeft } from 'lucide-react-native';

export default function CollectionDetailScreen({ route, navigation }: any) {
    const { id, name } = route.params;
    const { colors } = useTheme();
    const [quotes, setQuotes] = useState<any[]>([]);
    const [refreshing, setRefreshing] = useState(false);
    const [loading, setLoading] = useState(true);

    const fetchCollectionQuotes = async () => {
        try {
            setLoading(true);

            // Step 1: Get all quote IDs in this collection
            const { data: collectionItems, error: itemsError } = await supabase
                .from('collection_items')
                .select('quote_id')
                .eq('collection_id', id);

            if (itemsError) {
                console.error('Collection items fetch error:', itemsError);
                throw itemsError;
            }

            console.log('Collection items:', collectionItems);

            if (!collectionItems || collectionItems.length === 0) {
                console.log('No items in collection');
                setQuotes([]);
                return;
            }

            // Step 2: Fetch the actual quotes
            const quoteIds = collectionItems.map((item: any) => item.quote_id);
            console.log('Quote IDs to fetch:', quoteIds);

            const { data: quotesData, error: quotesError } = await supabase
                .from('quotes')
                .select('*')
                .in('id', quoteIds);

            if (quotesError) {
                console.error('Quotes fetch error:', quotesError);
                throw quotesError;
            }

            console.log('Fetched quotes:', quotesData);
            setQuotes(quotesData || []);
        } catch (error: any) {
            console.error('Error fetching collection:', error);
            handleError(error, STRINGS.common.error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCollectionQuotes();
    }, [id]);

    const onRefresh = async () => {
        setRefreshing(true);
        await fetchCollectionQuotes();
        setRefreshing(false);
    };

    const handleDeleteFromCollection = async (quoteId: string) => {
        try {
            const { error } = await supabase
                .from('collection_items')
                .delete()
                .match({ collection_id: id, quote_id: quoteId });

            if (error) throw error;
            fetchCollectionQuotes();
        } catch (error: any) {
            handleError(error, STRINGS.common.error);
        }
    };

    const renderItem = ({ item }: { item: any }) => (
        <View style={[styles.quoteCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.quoteText, { color: colors.text }]}>"{item.text}"</Text>
            <Text style={[styles.quoteAuthor, { color: colors.subtext }]}>- {item.author}</Text>

            <View style={styles.actions}>
                <TouchableOpacity
                    onPress={() => handleDeleteFromCollection(item.id)}
                    style={styles.actionBtn}
                >
                    <Trash2 size={20} color={colors.subtext} />
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={[styles.header, { borderBottomColor: colors.border }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <ChevronLeft size={24} color={colors.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: colors.text }]}>{name}</Text>
                <View style={{ width: 24 }} />
            </View>

            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={colors.text} />
                </View>
            ) : (
                <FlatList
                    data={quotes}
                    renderItem={renderItem}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.listContent}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.text} />}
                    ListEmptyComponent={
                        <View style={styles.emptyState}>
                            <Text style={[styles.emptyText, { color: colors.subtext }]}>{STRINGS.collections.emptyCollection}</Text>
                        </View>
                    }
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: {
        padding: 20,
        borderBottomWidth: 1,
        flexDirection: 'row',
        alignItems: 'center',
    },
    backBtn: { marginRight: 16 },
    headerTitle: { fontSize: 20, fontWeight: 'bold' },
    listContent: { padding: 20 },
    quoteCard: {
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
    },
    quoteText: { fontSize: 16, lineHeight: 22, marginBottom: 6, fontStyle: 'italic' },
    quoteAuthor: { fontSize: 14, fontWeight: '600', marginBottom: 8 },
    actions: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        paddingTop: 8,
    },
    actionBtn: { padding: 8 },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 50,
    },
    emptyState: { alignItems: 'center', marginTop: 50 },
    emptyText: { fontSize: 18, fontWeight: 'bold' },
});
