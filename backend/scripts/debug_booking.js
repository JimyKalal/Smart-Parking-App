
const http = require('http');

const API_PORT = 3050;

function request(method, path, body, token) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: API_PORT,
            path: '/api' + path,
            method: method,
            headers: {
                'Content-Type': 'application/json',
            }
        };

        if (token) {
            options.headers['Authorization'] = 'Bearer ' + token;
        }

        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', (chunk) => { data += chunk; });
            res.on('end', () => {
                resolve({
                    status: res.statusCode,
                    body: data
                });
            });
        });

        req.on('error', (e) => {
            reject(e);
        });

        if (body) {
            req.write(JSON.stringify(body));
        }
        req.end();
    });
}

async function run() {
    try {
        console.log('1. Registering/Logging in...');
        const randomStr = Math.floor(Math.random() * 100000);
        const loginRes = await request('POST', '/register', {
            name: 'Debug User',
            email: `debug${randomStr}@test.com`,
            phone_number: `123${randomStr}`,
            password: 'password'
        });

        if (loginRes.status !== 201 && loginRes.status !== 200) {
            console.error('Login failed:', loginRes.body);
            return;
        }

        const token = JSON.parse(loginRes.body).token;
        console.log('Token obtained.');

        console.log('2. Finding a Spot...');
        // We know a zone ID from previous logs or just search
        const searchRes = await request('POST', '/osm/parking', { lat: 48.8588, lng: 2.2943 }, token);
        console.log('Search Status:', searchRes.status);
        console.log('Search Body:', searchRes.body.substring(0, 200)); // Log first 200 chars

        let zones;
        try {
            zones = JSON.parse(searchRes.body);
        } catch (e) {
            console.error('Failed to parse search response');
            return;
        }

        if (!Array.isArray(zones)) {
            console.error('Zones is not an array:', zones);
            return;
        }

        if (zones.length === 0) { console.error('No zones'); return; }

        const zoneId = zones[0].id;
        console.log('Zone:', zoneId);

        const detailsRes = await request('GET', `/zones/${zoneId}`, null, token);
        const details = JSON.parse(detailsRes.body);
        const spots = details.spots || details.Spots || [];
        const spot = spots.find(s => s.is_available);

        if (!spot) { console.error('No spots'); return; }
        console.log('Spot:', spot.id);

        console.log('3. Booking...');
        const bookingRes = await request('POST', '/bookings', {
            spot_id: spot.id,
            start_time: new Date().toISOString(),
            end_time: new Date(Date.now() + 3600000).toISOString()
        }, token);

        console.log('Booking Result:', bookingRes.status, bookingRes.body);

    } catch (e) {
        console.error('Script Error:', e);
    }
}

run();
