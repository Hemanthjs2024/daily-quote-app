import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import RootNavigator from './src/navigation/RootNavigator';
import { ThemeProvider } from './src/context/ThemeContext';
import { FavoritesProvider } from './src/context/FavoritesContext';

export default function App() {
    return (
        <SafeAreaProvider>
            <ThemeProvider>
                <FavoritesProvider>
                    <RootNavigator />
                </FavoritesProvider>
            </ThemeProvider>
        </SafeAreaProvider>
    );
}
