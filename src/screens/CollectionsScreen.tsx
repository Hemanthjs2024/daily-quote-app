import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, SafeAreaView, TextInput, Alert, ActivityIndicator } from 'react-native';
import { STRINGS } from '../constants/strings';
import { handleError } from '../utils/errorHandler';
import { useTheme } from '../context/ThemeContext';
import { supabase } from '../lib/supabase';
import { useFocusEffect } from '@react-navigation/native';
import { Folder, Plus, ChevronRight, Trash2 } from 'lucide-react-native';

export default function CollectionsScreen({ navigation }: any) {
    const { colors } = useTheme();
    const [collections, setCollections] = useState<any[]>([]);
    const [refreshing, setRefreshing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);
    const [newCollectionName, setNewCollectionName] = useState('');

    const fetchCollections = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const { data, error } = await supabase
                .from('collections')
                .select('*, collection_items(count)')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false });

            if (error) throw error;
            setCollections(data || []);
        } catch (error: any) {
            handleError(error, STRINGS.common.error);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchCollections();
        }, [])
    );

    const onRefresh = async () => {
        setRefreshing(true);
        await fetchCollections();
        setRefreshing(false);
    };

    const handleCreateCollection = async () => {
        if (!newCollectionName.trim()) return;

        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const { error } = await supabase
                .from('collections')
                .insert({ user_id: user.id, name: newCollectionName.trim() });

            if (error) throw error;

            setNewCollectionName('');
            setIsCreating(false);
            fetchCollections();
        } catch (error: any) {
            handleError(error, STRINGS.common.error);
        }
    };

    const handleDeleteCollection = async (id: string, name: string) => {
        Alert.alert(
            STRINGS.collections.deleteTitle,
            `${STRINGS.collections.deleteConfirm} "${name}"?`,
            [
                { text: STRINGS.common.cancel, style: 'cancel' },
                {
                    text: STRINGS.common.delete,
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            const { error } = await supabase
                                .from('collections')
                                .delete()
                                .eq('id', id);
                            if (error) throw error;
                            fetchCollections();
                        } catch (error: any) {
                            handleError(error, STRINGS.common.error);
                        }
                    }
                }
            ]
        );
    };

    const renderItem = ({ item }: { item: any }) => (
        <TouchableOpacity
            style={[styles.item, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => navigation.navigate('CollectionDetail', { id: item.id, name: item.name })}
        >
            <View style={styles.itemIcon}>
                <Folder size={24} color={colors.text} />
            </View>
            <View style={styles.itemContent}>
                <Text style={[styles.itemTitle, { color: colors.text }]}>{item.name}</Text>
                <Text style={[styles.itemCount, { color: colors.subtext }]}>
                    {item.collection_items?.[0]?.count || 0} {STRINGS.collections.items}
                </Text>
            </View>
            <TouchableOpacity onPress={() => handleDeleteCollection(item.id, item.name)} style={styles.deleteBtn}>
                <Trash2 size={20} color="#ff4444" />
            </TouchableOpacity>
            <ChevronRight size={20} color={colors.subtext} />
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={[styles.header, { borderBottomColor: colors.border }]}>
                <Text style={[styles.headerTitle, { color: colors.text }]}>{STRINGS.collections.title}</Text>
                <TouchableOpacity onPress={() => setIsCreating(!isCreating)}>
                    <Plus size={24} color={colors.text} />
                </TouchableOpacity>
            </View>

            {isCreating && (
                <View style={[styles.createContainer, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
                    <TextInput
                        style={[styles.input, { color: colors.text, borderColor: colors.border }]}
                        placeholder={STRINGS.collections.createPlaceholder}
                        placeholderTextColor={colors.subtext}
                        value={newCollectionName}
                        onChangeText={setNewCollectionName}
                        autoFocus
                    />
                    <TouchableOpacity style={[styles.createBtn, { backgroundColor: colors.text }]} onPress={handleCreateCollection}>
                        <Text style={[styles.createBtnText, { color: colors.background }]}>{STRINGS.common.create}</Text>
                    </TouchableOpacity>
                </View>
            )}

            <FlatList
                data={collections}
                renderItem={renderItem}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.listContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.text} />}
                ListEmptyComponent={
                    loading ? (
                        <View style={styles.emptyState}>
                            <ActivityIndicator size="large" color={colors.text} />
                        </View>
                    ) : (
                        <View style={styles.emptyState}>
                            <Text style={[styles.emptyText, { color: colors.subtext }]}>{STRINGS.collections.noCollections}</Text>
                            <Text style={[styles.emptySubtext, { color: colors.subtext }]}>{STRINGS.collections.createEmpty}</Text>
                        </View>
                    )
                }
                showsVerticalScrollIndicator={false}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: {
        padding: 20,
        borderBottomWidth: 1,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    headerTitle: { fontSize: 24, fontWeight: 'bold' },
    createContainer: {
        padding: 16,
        borderBottomWidth: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    input: {
        flex: 1,
        borderWidth: 1,
        borderRadius: 8,
        padding: 10,
        fontSize: 16,
    },
    createBtn: {
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 8,
    },
    createBtnText: { fontWeight: '600' },
    listContent: { padding: 20 },
    item: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 12,
        marginBottom: 12,
        borderWidth: 1,
    },
    itemIcon: { marginRight: 16 },
    itemContent: { flex: 1 },
    itemTitle: { fontSize: 18, fontWeight: '600' },
    itemCount: { fontSize: 14, marginTop: 4 },
    deleteBtn: { padding: 10, marginRight: 5 },
    emptyState: { alignItems: 'center', marginTop: 50 },
    emptyText: { fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
    emptySubtext: { fontSize: 14 },
});
