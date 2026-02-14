import { Request, Response } from 'express';
import ParkingZone from '../models/parkingZone';
import Spot from '../models/spot';
import osmService from '../services/osmService';

class ParkingZoneController {
    public async getAllZones(req: Request, res: Response) {
        try {
            const zones = await ParkingZone.findAll();
            res.status(200).json(zones);
        } catch (error) {
            console.error('Error in getAllZones:', error);
            res.status(500).json({ error: 'Failed to fetch parking zones' });
        }
    }

    public async getZoneById(req: Request, res: Response) {
        try {
            const id = req.params.id as string;
            const zone = await ParkingZone.findByPk(id, {
                include: [Spot]
            });

            if (!zone) {
                return res.status(404).json({ error: 'Parking zone not found' });
            }

            res.status(200).json(zone);
        } catch (error) {
            console.error('Error in getZoneById:', error);
            res.status(500).json({ error: 'Failed to fetch parking zone details' });
        }
    }

    public async getNearbyParkingZones(req: Request, res: Response) {
        try {
            const { lat, lng, radius } = req.query;

            if (!lat || !lng) {
                return res.status(400).json({ error: 'Latitude and Longitude are required' });
            }

            const userLat = parseFloat(lat as string);
            const userLng = parseFloat(lng as string);
            const searchRadiusKm = parseFloat((radius as string) || '2'); // Default 2km
            const searchRadiusMeters = searchRadiusKm * 1000;

            // 1. Fetch from OSM
            try {
                const osmZones = await osmService.getNearbyParking(userLat, userLng, searchRadiusMeters);

                // 2. Hybrid Sync Logic: Save new zones to DB
                for (const osm of osmZones) {
                    let name = osm.tags.name;
                    let address = osm.tags['addr:street'] ? `${osm.tags['addr:street']} ${osm.tags['addr:housenumber'] || ''}` : 'Address unknown';

                    if (!name) {
                        const geocodedName = await osmService.reverseGeocode(osm.lat, osm.lon);
                        name = geocodedName || `Parking at ${osm.lat.toFixed(4)}, ${osm.lon.toFixed(4)}`;
                        // If we got a geocoded name/address, use it for address too if unknown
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

                    // 3. Automatically create 10 spots for new zones
                    if (created) {
                        const spots = Array.from({ length: 10 }, (_, i) => ({
                            parking_zone_id: zone.id,
                            identifier: `SPOT-${i + 1}`,
                            is_occupied: false
                        }));
                        await Spot.bulkCreate(spots);
                    }
                }
            } catch (osmError) {
                console.error('OSM Fetch/Sync failed, falling back to DB zones only:', osmError);
            }

            // 4. Return all zones from DB within radius (including manually added ones)
            const zones = await ParkingZone.findAll();

            // Filter zones within radius (Haversine formula)
            const nearbyZones = zones.filter(zone => {
                const R = 6371; // Radius of the earth in km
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

            // Enrich with spot availability
            const results = await Promise.all(nearbyZones.map(async (zone) => {
                const totalSpots = await Spot.count({ where: { parking_zone_id: zone.id } });
                const occupiedSpots = await Spot.count({ where: { parking_zone_id: zone.id, is_occupied: true } });

                return {
                    ...zone.toJSON(),
                    available_spots: totalSpots - occupiedSpots,
                    distance: 0
                };
            }));

            res.status(200).json(results);
        } catch (error) {
            console.error('Error fetching nearby zones:', error);
            res.status(500).json({ error: 'Failed to fetch nearby parking zones' });
        }
    }
}

export default new ParkingZoneController();
