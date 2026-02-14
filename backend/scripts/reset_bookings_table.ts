
import sequelize from '../src/config/database';
import Booking from '../src/models/booking';

async function resetBookings() {
    try {
        await sequelize.authenticate();
        console.log('Connected.');

        console.log('Dropping bookings table...');
        await sequelize.query('DROP TABLE IF EXISTS "bookings" CASCADE;');
        // Note: CASCADE might be needed if other tables depend on it (e.g. payments/notifications)

        console.log('Bookings table dropped.');

        console.log('Re-syncing Booking model...');
        await Booking.sync();
        console.log('Booking table recreated.');

    } catch (error) {
        console.error('Reset Error:', error);
    } finally {
        await sequelize.close();
    }
}

resetBookings();
