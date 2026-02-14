const { Client } = require('pg');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

async function ensureAdmin() {
    const config = {
        user: process.env.DB_USERNAME || 'postgres',
        password: process.env.DB_PASSWORD || 'postgres123',
        host: process.env.DB_HOST || '127.0.0.1',
        port: 5432,
        database: process.env.DB_NAME || 'parking',
    };

    const client = new Client(config);

    try {
        await client.connect();
        console.log('Connected to database to ensure admin.');

        const adminEmail = 'admin@example.com';
        const adminPhone = '1234567890';
        const hashedPassword = await bcrypt.hash('admin123', 10);

        // Check if admin already exists by email or phone
        const res = await client.query('SELECT * FROM users WHERE email = $1 OR phone_number = $2', [adminEmail, adminPhone]);

        if (res.rowCount === 0) {
            console.log('Admin user not found. Creating...');
            await client.query(
                `INSERT INTO users (name, phone_number, email, password, role, wallet_balance, loyalty_points, rating, is_blocked, "createdAt", "updatedAt") 
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), NOW())`,
                ['Admin User', adminPhone, adminEmail, hashedPassword, 'admin', 0, 0, 5.0, false]
            );
            console.log('✅ Admin user created successfully.');
        } else {
            const existingUser = res.rows[0];
            console.log(`User exists (ID: ${existingUser.id}). Updating to Admin role and resetting password.`);
            await client.query(
                'UPDATE users SET role = $1, password = $2, email = $3, phone_number = $4, "updatedAt" = NOW() WHERE id = $5',
                ['admin', hashedPassword, adminEmail, adminPhone, existingUser.id]
            );
            console.log('✅ Admin user updated successfully.');
        }

    } catch (err) {
        console.error('❌ Error ensuring admin:', err);
    } finally {
        await client.end();
    }
}

ensureAdmin();
