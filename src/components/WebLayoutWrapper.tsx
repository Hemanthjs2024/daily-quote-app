import React from 'react';
import { View, StyleSheet, Platform, Dimensions, ScrollView } from 'react-native';

interface WebLayoutWrapperProps {
    children: React.ReactNode;
}

export const WebLayoutWrapper: React.FC<WebLayoutWrapperProps> = ({ children }) => {
    if (Platform.OS !== 'web') {
        return <>{children}</>;
    }

    return (
        <View style={styles.container}>
            <View style={styles.webContainer}>
                {children}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#1a1a1a', // Dark background for the "desktop" area
        alignItems: 'center',
        justifyContent: 'flex-start',
        minHeight: '100vh' as any,
    },
    webContainer: {
        flex: 1,
        width: '100%',
        maxWidth: 480, // Simulate mobile width
        backgroundColor: '#000',
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 0,
        },
        shadowOpacity: 0.5,
        shadowRadius: 20,
        elevation: 10,
        minHeight: '100vh' as any,
    },
});
