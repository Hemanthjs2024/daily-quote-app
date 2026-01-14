import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Access env variables. In Expo, usually process.env.EXPO_PUBLIC_...
// The user needs to set these in .env
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';

// Basic validation to prevent runtime crash if keys are missing/empty
const isValidUrl = (url: string) => {
    try {
        return Boolean(new URL(url));
    } catch (e) {
        return false;
    }
};

const mockSupabase = {
    auth: {
        getSession: () => Promise.resolve({ data: { session: null }, error: null }),
        getUser: () => Promise.resolve({ data: { user: null }, error: null }),
        onAuthStateChange: (callback: any) => {
            // Trigger a fake event if needed, or just return sub
            return { data: { subscription: { unsubscribe: () => { } } } };
        },
        signInWithPassword: ({ email }: any) => {

            return Promise.resolve({
                data: {
                    user: { id: 'mock-user-id', email: email || 'test@example.com' },
                    session: { access_token: 'mock-token' }
                },
                error: null
            });
        },
        signUp: ({ email }: any) => {
            return Promise.resolve({
                data: { user: { id: 'mock-user-id', email: email }, session: null },
                error: null
            });
        },
        signOut: () => Promise.resolve({ error: null }),
    },
    from: (table: string) => ({
        select: (columns?: string) => ({
            range: () => ({
                single: () => Promise.resolve({ data: { text: "Focus on the step in front of you, not the whole staircase.", author: "Unknown", category: "Motivation", id: "mock-1" }, error: null }),
                data: [
                    { id: '1', text: "The only way to do great work is to love what you do.", author: "Steve Jobs", category: "Motivation" },
                    { id: '2', text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt", category: "Motivation" },
                    { id: '3', text: "Success is not final, failure is not fatal.", author: "Winston Churchill", category: "Success" }
                ],
                error: null
            }),
            order: () => Promise.resolve({ data: [], error: null }),
            match: () => Promise.resolve({ data: [], error: null }),
            eq: () => Promise.resolve({ data: [], error: null }), // Added eq support
            single: () => Promise.resolve({ data: null, error: { message: "Mock: Data not found" } }),
        }),
        insert: () => Promise.resolve({ data: null, error: null }), // Assume success
        delete: () => ({
            match: () => Promise.resolve({ data: null, error: null })
        }),
    }),
} as any;

export const supabase = (isValidUrl(supabaseUrl) && supabaseAnonKey)
    ? createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
            storage: AsyncStorage,
            autoRefreshToken: true,
            persistSession: true,
            detectSessionInUrl: true,
            flowType: 'pkce',
        },
    })
    : mockSupabase;
