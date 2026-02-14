import { Sequelize } from 'sequelize';
import ParkingZone from '../src/models/parkingZone';
import sequelize from '../src/config/database';

const seedZones = async () => {
    try {
        await sequelize.authenticate();
        console.log('Database connected.');

        // Sync models (optional, but good to ensure table exists)
        // await sequelize.sync(); 

        const zones = [
            {
                name: 'Adajan Parking Complex',
                address: 'Adajan, Surat',
                latitude: 21.1959,
                longitude: 72.7933,
                hourly_rate: 20.00,
            },
            {
                name: 'Rahul Raj Mall Parking',
                address: 'Piplod, Surat',
                latitude: 21.1517,
                longitude: 72.7758,
                hourly_rate: 30.00,
            },
            {
                name: 'Station Area Premium',
                address: 'Surat Railway Station',
                latitude: 21.2035,
                longitude: 72.8392,
                hourly_rate: 50.00,
            }
        ];

        for (const zone of zones) {
            const [record, created] = await ParkingZone.findOrCreate({
                where: { name: zone.name },
                defaults: zone
            });
            if (created) {
                console.log(`Created zone: ${zone.name}`);
            } else {
                console.log(`Zone already exists: ${zone.name}`);
            }
        }

        console.log('Seeding completed.');
        process.exit(0);
    } catch (error) {
        console.error('Seeding failed:', error);
        process.exit(1);
    }
};

seedZones();
