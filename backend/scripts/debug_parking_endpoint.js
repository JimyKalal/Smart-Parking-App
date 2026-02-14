
const axios = require('axios');

async function testParking() {
    try {
        console.log('Testing /api/osm/parking endpoint...');
        const response = await axios.post('http://localhost:3050/api/osm/parking', {
            lat: 21.1702, // Example coordinates (Surat)
            lng: 72.8311
        });
        console.log('Success!', response.status);
        console.log('Data:', JSON.stringify(response.data, null, 2));
    } catch (error) {
        console.error('Request Failed!');
        console.error('Status:', error.response?.status);
        console.error('Data:', error.response?.data);
        if (error.response?.data?.fullError) {
            console.error('Full Error:', error.response.data.fullError);
        }
    }
}

testParking();
