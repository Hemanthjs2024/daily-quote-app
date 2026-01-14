import React, { createContext, useState, useContext, useEffect } from 'react';
import { Appearance } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type ThemeName = 'Light' | 'Dark' | 'Ocean' | 'Sunset';
export type FontSize = 'small' | 'medium' | 'large';

type ThemeContextType = {
    themeName: ThemeName;
    setThemeName: (name: ThemeName) => void;
    isDarkMode: boolean; // Computed helper
    toggleTheme: () => void; // Legacy helper
    accentColor: string;
    colors: any;
    fontSize: FontSize;
    setFontSize: (size: FontSize) => void;
};

// Palettes
const Palettes = {
    Light: { background: '#ffffff', text: '#333333', subtext: '#666666', card: '#ffffff', border: '#eeeeee', tint: '#333', favorite: '#ff4081' },
    Dark: { background: '#121212', text: '#ffffff', subtext: '#aaaaaa', card: '#1e1e1e', border: '#333333', tint: '#fff', favorite: '#ff4081' },
    Ocean: { background: '#0f172a', text: '#e2e8f0', subtext: '#94a3b8', card: '#1e293b', border: '#334155', tint: '#38bdf8', favorite: '#ff4081' },
    Sunset: { background: '#2a1a1f', text: '#ffe4e1', subtext: '#d8bfd8', card: '#492830', border: '#6d3d4b', tint: '#fb7185', favorite: '#ff4081' },
};

const ThemeContext = createContext<ThemeContextType>({} as any);

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
    const systemScheme = Appearance.getColorScheme();
    const [themeName, setThemeName] = useState<ThemeName>('Light');
    const [fontSize, setFontSizeState] = useState<FontSize>('medium');

    useEffect(() => {
        loadSettings();
    }, []);

    const loadSettings = async () => {
        try {
            const storedTheme = await AsyncStorage.getItem('theme_name');
            const storedFont = await AsyncStorage.getItem('font_size');

            if (storedTheme) setThemeName(storedTheme as ThemeName);
            else setThemeName(systemScheme === 'dark' ? 'Dark' : 'Light');

            if (storedFont) setFontSizeState(storedFont as FontSize);
        } catch (e) { }
    };

    const handleSetTheme = (name: ThemeName) => {
        setThemeName(name);
        AsyncStorage.setItem('theme_name', name);
    };

    const handleSetFontSize = (size: FontSize) => {
        setFontSizeState(size);
        AsyncStorage.setItem('font_size', size);
    };

    const toggleTheme = () => {
        // Simple toggle for legacy support: Light <-> Dark
        const next = themeName === 'Light' ? 'Dark' : 'Light';
        handleSetTheme(next);
    };

    const colors = Palettes[themeName] || Palettes.Light;
    const isDarkMode = themeName !== 'Light'; // Rough approximation for status bar

    return (
        <ThemeContext.Provider value={{
            themeName,
            setThemeName: handleSetTheme,
            isDarkMode,
            toggleTheme,
            accentColor: colors.tint, // Dynamic accent 
            colors,
            fontSize,
            setFontSize: handleSetFontSize
        }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => useContext(ThemeContext);
