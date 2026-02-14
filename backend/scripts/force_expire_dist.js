const { Op } = require('sequelize');

// Load models from the index file to ensuring associations are loaded
const models = require('../dist/models');
const { Booking, Spot, sequelize } = models;
// Note: index.js exports models but might not export 'sequelize' instance directly 
// based on the file content I saw: "exports.User = user_1.default;" etc.
// It doesn't seem to export 'sequelize'. 
// So I need to import sequelize separately.

const sequelizeInstance = require('../dist/config/database').default;

console.log('Models loaded:', Object.keys(models));

const forceExpire = async () => {
    try {
        if (!sequelizeInstance || typeof sequelizeInstance.authenticate !== 'function') {
            console.error('CRITICAL: Sequelize instance not found.');
            process.exit(1);
        }

        await sequelizeInstance.authenticate();
        console.log('Database connected.');

        const now = new Date();
        console.log('Current Server Time:', now.toISOString());

        // Find all active bookings that have passed their end time
        const expiredBookings = await Booking.findAll({
            where: {
                status: 'active',
                end_time: {
                    [Op.lte]: new Date()
                }
            },
            include: [Spot]
        });

        console.log(`Found ${expiredBookings.length} expired bookings.`);

        for (const booking of expiredBookings) {
            console.log(`Expiring Booking ID: ${booking.id}, End Time: ${booking.end_time}`);

            // Mark booking as completed
            booking.status = 'completed';
            await booking.save();

            // Free up the spot
            if (booking.Spot) {
                console.log(`  -> Freeing Spot ${booking.Spot.identifier}`);
                booking.Spot.is_occupied = false;
                await booking.Spot.save();
            }
        }

        console.log('Done.');
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

forceExpire();
