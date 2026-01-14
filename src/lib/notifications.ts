import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
    }),
});

export async function registerForPushNotificationsAsync() {
    let token;

    if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('daily-quote', {
            name: 'Daily Quote',
            importance: Notifications.AndroidImportance.MAX,
            vibrationPattern: [0, 250, 250, 250],
            lightColor: '#FF231F7C',
        });
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
    }

    if (finalStatus !== 'granted') {
        return;
    }

    // We don't strictly need the token for local notifications, but good to have if we go remote later
    // token = (await Notifications.getExpoPushTokenAsync()).data;

    return true;
}

export async function scheduleDailyNotification(hour: number, minute: number, quoteText: string = "Time for your daily dose of inspiration!") {
    await Notifications.cancelAllScheduledNotificationsAsync();

    const trigger: any = {
        hour,
        minute,
        repeats: true,
    };

    await Notifications.scheduleNotificationAsync({
        content: {
            title: "Daily Quote",
            body: quoteText,
            data: { url: 'daily-quote-mobile://home' }, // Deep link if needed
        },
        trigger,
    });
}

export async function cancelAllNotifications() {
    await Notifications.cancelAllScheduledNotificationsAsync();
}
