import ParkingZone from '../src/models/parkingZone';
import Spot from '../src/models/spot';
import osmService from '../src/services/osmService';
import sequelize from '../src/config/database';

async function testSync() {
    try {
        await sequelize.authenticate();
        console.log('Database connected.');

        // Test coordinates (e.g., a city center)
        const lat = 12.9716;
        const lng = 77.5946;

        console.log(`Testing OSM sync for ${lat}, ${lng}...`);
        const osmZones = await osmService.getNearbyParking(lat, lng, 1000);
        console.log(`Found ${osmZones.length} zones from OSM.`);

        for (const osm of osmZones.slice(0, 3)) { // Just test first 3
            console.log(`Syncing zone: ${osm.tags.name || osm.id}`);
            const [zone, created] = await ParkingZone.findOrCreate({
                where: { osm_id: String(osm.id) },
                defaults: {
                    name: osm.tags.name || `Parking at ${osm.lat.toFixed(4)}, ${osm.lon.toFixed(4)}`,
                    address: osm.tags['addr:street'] ? `${osm.tags['addr:street']} ${osm.tags['addr:housenumber'] || ''}` : 'Address unknown',
                    latitude: osm.lat,
                    longitude: osm.lon,
                    hourly_rate: 50.0
                }
            });

            if (created) {
                console.log(`Created new zone with ID: ${zone.id}`);
                const spots = Array.from({ length: 10 }, (_, i) => ({
                    parking_zone_id: zone.id,
                    identifier: `SPOT-${i + 1}`,
                    is_occupied: false
                }));
                await Spot.bulkCreate(spots);
                console.log(`Created 10 spots for zone ${zone.id}`);
            } else {
                console.log(`Zone already exists with ID: ${zone.id}`);
            }
        }

        console.log('Sync test completed successfully.');
        process.exit(0);
    } catch (error) {
        console.error('Sync test failed:', error);
        process.exit(1);
    }
}

testSync();
