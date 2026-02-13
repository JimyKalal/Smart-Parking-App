
import axios from 'axios';
import { User, Spot, ParkingZone } from '../src/models'; // Adjust import as needed to find a valid user/spot
import sequelize from '../src/config/database';

const API_URL = 'http://localhost:3050/api';

async function testBooking() {
    try {
        // 1. Login to get token
        console.log('Logging in...');
        // We need a valid user. Let's assume one exists or create one via direct DB if needed.
        // For now, let's try to find one.

        let user = await User.findOne();
        if (!user) {
            console.log('No user found, creating one...');
            // Create a dummy user if none exists (requires running this with ts-node and DB connection)
            // But this script is client-side mostly? No, let's mix.
            // Actually, better to just use the API if we have credentials.
            // Let's assume the user has credentials 'test@example.com' / 'password123' or similar.
            // Or better, let's just use the models directly to create a booking and see if it fails at DB level.
        }

        // Direct DB Test
        console.log('Testing Direct DB Booking Creation...');

        if (!user) {
            console.error('No user found in DB to test with.');
            return;
        }

        const spot = await Spot.findOne({ where: { is_available: true } });
        if (!spot) {
            console.error('No available spot found.');
            return;
        }

        console.log(`User: ${user.id}, Spot: ${spot.id}`);

        const startTime = new Date();
        const endTime = new Date(startTime.getTime() + 60 * 60 * 1000);

        // Try creating via Controller logic (simulated)
        // Or just hit the API? Hitting API is better to test Middleware + Controller.
        // But we need a token.

        // Let's just try to insert into DB directly first to see if constraints blow up.
        // actually, the controller uses a transaction.

        const t = await sequelize.transaction();
        try {
            const booking = await sequelize.models.Booking.create({
                user_id: user.id,
                spot_id: spot.id,
                start_time: startTime,
                end_time: endTime,
                status: 'active'
            }, { transaction: t });

            console.log('DB Insert Success:', booking.toJSON());
            await t.rollback(); // Rollback so we don't garbage up DB
            console.log('Rolled back success.');
        } catch (dbError: any) {
            console.error('DB Insert Failed:', dbError);
            if (dbError.original) console.error('SQL Error:', dbError.original);
            await t.rollback();
        }

    } catch (error) {
        console.error('Test Failed:', error);
    } finally {
        await sequelize.close();
    }
}

testBooking();
