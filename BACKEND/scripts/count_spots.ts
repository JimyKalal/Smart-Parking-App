
import { Spot, ParkingZone } from '../src/models';
import sequelize from '../src/config/database';

async function countSpots() {
    try {
        await sequelize.authenticate();
        console.log('Database connected.');

        const zones = await ParkingZone.findAll({
            include: [{ model: Spot }]
        });

        console.log('--- Parking Spots per Zone ---');
        zones.forEach((zone: any) => {
            const spotCount = zone.Spots ? zone.Spots.length : 0;
            console.log(`Zone: ${zone.name} (ID: ${zone.id})`);
            console.log(`  - Total Spots: ${spotCount}`);
            console.log(`  - Rate: $${zone.hourly_rate}/hr`);
        });
        console.log('------------------------------');

    } catch (error) {
        console.error('Error counting spots:', error);
    } finally {
        await sequelize.close();
    }
}

countSpots();
