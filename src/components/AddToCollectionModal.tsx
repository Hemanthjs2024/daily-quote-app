import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, FlatList, TextInput, ActivityIndicator, Alert } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { supabase } from '../lib/supabase';
import { STRINGS } from '../constants/strings';
import { handleError } from '../utils/errorHandler';
import { Folder, Plus, X, Check } from 'lucide-react-native';

interface Collection {
    id: string;
    name: string;
    user_id: string;
    created_at: string;
}

interface AddToCollectionModalProps {
    visible: boolean;
    onClose: () => void;
    quote?: {
        id: string;
        text: string;
        author: string;
    };
}

export default function AddToCollectionModal({ visible, onClose, quote }: AddToCollectionModalProps) {
    const { colors } = useTheme();
    const [collections, setCollections] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [isCreating, setIsCreating] = useState(false);
    const [newCollectionName, setNewCollectionName] = useState('');
    const [collectionStatus, setCollectionStatus] = useState<Record<string, boolean>>({});

    useEffect(() => {
        if (visible && quote?.id) {
            fetchCollections();
        }
    }, [visible, quote?.id]);

    const fetchCollections = async (currentUser?: any) => {
        setLoading(true);
        try {
            const user = currentUser || (await supabase.auth.getUser()).data.user;
            if (!user) return;

            const { data, error } = await supabase
                .from('collections')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false });

            if (error) throw error;

            const fetchedCollections: Collection[] = data || [];
            setCollections(fetchedCollections);

            if (quote?.id) {
                await checkExistingCollections(fetchedCollections, quote.id);
            }
        } catch (error) {
            handleError(error, STRINGS.common.errorFetchingCollections);
        } finally {
            setLoading(false);
        }
    };

    const checkExistingCollections = async (cols: Collection[], currentQuoteId: string) => {
        try {
            const { data, error } = await supabase
                .from('collection_items')
                .select('collection_id')
                .eq('quote_id', currentQuoteId);

            if (error) throw error;

            const existingIds = new Set(data?.map((item: any) => item.collection_id));
            const status: Record<string, boolean> = {};
            cols.forEach(c => {
                status[c.id] = existingIds.has(c.id);
            });
            setCollectionStatus(status);
        } catch (error) {
            handleError(error, STRINGS.common.errorCheckingCollections);
        }
    };

    const toggleCollection = async (collectionId: string) => {
        if (!quote?.id) {
            handleError(new Error("Quote ID is missing."), STRINGS.common.error);
            return;
        }
        try {
            const isAdded = collectionStatus[collectionId];

            if (isAdded) {
                // Remove
                const { error } = await supabase
                    .from('collection_items')
                    .delete()
                    .match({ collection_id: collectionId, quote_id: quote.id });
                if (error) throw error;
            } else {
                // Add
                const { error } = await supabase
                    .from('collection_items')
                    .insert({ collection_id: collectionId, quote_id: quote.id });
                if (error) throw error;
            }

            setCollectionStatus(prev => ({
                ...prev,
                [collectionId]: !isAdded
            }));
        } catch (error: any) {
            handleError(error, STRINGS.common.errorUpdatingCollection);
        }
    };

    const createCollection = async () => {
        if (!newCollectionName.trim()) {
            Alert.alert(STRINGS.common.error, STRINGS.collections.collectionNameRequired);
            return;
        }

        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                handleError(new Error("User not authenticated."), STRINGS.common.error);
                return;
            }
            if (!quote?.id) {
                handleError(new Error("Quote ID is missing."), STRINGS.common.error);
                return;
            }

            const { data, error } = await supabase
                .from('collections')
                .insert({ user_id: user.id, name: newCollectionName.trim() })
                .select()
                .single();

            if (error) throw error;

            setNewCollectionName('');
            setIsCreating(false);

            // Add quote to new collection
            if (data) {
                const { error: itemError } = await supabase
                    .from('collection_items')
                    .insert({ collection_id: data.id, quote_id: quote.id });
                if (itemError) throw itemError;

                // Refresh collections and their status
                await fetchCollections(user);
            }
        } catch (error: any) {
            handleError(error, STRINGS.common.errorCreatingCollection);
        }
    };

    const renderItem = ({ item }: { item: Collection }) => {
        const isSelected = collectionStatus[item.id];
        return (
            <TouchableOpacity
                style={[
                    styles.item,
                    { backgroundColor: isSelected ? colors.favorite + '20' : colors.card, borderColor: isSelected ? colors.favorite : colors.border }
                ]}
                onPress={() => toggleCollection(item.id)}
            >
                <View style={styles.itemLeft}>
                    <Folder size={20} color={isSelected ? colors.favorite : colors.text} />
                    <Text style={[styles.itemText, { color: isSelected ? colors.favorite : colors.text }]}>{item.name}</Text>
                </View>
                {isSelected && <Check size={20} color={colors.favorite} />}
            </TouchableOpacity>
        );
    };

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
                <TouchableOpacity activeOpacity={1} style={[styles.content, { backgroundColor: colors.background }]}>
                    <View style={[styles.header, { borderBottomColor: colors.border }]}>
                        <Text style={[styles.title, { color: colors.text }]}>{STRINGS.collections.saveToCollection}</Text>
                        <TouchableOpacity onPress={onClose}>
                            <X size={24} color={colors.text} />
                        </TouchableOpacity>
                    </View>

                    {isCreating ? (
                        <View style={styles.createContainer}>
                            <TextInput
                                style={[styles.input, { color: colors.text, borderColor: colors.border }]}
                                placeholder={STRINGS.collections.createPlaceholder}
                                placeholderTextColor={colors.subtext}
                                value={newCollectionName}
                                onChangeText={setNewCollectionName}
                                autoFocus
                            />
                            <View style={styles.createActions}>
                                <TouchableOpacity onPress={() => setIsCreating(false)} style={styles.cancelBtn}>
                                    <Text style={{ color: colors.subtext }}>{STRINGS.common.cancel}</Text>
                                </TouchableOpacity>
                                <TouchableOpacity onPress={createCollection} style={[styles.createBtn, { backgroundColor: colors.primary }]}>
                                    <Text style={{ color: colors.buttonText }}>{STRINGS.common.create}</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    ) : (
                        <TouchableOpacity style={styles.createTrigger} onPress={() => setIsCreating(true)}>
                            <Plus size={20} color={colors.favorite} />
                            <Text style={[styles.createTriggerText, { color: colors.favorite }]}>{STRINGS.collections.createNew}</Text>
                        </TouchableOpacity>
                    )}

                    {loading ? (
                        <ActivityIndicator size="large" color={colors.text} style={{ marginTop: 20 }} />
                    ) : (
                        <FlatList
                            data={collections}
                            renderItem={renderItem}
                            keyExtractor={item => item.id}
                            contentContainerStyle={styles.list}
                            ListEmptyComponent={
                                <Text style={[styles.emptyListText, { color: colors.subtext }]}>
                                    {STRINGS.collections.noCollectionsYet}
                                </Text>
                            }
                        />
                    )}
                </TouchableOpacity>
            </TouchableOpacity>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    content: {
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        height: '60%',
        padding: 20,
        width: '100%',
        maxWidth: 480,
        alignSelf: 'center',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingBottom: 15,
        borderBottomWidth: 1,
        marginBottom: 10,
    },
    title: { fontSize: 20, fontWeight: 'bold' },
    createTrigger: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 15,
        gap: 10,
    },
    createTriggerText: { fontSize: 16, fontWeight: '600' },
    createContainer: { marginVertical: 10 },
    input: {
        borderWidth: 1,
        borderRadius: 8,
        padding: 10,
        fontSize: 16,
        marginBottom: 10,
    },
    createActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, alignItems: 'center' },
    cancelBtn: { padding: 10 },
    createBtn: {
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 8,
    },
    list: { paddingBottom: 20 },
    item: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
        borderRadius: 12,
        marginBottom: 8,
        borderWidth: 1,
    },
    itemLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    itemText: { fontSize: 16, fontWeight: '500' },
    emptyListText: {
        textAlign: 'center',
        marginTop: 20,
        fontSize: 14,
    },
});
