import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ActivityIndicator, Alert, SafeAreaView, KeyboardAvoidingView, Platform } from 'react-native';
import { supabase } from '../lib/supabase';
import { useTheme } from '../context/ThemeContext';
import { COLORS } from '../constants/theme';

export default function UpdatePasswordScreen({ navigation }: any) {
    const { colors, isDarkMode } = useTheme();
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleUpdatePassword() {
        if (password.length < 6) {
            Alert.alert("Error", "Password must be at least 6 characters");
            return;
        }

        setLoading(true);
        try {
            const { error } = await supabase.auth.updateUser({ password: password });
            if (error) throw error;

            Alert.alert("Success", "Your password has been updated!");
            navigation.navigate('MainTabs');
        } catch (error: any) {
            Alert.alert("Error", error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1, padding: 25, justifyContent: 'center' }}
            >
                <View style={styles.header}>
                    <Text style={[styles.title, { color: colors.text }]}>New Password</Text>
                    <Text style={[styles.subtitle, { color: colors.subtext }]}>
                        Enter your new password below.
                    </Text>
                </View>

                <View style={styles.form}>
                    <View style={[styles.inputContainer, { backgroundColor: isDarkMode ? '#333' : '#f5f5f5' }]}>
                        <TextInput
                            style={[styles.input, { color: colors.text }]}
                            placeholder="New Password"
                            placeholderTextColor={colors.subtext}
                            onChangeText={setPassword}
                            value={password}
                            secureTextEntry
                            autoCapitalize="none"
                        />
                    </View>

                    <TouchableOpacity
                        style={[styles.button, { backgroundColor: COLORS.accent }]}
                        onPress={handleUpdatePassword}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.buttonText}>Update Password</Text>
                        )}
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { marginBottom: 40 },
    title: { fontSize: 32, fontWeight: 'bold', marginBottom: 10 },
    subtitle: { fontSize: 16 },
    form: { gap: 15 },
    inputContainer: {
        borderRadius: 12,
        paddingHorizontal: 15,
        height: 55,
        justifyContent: 'center',
    },
    input: { fontSize: 16, height: '100%' },
    button: {
        height: 55,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10,
        shadowColor: COLORS.accent,
        shadowOpacity: 0.3,
        shadowOffset: { width: 0, height: 5 },
        shadowRadius: 10,
        elevation: 5,
    },
    buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
});
