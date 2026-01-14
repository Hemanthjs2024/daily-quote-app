import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Image, Alert, ActivityIndicator, SafeAreaView, Platform } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { supabase } from '../lib/supabase';
import { Camera, Save, X } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { decode } from 'base64-arraybuffer';
import { STRINGS } from '../constants/strings';
import { handleError } from '../utils/errorHandler';

export default function EditProfileScreen({ navigation }: any) {
    const { colors, isDarkMode } = useTheme();
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [username, setUsername] = useState('');
    const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

    useEffect(() => {
        getProfile();
    }, []);

    async function getProfile() {
        try {
            setLoading(true);
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                setUsername(user.user_metadata?.username || '');
                setAvatarUrl(user.user_metadata?.avatar_url || null);
            }
        } catch (error) {
            handleError(error);
        } finally {
            setLoading(false);
        }
    }

    async function updateProfile() {
        try {
            setLoading(true);

            const updates = {
                username,
                avatar_url: avatarUrl,
                updated_at: new Date(),
            };

            const { error } = await supabase.auth.updateUser({
                data: updates
            });

            if (error) throw error;
            Alert.alert(STRINGS.common.success, STRINGS.profile.updated);
            navigation.goBack();
        } catch (error: any) {
            handleError(error);
        } finally {
            setLoading(false);
        }
    }

    async function pickImage() {
        try {
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.5,
                base64: true,
            });

            if (!result.canceled && result.assets && result.assets[0].base64) {
                await uploadImage(result.assets[0].base64);
            }
        } catch (error) {
            handleError(error, STRINGS.profile.pickError);
        }
    }

    async function uploadImage(base64Image: string) {
        try {
            setUploading(true);
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error("No user found");

            const fileName = `${user.id}/${Date.now()}.jpg`;

            const { error: uploadError } = await supabase.storage
                .from('avatars')
                .upload(fileName, decode(base64Image), {
                    contentType: 'image/jpeg',
                    upsert: true
                });

            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = supabase.storage
                .from('avatars')
                .getPublicUrl(fileName);

            setAvatarUrl(publicUrl);
        } catch (error: any) {
            handleError(error, STRINGS.profile.uploadError);
        } finally {
            setUploading(false);
        }
    }

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={[styles.header, { borderBottomColor: colors.border }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeBtn}>
                    <Text style={{ color: colors.text, fontSize: 16 }}>{STRINGS.common.cancel}</Text>
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: colors.text }]}>{STRINGS.profile.editProfile}</Text>
                <TouchableOpacity onPress={updateProfile} disabled={loading} style={styles.saveBtn}>
                    {loading ? <ActivityIndicator size="small" color={colors.favorite} /> : <Text style={{ color: colors.favorite, fontSize: 16, fontWeight: 'bold' }}>{STRINGS.common.save}</Text>}
                </TouchableOpacity>
            </View>

            <View style={styles.content}>
                <View style={styles.avatarSection}>
                    <TouchableOpacity onPress={pickImage} style={styles.avatarWrapper}>
                        {avatarUrl ? (
                            <Image source={{ uri: avatarUrl }} style={styles.avatar} />
                        ) : (
                            <View style={[styles.avatarPlaceholder, { backgroundColor: colors.border }]}>
                                <Camera size={40} color={colors.subtext} />
                            </View>
                        )}
                        {uploading && (
                            <View style={styles.uploadingOverlay}>
                                <ActivityIndicator color="#fff" />
                            </View>
                        )}
                        <View style={[styles.editBadge, { backgroundColor: colors.favorite }]}>
                            <Camera size={14} color="#fff" />
                        </View>
                    </TouchableOpacity>
                    <Text style={[styles.changePhotoText, { color: colors.favorite }]}>{STRINGS.profile.changePhoto}</Text>
                </View>

                <View style={styles.form}>
                    <Text style={[styles.label, { color: colors.subtext }]}>{STRINGS.profile.displayName}</Text>
                    <TextInput
                        style={[styles.input, { color: colors.text, backgroundColor: isDarkMode ? '#333' : '#f5f5f5', borderColor: colors.border }]}
                        value={username}
                        onChangeText={setUsername}
                        placeholder={STRINGS.profile.enterName}
                        placeholderTextColor={colors.subtext}
                    />
                </View>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 15,
        borderBottomWidth: 1,
    },
    headerTitle: { fontSize: 18, fontWeight: 'bold' },
    closeBtn: { padding: 5 },
    saveBtn: { padding: 5 },
    content: { padding: 20 },
    avatarSection: { alignItems: 'center', marginBottom: 30 },
    avatarWrapper: { position: 'relative', marginBottom: 15 },
    avatar: { width: 100, height: 100, borderRadius: 50 },
    avatarPlaceholder: {
        width: 100,
        height: 100,
        borderRadius: 50,
        alignItems: 'center',
        justifyContent: 'center',
    },
    uploadingOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.5)',
        borderRadius: 50,
        alignItems: 'center',
        justifyContent: 'center',
    },
    editBadge: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: 30,
        height: 30,
        borderRadius: 15,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: '#fff',
    },
    changePhotoText: { fontSize: 16, fontWeight: '600' },
    form: { gap: 10 },
    label: { fontSize: 13, fontWeight: '600', marginLeft: 5 },
    input: {
        fontSize: 16,
        padding: 15,
        borderRadius: 12,
        borderWidth: 1,
    }
});
