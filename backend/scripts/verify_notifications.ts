import notificationService from '../src/services/notificationService';
import NotificationModel from '../src/models/notification';
import sequelize from '../src/config/database';
import User from '../src/models/user';

async function verifyNotifications() {
    try {
        await sequelize.authenticate();
        console.log('Database connected.');

        // Find or create a test user
        let user = await User.findOne();
        if (!user) {
            console.log('No user found, creating test user...');
            user = await User.create({
                name: 'Test User',
                email: 'test@example.com',
                password: 'password123',
                role: 'user'
            });
        }

        console.log(`Using user ID: ${user.id}`);

        // 1. Create Notification
        console.log('Creating notification...');
        const notif = await notificationService.createNotification(
            user.id,
            'test_type',
            'This is a test notification',
            { test: true }
        );
        console.log(`Notification created: ${notif.id}`);

        // 2. Fetch Notifications
        console.log('Fetching user notifications...');
        const notifications = await notificationService.getUserNotifications(user.id);
        console.log(`Found ${notifications.length} notifications.`);
        const found = notifications.find(n => n.id === notif.id);
        if (found) {
            console.log('✅ Notification found in list.');
        } else {
            console.error('❌ Notification NOT found in list.');
        }

        // 3. Mark as Read
        console.log('Marking as read...');
        await notificationService.markAsRead(notif.id);
        const updated = await NotificationModel.findByPk(notif.id);
        if (updated?.is_read) {
            console.log('✅ Notification marked as read.');
        } else {
            console.error('❌ Notification NOT marked as read.');
        }

        // Cleanup
        await notif.destroy();
        console.log('Test notification cleaned up.');

    } catch (error) {
        console.error('Verification failed:', error);
    } finally {
        await sequelize.close();
    }
}

verifyNotifications();
