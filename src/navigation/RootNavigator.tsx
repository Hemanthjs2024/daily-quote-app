import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import * as Linking from 'expo-linking';
import { Alert } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Home, Search, Heart, Settings, Folder } from 'lucide-react-native';
import HomeScreen from '../screens/HomeScreen';
import BrowseScreen from '../screens/BrowseScreen';
import FavoritesScreen from '../screens/FavoritesScreen';
import SettingsScreen from '../screens/SettingsScreen';
import AuthScreen from '../screens/AuthScreen';
import CategoryScreen from '../screens/CategoryScreen';
import CollectionsScreen from '../screens/CollectionsScreen';
import CollectionDetailScreen from '../screens/CollectionDetailScreen';
import EditProfileScreen from '../screens/EditProfileScreen';
import UpdatePasswordScreen from '../screens/UpdatePasswordScreen';
import { supabase } from '../lib/supabase';
import { Session, AuthChangeEvent } from '@supabase/supabase-js';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTheme } from '../context/ThemeContext';
import { COLORS } from '../constants/theme';
import { StatusBar } from 'expo-status-bar';
import { WebLayoutWrapper } from '../components/WebLayoutWrapper';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function TabNavigator() {
    const { colors } = useTheme();

    return (
        <Tab.Navigator
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: COLORS.accent,
                tabBarInactiveTintColor: colors.subtext,
                tabBarStyle: {
                    borderTopColor: colors.border,
                    backgroundColor: colors.background,
                    height: 70, // Increased height for web visibility
                    paddingBottom: 12,
                    paddingTop: 8,
                }
            }}
        >
            <Tab.Screen
                name="HomeTab"
                component={HomeScreen}
                options={{
                    tabBarLabel: 'Home',
                    tabBarIcon: ({ color, size }) => <Home color={color} size={size} />
                }}
            />
            <Tab.Screen
                name="BrowseTab"
                component={BrowseScreen}
                options={{
                    tabBarLabel: 'Browse',
                    tabBarIcon: ({ color, size }) => <Search color={color} size={size} />
                }}
            />
            <Tab.Screen
                name="CollectionsTab"
                component={CollectionsScreen}
                options={{
                    tabBarLabel: 'Collections',
                    tabBarIcon: ({ color, size }) => <Folder color={color} size={size} />
                }}
            />
            <Tab.Screen
                name="FavoritesTab"
                component={FavoritesScreen}
                options={{
                    tabBarLabel: 'Favorites',
                    tabBarIcon: ({ color, size }) => <Heart color={color} size={size} />
                }}
            />
            <Tab.Screen
                name="SettingsTab"
                component={SettingsScreen}
                options={{
                    tabBarLabel: 'Settings',
                    tabBarIcon: ({ color, size }) => <Settings color={color} size={size} />,
                    title: 'Settings'
                }}
            />
        </Tab.Navigator>
    );
}

export default function RootNavigator() {
    const { isDarkMode } = useTheme();
    const [session, setSession] = useState<Session | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }: { data: { session: Session | null } }) => {
            setSession(session);
            setIsLoading(false);
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event: AuthChangeEvent, session: Session | null) => {
            setSession(session);
            setIsLoading(false);
        });

        return () => subscription.unsubscribe();
    }, []);

    useEffect(() => {
        // Handle deep links when app is already open
        const handleDeepLink = ({ url }: { url: string }) => {
            if (url) {
                handleUrl(url);
            }
        };

        const subscription = Linking.addEventListener('url', handleDeepLink);

        // Handle deep links when app is cold launched
        Linking.getInitialURL().then((url) => {
            if (url) {
                handleUrl(url);
            }
        });

        // Auth state listener for recovery
        const { data: { subscription: authStatsSub } } = supabase.auth.onAuthStateChange(async (event: AuthChangeEvent, session: Session | null) => {
            if (event === 'PASSWORD_RECOVERY') {
                // Determine if we have a navigation ref available or just rely on state
                // Ideally, we would navigate to UpdatePassword here.
                // But we handle this via URL detection mostly.
            }
        });

        return () => {
            subscription.remove();
            authStatsSub.unsubscribe();
        }
    }, []);

    const handleUrl = async (url: string) => {
        try {
            if (url.includes('reset-callback')) {
                let access_token, refresh_token;

                // 1. Try Hash parsing (standard Supabase)
                const hashIndex = url.indexOf('#');
                if (hashIndex !== -1) {
                    const hashParams = url.substring(hashIndex + 1).split('&');
                    hashParams.forEach(param => {
                        const [key, value] = param.split('=');
                        if (key === 'access_token') access_token = value;
                        if (key === 'refresh_token') refresh_token = value;
                    });
                }

                // 2. Try Query parsing (Fallback if Supabase redirected with query params)
                if (!access_token || !refresh_token) {
                    const queryIndex = url.indexOf('?');
                    if (queryIndex !== -1) {
                        const queryParams = url.substring(queryIndex + 1).split('&');
                        queryParams.forEach(param => {
                            const [key, value] = param.split('=');
                            if (key === 'access_token') access_token = value;
                            if (key === 'refresh_token') refresh_token = value;
                        });
                    }
                }

                if (access_token && refresh_token) {
                    const { error } = await supabase.auth.setSession({
                        access_token,
                        refresh_token
                    });
                    if (error) {
                        console.error("Error setting session:", error);
                        Alert.alert("Reset Error", "Could not log you in. " + error.message);
                    }
                }
            }
        } catch (e) {
            console.error("Deep link handler error:", e);
        }
    };

    if (isLoading) {
        return null;
    }

    const linking = {
        prefixes: [Linking.createURL('/'), 'dailyquote://'],
        config: {
            screens: {
                Auth: 'reset-callback',
                UpdatePassword: 'update-password',
            },
        },
    };

    return (
        <WebLayoutWrapper>
            <StatusBar style={isDarkMode ? 'light' : 'dark'} />
            <NavigationContainer linking={linking}>
                <Stack.Navigator screenOptions={{ headerShown: false }}>
                    {session ? (
                        <>
                            <Stack.Screen name="MainTabs" component={TabNavigator} />
                            <Stack.Screen name="Category" component={CategoryScreen} />
                            <Stack.Screen name="CollectionDetail" component={CollectionDetailScreen} />
                            <Stack.Screen name="EditProfile" component={EditProfileScreen} options={{ presentation: 'modal' }} />
                            <Stack.Screen name="UpdatePassword" component={UpdatePasswordScreen} />
                        </>
                    ) : (
                        <Stack.Screen name="Auth" component={AuthScreen} />
                    )}
                </Stack.Navigator>
            </NavigationContainer>
        </WebLayoutWrapper>
    );
}
