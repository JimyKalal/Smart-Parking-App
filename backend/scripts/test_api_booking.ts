
import axios from 'axios';

const API_URL = 'http://localhost:3050/api';

async function testApiBooking() {
    try {
        // 1. Register a new user to ensure we have a valid one
        const randomStr = Math.random().toString(36).substring(7);
        const email = `test_${randomStr}@example.com`;
        const phone = `555${Math.floor(Math.random() * 10000000)}`;

        console.log(`Registering user: ${email}...`);

        let token;
        try {
            const regRes = await axios.post(`${API_URL}/register`, {
                name: 'Test User',
                email,
                phone_number: phone,
                password: 'password123'
            });
            token = regRes.data.token;
            console.log('Registration successful. Token obtained.');
        } catch (e: any) {
            console.error('Registration failed:', e.response?.data || e.message);
            return;
        }

        // 2. Search for parking to get a valid spot
        console.log('Fetching parking spots...');
        const osmRes = await axios.post(`${API_URL}/osm/parking`, {
            lat: 48.858844,
            lng: 2.294351
        }, {
            headers: { Authorization: `Bearer ${token}` }
        });

        const zones = osmRes.data;
        if (zones.length === 0) {
            console.error('No zones found.');
            return;
        }

        const zone = zones[0];
        console.log(`Selected Zone: ${zone.name} (${zone.id})`);

        // Get details to find a spot
        const zoneDetailsRes = await axios.get(`${API_URL}/zones/${zone.id}`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        const spots = zoneDetailsRes.data.spots || zoneDetailsRes.data.Spots || [];
        const availableSpot = spots.find((s: any) => s.is_available);

        if (!availableSpot) {
            console.error('No available spots in this zone.');
            return;
        }

        console.log(`Selected Spot: ${availableSpot.spot_number} (${availableSpot.id})`);

        // 3. Create Booking
        console.log('Attempting to create booking...');
        const startTime = new Date();
        const endTime = new Date(startTime.getTime() + 60 * 60 * 1000); // 1 hour

        try {
            const bookingRes = await axios.post(`${API_URL}/bookings`, {
                spot_id: availableSpot.id,
                start_time: startTime.toISOString(),
                end_time: endTime.toISOString()
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            console.log('✅ BOOKING SUCCESS:', bookingRes.data);
        } catch (e: any) {
            console.error('❌ BOOKING FAILED:', e.response?.status, e.response?.data);
        }

    } catch (error: any) {
        console.error('Test Script Error:', error.message);
    }
}

testApiBooking();
