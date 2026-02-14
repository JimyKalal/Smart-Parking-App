import { Request, Response } from 'express';
import ParkingZone from '../models/parkingZone';
import Spot from '../models/spot';
import osmService from '../services/osmService';

export const getParkingNearby = async (req: Request, res: Response): Promise<void> => {
    try {
        const { lat, lng, radius } = req.query;

        if (!lat || !lng) {
            res.status(400).json({ message: 'Latitude and Longitude are required' });
            return;
        }

        const userLat = parseFloat(lat as string);
        const userLng = parseFloat(lng as string);
        const searchRadiusKm = parseFloat((radius as string) || '2');
        const searchRadiusMeters = searchRadiusKm * 1000;

        // 1. Fetch from OSM
        try {
            console.log(`Fetching real-time OSM parking for ${userLat}, ${userLng}`);
            const osmZones = await osmService.getNearbyParking(userLat, userLng, searchRadiusMeters);

            // 2. Hybrid Sync: Save to DB
            for (const osm of osmZones) {
                let name = osm.tags.name;
                let address = osm.tags['addr:street'] ? `${osm.tags['addr:street']} ${osm.tags['addr:housenumber'] || ''}` : 'Address unknown';

                if (!name) {
                    const geocodedName = await osmService.reverseGeocode(osm.lat, osm.lon);
                    name = geocodedName || `Parking at ${osm.lat.toFixed(4)}, ${osm.lon.toFixed(4)}`;
                    if (geocodedName && address === 'Address unknown') {
                        address = geocodedName;
                    }
                }

                const [zone, created] = await ParkingZone.findOrCreate({
                    where: { osm_id: String(osm.id) },
                    defaults: {
                        name,
                        address,
                        latitude: osm.lat,
                        longitude: osm.lon,
                        hourly_rate: 50.0
                    }
                });

                if (created) {
                    const spots = Array.from({ length: 10 }, (_, i) => ({
                        parking_zone_id: zone.id,
                        identifier: `P${i + 1}`,
                        is_occupied: false
                    }));
                    await Spot.bulkCreate(spots);
                }
            }
        } catch (osmError) {
            console.error('OSM Real-time fetch failed, using DB fallback:', osmError);
        }

        // 3. Return all zones from DB within radius
        const zones = await ParkingZone.findAll();

        const nearbyZones = zones.filter(zone => {
            const R = 6371;
            const dLat = (zone.latitude - userLat) * (Math.PI / 180);
            const dLon = (zone.longitude - userLng) * (Math.PI / 180);
            const a =
                Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                Math.cos(userLat * (Math.PI / 180)) * Math.cos(zone.latitude * (Math.PI / 180)) *
                Math.sin(dLon / 2) * Math.sin(dLon / 2);
            const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
            const distance = R * c;

            return distance <= searchRadiusKm;
        });

        const results = await Promise.all(nearbyZones.map(async (zone) => {
            const totalSpots = await Spot.count({ where: { parking_zone_id: zone.id } });
            const occupiedSpots = await Spot.count({ where: { parking_zone_id: zone.id, is_occupied: true } });

            return {
                ...zone.toJSON(),
                available_spots: totalSpots - occupiedSpots,
                max_capacity: totalSpots
            };
        }));

        res.status(200).json(results);
    } catch (error: any) {
        console.error('Error in getParkingNearby:', error);
        res.status(500).json({ message: 'Internal server error', error: error.message });
    }
};
