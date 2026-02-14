
import { Expo } from 'expo-server-sdk';

const expo = new Expo();

// The token we found in the database
const somePushTokens = ['ExponentPushToken[YxHVcuJIu-xBefHT3JVmfx]'];

async function sendTestNotification() {
    let messages = [];
    for (let pushToken of somePushTokens) {
        if (!Expo.isExpoPushToken(pushToken)) {
            console.error(`Push token ${pushToken} is not a valid Expo push token`);
            continue;
        }

        messages.push({
            to: pushToken,
            sound: 'default',
            title: 'Test Notification 🔔',
            body: 'This is a test notification from the backend script!',
            data: { someData: 'goes here' },
        });
    }

    let chunks = expo.chunkPushNotifications(messages);
    let tickets = [];

    console.log('Sending notification...');

    for (let chunk of chunks) {
        try {
            let ticketChunk = await expo.sendPushNotificationsAsync(chunk);
            console.log('Ticket received:', ticketChunk);
            tickets.push(...ticketChunk);
        } catch (error) {
            console.error('Error sending chunk:', error);
        }
    }
}

sendTestNotification();
