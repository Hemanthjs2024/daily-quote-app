import { Alert } from 'react-native';
import { STRINGS } from '../constants/strings';

/**
 * Standardized error handler for the application.
 * Logs the error to console (unless production) and shows a user-friendly alert.
 */
export const handleError = (error: any, customTitle?: string) => {
    // Log detailed error for debugging
    console.error("APP_ERROR:", error);

    const message = error?.message || String(error);
    const title = customTitle || STRINGS.common.error;

    Alert.alert(title, message);
};

/**
 * Silent error handler for background tasks or non-critical failures.
 * Only logs to console.
 */
export const handleSilentError = (error: any, context?: string) => {
    console.error(`SILENT_ERROR [${context || 'Unknown'}]:`, error);
};
