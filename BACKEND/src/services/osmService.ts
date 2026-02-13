import axios from 'axios';

interface OSMResult {
    id: number;
    lat: number;
    lon: number;
    tags: {
        name?: string;
        'addr:full'?: string;
        'addr:street'?: string;
        'addr:housenumber'?: string;
        [key: string]: any;
    };
}

class OSMService {
    private readonly OVERPASS_URL = "https://overpass-api.de/api/interpreter";

    public async getNearbyParking(lat: number, lon: number, radiusInMeters: number = 2000): Promise<OSMResult[]> {
        const query = `
            [out:json];
            (
              node["amenity"="parking"](around:${radiusInMeters}, ${lat}, ${lon});
              way["amenity"="parking"](around:${radiusInMeters}, ${lat}, ${lon});
            );
            out center;
        `;

        try {
            const response = await axios.post(this.OVERPASS_URL, `data=${encodeURIComponent(query)}`);

            if (response.data && response.data.elements) {
                return response.data.elements.map((el: any) => ({
                    id: el.id,
                    lat: el.lat || el.center?.lat,
                    lon: el.lon || el.center?.lon,
                    tags: el.tags || {}
                }));
            }
            return [];
        } catch (error: any) {
            console.error('Error fetching OSM data:', error.message);
            throw new Error('Failed to fetch data from OpenStreetMap');
        }
    }
}

export default new OSMService();
