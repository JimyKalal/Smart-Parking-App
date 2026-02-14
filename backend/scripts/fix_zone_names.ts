import { Op } from 'sequelize';
import ParkingZone from '../src/models/parkingZone';
import osmService from '../src/services/osmService';
import sequelize from '../src/config/database';

const fixZoneNames = async () => {
    try {
        await sequelize.authenticate();
        console.log('Database connected.');

        const zones = await ParkingZone.findAll({
            where: {
                name: {
                    [Op.like]: 'Parking at%'
                }
            }
        });

        console.log(`Found ${zones.length} zones to fix.`);

        for (const zone of zones) {
            console.log(`Fixing zone: ${zone.name} (${zone.latitude}, ${zone.longitude})`);

            // Add a small delay to respect Nominatim rate limits (1 req/sec)
            await new Promise(resolve => setTimeout(resolve, 1100));

            const geocodedName = await osmService.reverseGeocode(zone.latitude, zone.longitude);

            if (geocodedName) {
                console.log(`  -> New Name: ${geocodedName}`);
                zone.name = geocodedName;
                if (zone.address === 'Address unknown') {
                    zone.address = geocodedName;
                }
                await zone.save();
            } else {
                console.log('  -> Could not geocode.');
            }
        }

        console.log('All zones processed.');
        process.exit(0);
    } catch (error) {
        console.error('Fix failed:', error);
        process.exit(1);
    }
};

fixZoneNames();
