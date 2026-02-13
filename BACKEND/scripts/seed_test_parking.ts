
import ParkingZone from '../src/models/parkingZone';
import Spot from '../src/models/spot';
import sequelize from '../src/config/database';

async function seedTestParking() {
    try {
        await sequelize.authenticate();
        console.log('Database connected.');

        // Base location: Surat (approx from logs)
        const baseLat = 21.1702;
        const baseLng = 72.8311;

        const zones = [
            { name: 'P-Block Market Parking', latOffset: 0.003, lngOffset: 0.002 },
            { name: 'City Center Garage', latOffset: -0.002, lngOffset: -0.003 },
            { name: 'Railway Station Parking', latOffset: 0.004, lngOffset: -0.002 },
            { name: 'Riverfront Parking A', latOffset: -0.004, lngOffset: 0.004 },
            { name: 'Public Library Lot', latOffset: 0.001, lngOffset: 0.005 },
            { name: 'Shopping Mall Basement', latOffset: -0.003, lngOffset: -0.005 },
            { name: 'Civil Hospital Parking', latOffset: 0.005, lngOffset: 0.001 },
            // Extra close ones
            { name: 'Immediate Nearby Spot', latOffset: 0.001, lngOffset: 0.001 },
            { name: 'Corner Parking', latOffset: -0.001, lngOffset: 0.001 },
        ];

        console.log('Creating 7 new parking zones...');

        for (let index = 0; index < zones.length; index++) {
            const z = zones[index];
            // Check if zone exists or create unique
            const zoneName = `${z.name} (Test)`;

            // Create Zone
            const zone = await ParkingZone.create({
                osm_id: 9900000 + index, // Fake OSM ID
                name: zoneName,
                lat: baseLat + z.latOffset,
                lng: baseLng + z.lngOffset,
                max_capacity: 10,
                current_occupied: 0,
                hourly_rate: 10 + (index * 2), // Varying rates
            });

            console.log(`Created Zone: ${zone.name}`);

            // Create 10 Spots for each zone (6 occupied, 4 available)
            const spots = [];
            for (let i = 1; i <= 10; i++) {
                const isAvailable = i > 6; // Spots 7, 8, 9, 10 are available
                spots.push({
                    zone_id: zone.id,
                    spot_number: `T${index}-${i}`,
                    is_available: isAvailable
                });
            }
            await Spot.bulkCreate(spots);
            console.log(`  Added 10 spots (4 available) to ${zone.name}`);
        }

        console.log('Seeding complete! Added 7 zones with 70 spots.');

    } catch (error) {
        console.error('Seeding failed:', error);
    } finally {
        await sequelize.close();
    }
}

seedTestParking();
