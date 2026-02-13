const path = require('path');
const models = require(path.resolve(__dirname, './src/models'));
const sequelize = require(path.resolve(__dirname, './src/config/database')).default;

const { Booking, Transaction, User, Spot, ParkingZone } = models;

async function backfillTransactions() {
    console.log('--- STARTING TRANSACTION BACKFILL ---');
    if (!sequelize) {
        console.error('Sequelize not found. Check path resolution.');
        return;
    }
    const t = await sequelize.transaction();
    try {
        const bookings = await Booking.findAll({
            include: [{
                model: Spot,
                include: [ParkingZone]
            }],
            transaction: t
        });

        console.log(`Found ${bookings.length} total bookings.`);
        let createdCount = 0;
        let skippedCount = 0;

        for (const booking of bookings) {
            const existingTx = await Transaction.findOne({
                where: { booking_id: booking.id },
                transaction: t
            });

            if (existingTx) {
                skippedCount++;
                continue;
            }

            const spot = (booking as any).Spot;
            const zone = spot?.ParkingZone;

            await Transaction.create({
                user_id: booking.user_id,
                booking_id: booking.id,
                type: 'booking_payment',
                amount: booking.total_price || 0,
                status: 'completed',
                payment_method: 'wallet',
                description: `Historical: Parking at ${zone?.name || 'Spot ' + spot?.identifier}`,
                createdAt: booking.createdAt,
                updatedAt: booking.updatedAt,
                metadata: { backfilled: true }
            }, { transaction: t });

            createdCount++;
        }

        await t.commit();
        console.log(`--- BACKFILL COMPLETE ---`);
        console.log(`Created: ${createdCount}`);
        console.log(`Skipped: ${skippedCount}`);
    } catch (error) {
        if (t) await t.rollback();
        console.error('Backfill failed:', error);
    }
}

backfillTransactions().then(() => process.exit(0)).catch(err => {
    console.error('Script failed:', err);
    process.exit(1);
});
