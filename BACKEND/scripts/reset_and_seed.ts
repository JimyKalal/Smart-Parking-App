import { User, ParkingZone, Spot, Booking, Payment } from '../src/models';
import sequelize from '../src/config/database';

const resetAndSeed = async () => {
    try {
        await sequelize.authenticate();
        console.log(`Database connected to: ${sequelize.getDatabaseName()}`);

        // Force sync to drop and recreate tables
        console.log('Syncing database (force: true)...');
        await sequelize.sync({ force: true, logging: console.log });
        console.log('Database synced.');

        // 1. Create a Test User
        console.log('Seeding User...');
        const user = await User.create({
            name: 'Demo User',
            email: 'demo@example.com',
            phone_number: '1234567890',
            password: 'password123', // In a real app, hash this!
        });
        console.log(`User created: ${user.id}`);

        // 2. Create Parking Zones (Surat Locations near Adajan)
        console.log('Seeding Zones...');
        const zonesData = [
            {
                name: 'Adajan Complex',
                latitude: 21.1959,
                longitude: 72.7933,
                hourly_rate: 40.0,
                max_capacity: 10,
                current_occupied: 0
            },
            {
                name: 'Rahul Raj Mall',
                latitude: 21.1517,
                longitude: 72.7758,
                hourly_rate: 60.0,
                max_capacity: 10,
                current_occupied: 2
            },
            {
                name: 'Railway Station',
                latitude: 21.2035,
                longitude: 72.8392,
                hourly_rate: 30.0,
                max_capacity: 10,
                current_occupied: 5
            },
            {
                name: 'Star Bazaar Adajan',
                latitude: 21.1923,
                longitude: 72.7871,
                hourly_rate: 50.0,
                max_capacity: 10,
                current_occupied: 0
            },
            {
                name: 'LP Savani Sports Complex',
                latitude: 21.2012,
                longitude: 72.7795,
                hourly_rate: 20.0,
                max_capacity: 10,
                current_occupied: 0
            },
            {
                name: 'Gujarat Gas Circle',
                latitude: 21.1942,
                longitude: 72.7995,
                hourly_rate: 45.0,
                max_capacity: 10,
                current_occupied: 3
            }
        ];

        const createdZones = [];
        for (const z of zonesData) {
            const zone = await ParkingZone.create(z);
            createdZones.push(zone);
            console.log(`Zone created: ${zone.name} (${zone.id})`);

            // Create 10 spots for EACH zone
            for (let i = 1; i <= 10; i++) {
                await Spot.create({
                    parking_zone_id: zone.id,
                    identifier: `S${i}`,
                    is_occupied: i <= z.current_occupied // Seed some as occupied
                });
            }
            console.log(`Spots seeded for ${zone.name}.`);
        }

        console.log('Reset and Seeding Completed Successfully.');
        process.exit(0);
    } catch (error) {
        console.error('Reset/Seed failed:', error);
        process.exit(1);
    }
};

resetAndSeed();
