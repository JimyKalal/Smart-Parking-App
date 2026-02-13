
import axios from 'axios';

const API_URL = 'http://127.0.0.1:3050/api/auth/register';

async function testRegisterApi() {
    try {
        console.log(`Testing API: ${API_URL}`);

        // Use random data to avoid unique constraint errors on repeated runs
        const randomNum = Math.floor(Math.random() * 10000);
        const payload = {
            name: `Test User ${randomNum}`,
            email: `test${randomNum}@example.com`,
            phone_number: `123456${String(randomNum).padStart(4, '0')}`,
            password: 'password123'
        };

        console.log('Sending payload:', payload);

        const response = await axios.post(API_URL, payload);

        console.log('✅ API Request Successful!');
        console.log('Status:', response.status);
        console.log('Data:', response.data);

    } catch (error: any) {
        console.error('❌ API Request Failed');
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', JSON.stringify(error.response.data, null, 2));
        } else {
            console.error('Error Object:', error);
        }
    }
}

testRegisterApi();
