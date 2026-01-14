import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Switch, TouchableOpacity, ScrollView, SafeAreaView, Alert, Platform, Image } from 'react-native';
import { supabase } from '../lib/supabase';
import { COLORS } from '../constants/theme';
import { LogOut, User, Moon, Bell, Type, ChevronRight, Palette } from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { WidgetPreview } from 'react-native-android-widget';
import { QuoteWidget } from '../widgets/QuoteWidget';
import DateTimePicker from '@react-native-community/datetimepicker';
import { registerForPushNotificationsAsync, scheduleDailyNotification, cancelAllNotifications } from '../lib/notifications';

export default function SettingsScreen({ navigation }: any) {
    const { isDarkMode, toggleTheme, colors, themeName, setThemeName, fontSize, setFontSize } = useTheme();
    const [user, setUser] = useState<any>(null);
    const [notifications, setNotifications] = useState(true);
    const [notificationTime, setNotificationTime] = useState(new Date());

    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const init = async () => {
            setIsLoading(true);
            await Promise.all([loadProfile(), loadSettings()]);
            setIsLoading(false);
        };
        init();
    }, []);

    const loadProfile = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        setUser(user);
    };

    // ... (rest of loadSettings)

    // In Render:
    // ...
    <View>
        {isLoading ? (
            <Text style={[styles.profileName, { color: colors.text }]}>Loading...</Text>
        ) : (
            <Text style={[styles.profileName, { color: colors.text }]}>
                {user?.user_metadata?.username || user?.email || 'Guest User'}
            </Text>
        )}
        <Text style={styles.profileStatus}>{user ? user.email : 'Not Logged In'}</Text>
    </View>

    const loadSettings = async () => {
        const notif = await AsyncStorage.getItem('notifications_enabled');
        if (notif !== null) setNotifications(notif === 'true');

        const time = await AsyncStorage.getItem('notification_time');
        if (time) {
            setNotificationTime(new Date(time));
        } else {
            // Default 9 AM
            const d = new Date();
            d.setHours(9, 0, 0, 0);
            setNotificationTime(d);
        }
    };

    const handleLogout = async () => {
        const { error } = await supabase.auth.signOut();
        if (error) Alert.alert("Error", error.message);
        else setUser(null);
    };

    const toggleNotifications = async () => {
        const newVal = !notifications;
        setNotifications(newVal);
        await AsyncStorage.setItem('notifications_enabled', String(newVal));

        if (newVal) {
            const hasPerm = await registerForPushNotificationsAsync();
            if (hasPerm) {
                await scheduleDailyNotification(notificationTime.getHours(), notificationTime.getMinutes());
                Alert.alert("Notifications Enabled", `Daily quote scheduled for ${notificationTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`);
            } else {
                Alert.alert("Permission Denied", "We cannot send notifications without permission. Please enable them in system settings.");
                setNotifications(false);
            }
        } else {
            await cancelAllNotifications();
        }
    };

    const handleTimeChange = async (event: any, selectedDate?: Date) => {
        const currentDate = selectedDate || notificationTime;
        setNotificationTime(currentDate);
        await AsyncStorage.setItem('notification_time', currentDate.toISOString());

        if (notifications) {
            await scheduleDailyNotification(currentDate.getHours(), currentDate.getMinutes());
        }
    };

    const handleThemeChange = () => {
        Alert.alert(
            "Select Theme",
            "Choose your preferred look",
            [
                { text: "Light", onPress: () => setThemeName('Light') },
                { text: "Dark", onPress: () => setThemeName('Dark') },
                { text: "Ocean (Blue)", onPress: () => setThemeName('Ocean') },
                { text: "Sunset (Pink)", onPress: () => setThemeName('Sunset') },
                { text: "Cancel", style: "cancel" }
            ]
        );
    };

    const handleFontSizeChange = () => {
        Alert.alert(
            "Select Font Size",
            "Choose quote text size",
            [
                { text: "Small", onPress: () => setFontSize('small') },
                { text: "Medium", onPress: () => setFontSize('medium') },
                { text: "Large", onPress: () => setFontSize('large') },
                { text: "Cancel", style: "cancel" }
            ]
        );
    };

    // Re-declare SettingItem to be safe, or just reuse if existing matches
    const SettingItem = ({ icon: Icon, label, value, onPress, type = 'arrow', switchValue }: any) => (
        <TouchableOpacity
            style={[styles.item, { borderBottomColor: colors.border }]}
            onPress={onPress}
            disabled={type === 'switch'}
        >
            <View style={styles.itemLeft}>
                <View style={[styles.iconBox, { backgroundColor: isDarkMode ? '#333' : '#f5f5f5' }]}>
                    <Icon size={20} color={colors.text} />
                </View>
                <Text style={[styles.itemLabel, { color: colors.text }]}>{label}</Text>
            </View>
            {type === 'switch' ? (
                <Switch
                    value={switchValue}
                    onValueChange={onPress}
                    trackColor={{ false: "#e0e0e0", true: COLORS.accent }}
                    thumbColor={Platform.OS === 'android' ? '#f4f3f4' : ''}
                />
            ) : (
                <View style={styles.itemRight}>
                    {value && <Text style={styles.itemValue}>{value}</Text>}
                    <ChevronRight size={20} color={colors.subtext} />
                </View>
            )}
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={[styles.header, { backgroundColor: colors.background }]}>
                <Text style={[styles.headerTitle, { color: colors.text }]}>Settings</Text>
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Account Section */}
                <Text style={styles.sectionHeader}>ACCOUNT</Text>
                <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    <TouchableOpacity
                        style={styles.profileHeader}
                        onPress={() => navigation.navigate('EditProfile')}
                        activeOpacity={0.7}
                    >
                        <View style={styles.avatar}>
                            {user?.user_metadata?.avatar_url ? (
                                <Image source={{ uri: user.user_metadata.avatar_url }} style={{ width: 60, height: 60, borderRadius: 30 }} />
                            ) : (
                                <User size={30} color="#fff" />
                            )}
                        </View>
                        <View style={{ flex: 1 }}>
                            {/* Display Username if available, else Email, else Guest */}
                            <Text style={[styles.profileName, { color: colors.text }]}>
                                {user?.user_metadata?.username || user?.email || 'Guest User'}
                            </Text>
                            <Text style={styles.profileStatus}>{user ? user.email : 'Not Logged In'}</Text>
                        </View>
                        <ChevronRight size={20} color={colors.subtext} />
                    </TouchableOpacity>
                </View>

                {/* Preferences */}
                <Text style={styles.sectionHeader}>PREFERENCES</Text>
                <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    <SettingItem
                        icon={Moon}
                        label="Dark Mode"
                        type="switch"
                        switchValue={isDarkMode}
                        onPress={toggleTheme}
                    />
                    <SettingItem
                        icon={Bell}
                        label="Daily Notifications"
                        type="switch"
                        switchValue={notifications}
                        onPress={toggleNotifications}
                    />

                    {notifications && (
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.border }}>
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <View style={[styles.iconBox, { backgroundColor: 'transparent' }]}>
                                    {/* Empty spacer or custom icon for time */}
                                </View>
                                <Text style={[styles.itemLabel, { color: colors.text, fontSize: 14 }]}>Time</Text>
                            </View>
                            {/* Time Picker - Web compatible */}
                            {Platform.OS === 'web' ? (
                                <input
                                    type="time"
                                    value={`${String(notificationTime.getHours()).padStart(2, '0')}:${String(notificationTime.getMinutes()).padStart(2, '0')}`}
                                    onChange={(e) => {
                                        const [hours, minutes] = e.target.value.split(':');
                                        const newDate = new Date(notificationTime);
                                        newDate.setHours(parseInt(hours), parseInt(minutes));
                                        handleTimeChange(null, newDate);
                                    }}
                                    style={{
                                        backgroundColor: isDarkMode ? '#333' : '#f5f5f5',
                                        color: colors.text,
                                        border: 'none',
                                        padding: '8px 12px',
                                        borderRadius: '8px',
                                        fontSize: '14px'
                                    }}
                                />
                            ) : (
                                <DateTimePicker
                                    testID="dateTimePicker"
                                    value={notificationTime}
                                    mode="time"
                                    is24Hour={false}
                                    display={Platform.OS === 'ios' ? 'compact' : 'default'}
                                    onChange={handleTimeChange}
                                    style={{ width: 100 }}
                                    themeVariant={isDarkMode ? 'dark' : 'light'}
                                />
                            )}
                        </View>
                    )}

                    {/* Theme Picker - Visual */}
                    <View style={{ paddingHorizontal: 20, paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: colors.border }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                            <View style={[styles.iconBox, { backgroundColor: isDarkMode ? '#333' : '#f5f5f5' }]}>
                                <Palette size={20} color={colors.text} />
                            </View>
                            <Text style={[styles.itemLabel, { color: colors.text }]}>App Theme</Text>
                        </View>
                        <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
                            {[
                                { name: 'Light', color: '#ffffff', textColor: '#000' },
                                { name: 'Dark', color: '#1a1a1a', textColor: '#fff' },
                                { name: 'Ocean', color: '#4A90E2', textColor: '#fff' },
                                { name: 'Sunset', color: '#FF6B9D', textColor: '#fff' }
                            ].map((theme) => (
                                <TouchableOpacity
                                    key={theme.name}
                                    onPress={() => setThemeName(theme.name as any)}
                                    style={{
                                        flex: 1,
                                        minWidth: '45%',
                                        backgroundColor: theme.color,
                                        paddingVertical: 12,
                                        paddingHorizontal: 15,
                                        borderRadius: 10,
                                        borderWidth: themeName === theme.name ? 3 : 1,
                                        borderColor: themeName === theme.name ? COLORS.accent : '#ddd',
                                        alignItems: 'center'
                                    }}
                                >
                                    <Text style={{ color: theme.textColor, fontWeight: themeName === theme.name ? 'bold' : '500', fontSize: 14 }}>
                                        {theme.name}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    {/* Font Size Picker - Visual */}
                    <View style={{ paddingHorizontal: 20, paddingVertical: 15 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                            <View style={[styles.iconBox, { backgroundColor: isDarkMode ? '#333' : '#f5f5f5' }]}>
                                <Type size={20} color={colors.text} />
                            </View>
                            <Text style={[styles.itemLabel, { color: colors.text }]}>Font Size</Text>
                        </View>
                        <View style={{ flexDirection: 'row', gap: 10 }}>
                            {[
                                { size: 'small', label: 'Small', fontSize: 12 },
                                { size: 'medium', label: 'Medium', fontSize: 16 },
                                { size: 'large', label: 'Large', fontSize: 20 }
                            ].map((option) => (
                                <TouchableOpacity
                                    key={option.size}
                                    onPress={() => setFontSize(option.size as any)}
                                    style={{
                                        flex: 1,
                                        backgroundColor: isDarkMode ? '#333' : '#f5f5f5',
                                        paddingVertical: 12,
                                        borderRadius: 10,
                                        borderWidth: fontSize === option.size ? 3 : 1,
                                        borderColor: fontSize === option.size ? COLORS.accent : colors.border,
                                        alignItems: 'center'
                                    }}
                                >
                                    <Text style={{ color: colors.text, fontWeight: fontSize === option.size ? 'bold' : '500', fontSize: option.fontSize }}>
                                        {option.label}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                </View>

                {/* Widget Preview */}
                <Text style={styles.sectionHeader}>WIDGET PREVIEW (ANDROID)</Text>
                <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border, padding: 20, alignItems: 'center' }]}>
                    <Text style={{ color: colors.subtext, marginBottom: 10, textAlign: 'center' }}>
                        This is how the widget looks. To add it to your home screen, you need to build the APK.
                    </Text>
                    <WidgetPreview
                        renderWidget={() => (
                            <QuoteWidget
                                quote="Believe you can and you're halfway there."
                                author="Theodore Roosevelt"
                                themeColor="#1a1a2e"
                            />
                        )}
                        height={120}
                        width={260}
                    />
                </View>

                {/* Other */}
                <Text style={styles.sectionHeader}>OTHER</Text>
                <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    {user && (
                        <TouchableOpacity style={[styles.item, styles.logoutItem]} onPress={handleLogout}>
                            <View style={styles.itemLeft}>
                                <LogOut size={20} color="#ff4444" />
                                <Text style={[styles.itemLabel, { color: '#ff4444' }]}>Log Out</Text>
                            </View>
                        </TouchableOpacity>
                    )}
                    <View style={styles.versionContainer}>
                        <Text style={styles.versionText}>Version 1.0.0</Text>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        padding: 20,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
    },
    content: {
        flex: 1,
    },
    sectionHeader: {
        fontSize: 13,
        fontWeight: '600',
        color: '#888',
        marginTop: 25,
        marginBottom: 10,
        marginLeft: 25, // Align with inset section
        letterSpacing: 1,
    },
    section: {
        borderWidth: 1, // Full border for card look
        borderRadius: 16, // Curved edges
        overflow: 'hidden', // Clip children
        marginHorizontal: 20, // Inset from screen edges
        marginBottom: 10,
    },
    item: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 15,
        paddingHorizontal: 20,
        borderBottomWidth: 1,
    },
    itemLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconBox: {
        width: 32,
        height: 32,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 15,
    },
    itemLabel: {
        fontSize: 16,
    },
    itemRight: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    itemValue: {
        fontSize: 15,
        color: '#999',
        marginRight: 10,
    },
    profileHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 20,
    },
    avatar: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: COLORS.accent,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 15,
    },
    profileName: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    profileStatus: {
        fontSize: 14,
        color: '#888',
        marginTop: 2,
    },
    logoutItem: {
        borderBottomWidth: 0,
    },
    versionContainer: {
        padding: 20,
        alignItems: 'center',
    },
    versionText: {
        color: '#ccc',
    }
});
