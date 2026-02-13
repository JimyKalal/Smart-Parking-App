import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import * as Notifications from 'expo-notifications';
import { useAuth } from './AuthContext';
import { router } from 'expo-router';
import { NotificationService } from '../services/NotificationService';

// Configure notification handler
try {
    Notifications.setNotificationHandler({
        handleNotification: async () => ({
            shouldShowAlert: true,
            shouldPlaySound: true,
            shouldSetBadge: true,
            shouldShowBanner: true,
            shouldShowList: true,
        }),
    });
} catch (error) {
    console.warn('Error setting notification handler:', error);
}

interface NotificationContextType {
    expoPushToken: string | null;
    notification: Notifications.Notification | null;
}

const NotificationContext = createContext<NotificationContextType>({
    expoPushToken: null,
    notification: null,
});

export const useNotifications = () => useContext(NotificationContext);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [expoPushToken, setExpoPushToken] = useState<string | null>(null);
    const [notification, setNotification] = useState<Notifications.Notification | null>(null);
    const notificationListener = useRef<Notifications.Subscription | undefined>(undefined);
    const responseListener = useRef<Notifications.Subscription | undefined>(undefined);
    const { user, token } = useAuth();

    useEffect(() => {
        const registerToken = async () => {
            const tokenStr = await NotificationService.registerForPushNotificationsAsync();
            if (tokenStr) {
                setExpoPushToken(tokenStr);
                // Send token to backend if user is logged in
                if (user && user.id && token) {
                    await NotificationService.sendPushTokenToBackend(tokenStr, user.id, token);
                }
            }
        };

        registerToken();

        // Listener for notifications received while app is foregrounded
        notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
            setNotification(notification);
        });

        // Listener for when user taps on notification
        responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
            const data = response.notification.request.content.data;

            // Handle deep linking
            if (data.screen === 'ActiveBooking') {
                router.push('/(tabs)/bookings');
            } else if (data.screen === 'Wallet') {
                router.push('/wallet');
            }
        });

        return () => {
            if (notificationListener.current) {
                notificationListener.current.remove();
            }
            if (responseListener.current) {
                responseListener.current.remove();
            }
        };
    }, [user, token]);

    return (
        <NotificationContext.Provider value={{ expoPushToken, notification }}>
            {children}
        </NotificationContext.Provider>
    );
};
