import { Booking, User, Spot } from '../src/models';
import sequelize from '../src/config/database';

async function testBooking() {
    try {
        await sequelize.authenticate();
        console.log('Database connected.');

        // Find a user and a spot
        const user = await User.findOne();
        const spot = await Spot.findOne();

        if (!user || !spot) {
            console.error('User or Spot missing in DB. Run seeder first.');
            process.exit(1);
        }

        console.log(`Creating test booking for User ${user.id} on Spot ${spot.id}...`);

        const startTime = new Date();
        const endTime = new Date();
        endTime.setHours(endTime.getHours() + 1);

        const booking = await Booking.create({
            user_id: user.id,
            spot_id: spot.id,
            start_time: startTime,
            end_time: endTime,
            total_price: 10.0,
            status: 'active'
        });

        console.log('Booking successfully created:', booking.toJSON());
        process.exit(0);
    } catch (error) {
        console.error('Booking creation failed:', error);
        process.exit(1);
    }
}

testBooking();
