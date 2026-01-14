import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import * as Linking from 'expo-linking';
import { supabase } from '../lib/supabase';
import { useTheme } from '../context/ThemeContext';
import { COLORS } from '../constants/theme';
import { STRINGS } from '../constants/strings';

export default function AuthScreen() {
    const { colors, isDarkMode } = useTheme();
    const [isLogin, setIsLogin] = useState(true);
    const [isReset, setIsReset] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [username, setUsername] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleAuth() {
        setLoading(true);
        try {
            if (isReset) {
                const redirectUrl = Linking.createURL('reset-callback');

                const { error } = await supabase.auth.resetPasswordForEmail(email, {
                    redirectTo: redirectUrl,
                });
                if (error) throw error;
                Alert.alert(STRINGS.auth.checkEmail, STRINGS.auth.resetEmailSent + email);
                setIsReset(false);
                setIsLogin(true);
            } else if (isLogin) {
                const { error } = await supabase.auth.signInWithPassword({ email, password });
                if (error) throw error;
            } else {
                // Sign Up
                const { data, error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        data: { username },
                        emailRedirectTo: Linking.createURL('/'),
                    }
                });
                if (error) throw error;

                // Check if email confirmation is disabled (auto-confirmed)
                if (data?.user && data?.session) {
                    // User is auto-confirmed and logged in
                    Alert.alert(
                        STRINGS.auth.accountCreated,
                        'Welcome! Your account has been created successfully.'
                    );
                } else {
                    // Email confirmation required
                    Alert.alert(
                        "✉️ Verify Your Email",
                        `We've sent a verification link to ${email}\n\nPlease check your email inbox (and spam folder) and click the verification link to activate your account.\n\nAfter verifying, you can log in!`,
                        [{ text: "OK, Got it!" }]
                    );
                    setIsLogin(true);
                }
            }
        } catch (error: any) {
            Alert.alert(STRINGS.auth.error, error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={[styles.container, { backgroundColor: colors.background }]}
        >
            <View style={styles.header}>
                <Text style={[styles.title, { color: colors.text }]}>
                    {isReset ? STRINGS.auth.resetPassword : (isLogin ? STRINGS.auth.welcomeBack : STRINGS.auth.createAccount)}
                </Text>
                <Text style={[styles.subtitle, { color: colors.subtext }]}>
                    {isReset ? STRINGS.auth.resetSubtitle : (isLogin ? STRINGS.auth.signInSubtitle : STRINGS.auth.joinSubtitle)}
                </Text>
            </View>

            <View style={styles.form}>
                {!isLogin && !isReset && (
                    <View style={[styles.inputContainer, { backgroundColor: isDarkMode ? '#333' : '#f5f5f5' }]}>
                        <TextInput
                            style={[styles.input, { color: colors.text }]}
                            placeholder={STRINGS.auth.usernamePlaceholder}
                            placeholderTextColor={colors.subtext}
                            onChangeText={setUsername}
                            value={username}
                            autoCapitalize="none"
                        />
                    </View>
                )}

                <View style={[styles.inputContainer, { backgroundColor: isDarkMode ? '#333' : '#f5f5f5' }]}>
                    <TextInput
                        style={[styles.input, { color: colors.text }]}
                        placeholder={STRINGS.auth.emailPlaceholder}
                        placeholderTextColor={colors.subtext}
                        onChangeText={setEmail}
                        value={email}
                        autoCapitalize="none"
                        keyboardType="email-address"
                    />
                </View>

                {!isReset && (
                    <View style={[styles.inputContainer, { backgroundColor: isDarkMode ? '#333' : '#f5f5f5' }]}>
                        <TextInput
                            style={[styles.input, { color: colors.text }]}
                            placeholder={STRINGS.auth.passwordPlaceholder}
                            placeholderTextColor={colors.subtext}
                            onChangeText={setPassword}
                            value={password}
                            secureTextEntry
                            autoCapitalize="none"
                        />
                    </View>
                )}

                {isLogin && !isReset && (
                    <TouchableOpacity activeOpacity={0.7} onPress={() => setIsReset(true)} style={{ alignSelf: 'flex-end' }}>
                        <Text style={{ color: COLORS.accent, fontWeight: '600' }}>{STRINGS.auth.forgotPassword}</Text>
                    </TouchableOpacity>
                )}

                <TouchableOpacity
                    style={[styles.button, { backgroundColor: COLORS.accent }]}
                    onPress={handleAuth}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.buttonText}>
                            {isReset ? STRINGS.auth.sendResetLink : (isLogin ? STRINGS.auth.login : STRINGS.auth.signup)}
                        </Text>
                    )}
                </TouchableOpacity>

                <View style={styles.switchContainer}>
                    <Text style={{ color: colors.subtext }}>
                        {isReset ? STRINGS.auth.remembered : (isLogin ? STRINGS.auth.noAccount : STRINGS.auth.haveAccount)}
                    </Text>
                    <TouchableOpacity onPress={() => {
                        if (isReset) {
                            setIsReset(false);
                            setIsLogin(true);
                        } else {
                            setIsLogin(!isLogin);
                        }
                    }}>
                        <Text style={[styles.switchText, { color: COLORS.accent }]}>
                            {isReset ? STRINGS.auth.login : (isLogin ? STRINGS.auth.signup : STRINGS.auth.login)}
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 25, justifyContent: 'center' },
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
    input: {
        fontSize: 16,
        height: '100%',
        outlineStyle: 'none' as any, // Remove default outline on web
    },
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
    switchContainer: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
    switchText: { fontWeight: 'bold' }
});
