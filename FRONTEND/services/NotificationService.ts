import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import axios from 'axios';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { API_URL } from '../constants/Config';

export const NotificationService = {
    registerForPushNotificationsAsync: async () => {
        let token;

        if (Platform.OS === 'android') {
            try {
                await Notifications.setNotificationChannelAsync('default', {
                    name: 'default',
                    importance: Notifications.AndroidImportance.MAX,
                    vibrationPattern: [0, 250, 250, 250],
                    lightColor: '#2563eb',
                });
            } catch (error) {
                console.warn('Error setting notification channel:', error);
            }
        }

        if (Device.isDevice) {
            const { status: existingStatus } = await Notifications.getPermissionsAsync();
            let finalStatus = existingStatus;

            if (existingStatus !== 'granted') {
                const { status } = await Notifications.requestPermissionsAsync();
                finalStatus = status;
            }

            if (finalStatus !== 'granted') {
                alert('Failed to get push token for push notification!');
                return;
            }

            try {
                // You might want to move projectId to a config file or env variable
                const projectId = 'd43bb29d-afe3-4502-9f43-7dfac8c3bef8';
                token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
                console.log('Expo Push Token:', token);
            } catch (error) {
                console.error('Error getting push token:', error);
            }
        } else {
            console.log('Must use physical device for Push Notifications');
        }

        // Check if running in Expo Go
        if (Constants.executionEnvironment === ExecutionEnvironment.StoreClient) {
            console.log('Push notifications are not supported in Expo Go');
            return null; // Return null to avoid errors
        }

        return token;
    },

    sendPushTokenToBackend: async (pushToken: string, userId: string, authToken: string) => {
        try {
            console.log(`Sending push token to: ${API_URL}/users/${userId}/push-token`);
            await axios.post(
                `${API_URL}/users/${userId}/push-token`,
                { pushToken },
                {
                    headers: {
                        Authorization: `Bearer ${authToken}`,
                    },
                }
            );
            console.log('Push token registered successfully');
        } catch (error: any) {
            if (error.response?.status === 404) {
                console.warn(`User ${userId} not found (likely DB reset while app had stored user)`);
                // Optional: Trigger logout? But we are in a service.
            } else {
                console.error('Error registering push token:', error);
            }
        }
    },

    clearPushToken: async (userId: string, authToken: string) => {
        try {
            await axios.delete(
                `${API_URL}/users/${userId}/push-token`,
                {
                    headers: {
                        Authorization: `Bearer ${authToken}`,
                    },
                }
            );
            console.log('Push token cleared successfully');
        } catch (error: any) {
            if (error.response?.status === 404) {
                console.warn(`User ${userId} not found during clearPushToken`);
            } else {
                console.error('Error clearing push token:', error);
            }
        }
    },

    sendLocalNotification: async (title: string, body: string, data?: any) => {
        try {
            await Notifications.scheduleNotificationAsync({
                content: {
                    title,
                    body,
                    data: data || {},
                    sound: true,
                    priority: 'max',
                },
                trigger: null, // send immediately
            });
            console.log('Local notification scheduled');
        } catch (error) {
            console.error('Error scheduling local notification:', error);
        }
    }
};
