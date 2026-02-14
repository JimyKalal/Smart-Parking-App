
import { User, Spot, Booking } from '../src/models';
import sequelize from '../src/config/database';

async function createActiveBooking() {
    try {
        console.log('Connecting to database...');
        await sequelize.authenticate();
        console.log('Database connected.');

        // 1. Find a User
        const user = await User.findOne();
        if (!user) {
            console.error('No users found. Please seed users first.');
            return;
        }
        console.log(`Found User: ${user.id} (${user.email || 'No Email'})`);

        // 2. Find a Spot
        const spot = await Spot.findOne();
        if (!spot) {
            console.error('No spots found. Please seed spots first.');
            return;
        }
        console.log(`Found Spot: ${spot.id}`);

        // 3. Create Active Booking (Started 15 mins ago, ends in 45 mins)
        const now = new Date();
        const startTime = new Date(now.getTime() - 15 * 60 * 1000); // 15 mins ago
        const endTime = new Date(now.getTime() + 45 * 60 * 1000);   // 45 mins from now

        console.log(`Creating booking from ${startTime.toLocaleString()} to ${endTime.toLocaleString()}...`);

        const booking = await Booking.create({
            user_id: user.id,
            spot_id: spot.id,
            start_time: startTime,
            end_time: endTime,
            status: 'active'
        });

        console.log('✅ Active Booking Created Successfully!');
        console.log(JSON.stringify(booking.toJSON(), null, 2));

    } catch (error) {
        console.error('❌ Failed to create booking:', error);
    } finally {
        await sequelize.close();
    }
}

createActiveBooking();
