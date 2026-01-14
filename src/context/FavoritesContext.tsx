import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../lib/supabase';

type FavoritesContextType = {
    favorites: any[]; // Store full quote objects needed for display
    addFavorite: (quote: any) => Promise<void>;
    removeFavorite: (quoteId: string) => Promise<void>;
    isFavorite: (quoteId: string) => boolean;
};

const FavoritesContext = createContext<FavoritesContextType>({} as FavoritesContextType);

export const FavoritesProvider = ({ children }: { children: React.ReactNode }) => {
    const [favorites, setFavorites] = useState<any[]>([]);

    useEffect(() => {
        loadFavorites();
    }, []);

    const loadFavorites = async () => {
        // 1. Load Local
        const localRaw = await AsyncStorage.getItem('local_favorites_full');
        if (localRaw) setFavorites(JSON.parse(localRaw));

        // 2. Sync Supabase (Background)
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
            const { data } = await supabase.from('favorites').select('id, quotes (*)').order('created_at', { ascending: false });
            if (data) {
                const mapped = data.map((item: any) => ({
                    fav_id: item.id,
                    ...item.quotes
                }));
                // Merge strategies could be complex, for now Supabase wins or just replacement
                setFavorites(mapped);
                AsyncStorage.setItem('local_favorites_full', JSON.stringify(mapped));
            }
        }
    };

    const addFavorite = async (quote: any) => {
        // Optimistic UI Update
        const newFavs = [quote, ...favorites];
        setFavorites(newFavs);
        AsyncStorage.setItem('local_favorites_full', JSON.stringify(newFavs));

        // Backend Sync
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
            try {
                await supabase.from('favorites').insert({ user_id: user.id, quote_id: quote.id });
            } catch (e) {
                // Silently fail or track in analytics
                // console.log("Supabase sync failed", e);
            }
        }
    };

    const removeFavorite = async (quoteId: string) => {
        // Optimistic UI
        const newFavs = favorites.filter(q => q.id !== quoteId);
        setFavorites(newFavs);
        AsyncStorage.setItem('local_favorites_full', JSON.stringify(newFavs));

        // Backend Sync
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
            try {
                await supabase.from('favorites').delete().match({ user_id: user.id, quote_id: quoteId });
            } catch (e) {
                // Silently fail or track in analytics
                // console.log("Supabase sync failed", e);
            }
        }
    };

    const isFavorite = (quoteId: string) => {
        return favorites.some(q => q.id === quoteId);
    };

    return (
        <FavoritesContext.Provider value={{ favorites, addFavorite, removeFavorite, isFavorite }}>
            {children}
        </FavoritesContext.Provider>
    );
};

export const useFavorites = () => useContext(FavoritesContext);
