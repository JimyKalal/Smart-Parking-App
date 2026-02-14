
import axios from 'axios';

const testOsmEndpoint = async () => {
    try {
        console.log('Testing OSM Endpoint...');
        const response = await axios.post('http://localhost:3050/api/osm/parking', {
            lat: 48.858844, // Eiffel Tower
            lng: 2.294351
        });

        console.log('Status:', response.status);
        console.log('Data count:', response.data.length);
        if (response.data.length > 0) {
            console.log('Sample Parking:', response.data[0]);
        }
    } catch (error: any) {
        console.log('Error:', error.message);
        if (error.response) {
            console.log('Response data:', error.response.data);
        }
    }
};

testOsmEndpoint();
