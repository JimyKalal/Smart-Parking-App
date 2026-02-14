
import sequelize from '../src/config/database';
import Notification from '../src/models/notification';
import Payment from '../src/models/payment';

async function resetTables() {
    try {
        await sequelize.authenticate();
        console.log('Connected.');

        console.log('Dropping notifications table...');
        await sequelize.query('DROP TABLE IF EXISTS "notifications" CASCADE;');
        console.log('Dropping payments table...');
        await sequelize.query('DROP TABLE IF EXISTS "payments" CASCADE;');

        console.log('Re-syncing models...');
        await Notification.sync();
        await Payment.sync();
        console.log('Tables recreated.');

    } catch (error) {
        console.error('Reset Error:', error);
    } finally {
        await sequelize.close();
    }
}

resetTables();
