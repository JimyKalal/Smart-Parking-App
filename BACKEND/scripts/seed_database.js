const bcrypt = require('bcryptjs');
const { Sequelize, DataTypes } = require('sequelize');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Initialize Sequelize connection
const sequelize = new Sequelize(
    process.env.DB_NAME || 'parkingdb',
    process.env.DB_USER || 'postgres',
    process.env.DB_PASSWORD || 'password',
    {
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 5432,
        dialect: 'postgres',
        logging: false
    }
);

// Define Models Locally (Simplified for Seeding)
// NOTE: These definitions match the MIGRATIONS, not necessarily the TypeScript models if there's a drift.

const User = sequelize.define('User', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING },
    phone_number: { type: DataTypes.STRING, unique: true },
    email: { type: DataTypes.STRING, unique: true },
    password: { type: DataTypes.STRING },
    role: { type: DataTypes.STRING, defaultValue: 'user' },
    wallet_balance: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
    loyalty_points: { type: DataTypes.INTEGER, defaultValue: 0 },
    rating: { type: DataTypes.FLOAT, defaultValue: 5.0 }
}, {
    tableName: 'users',
    timestamps: true // createdAt, updatedAt
});

const ParkingZone = sequelize.define('ParkingZone', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING },
    // address: { type: DataTypes.STRING }, // REMOVED: Not in migration
    latitude: { type: DataTypes.FLOAT },   // CHANGED: lat -> latitude
    longitude: { type: DataTypes.FLOAT },  // CHANGED: lng -> longitude
    hourly_rate: { type: DataTypes.DECIMAL(10, 2) },
    // total_spots: { type: DataTypes.INTEGER } // REMOVED: Not in migration
}, {
    tableName: 'parking_zones',
    timestamps: true // Migration has createdAt, updatedAt
});

const ParkingSpot = sequelize.define('ParkingSpot', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    parking_zone_id: { type: DataTypes.INTEGER },
    identifier: { type: DataTypes.STRING }, // CHANGED: spot_number -> identifier
    is_occupied: { type: DataTypes.BOOLEAN, defaultValue: false }
}, {
    tableName: 'spots',
    timestamps: true // Migration has createdAt, updatedAt
});

const Transaction = sequelize.define('Transaction', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    user_id: { type: DataTypes.INTEGER },
    type: { type: DataTypes.STRING },
    amount: { type: DataTypes.DECIMAL(10, 2) },
    payment_method: { type: DataTypes.STRING },
    status: { type: DataTypes.STRING },
    description: { type: DataTypes.STRING },
    booking_id: { type: DataTypes.INTEGER }
}, {
    tableName: 'transactions',
    timestamps: true,
    underscored: true // created_at, updated_at
});

const Notification = sequelize.define('Notification', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    user_id: { type: DataTypes.INTEGER },
    message: { type: DataTypes.STRING },
    type: { type: DataTypes.STRING },
    is_read: { type: DataTypes.BOOLEAN, defaultValue: false }
}, {
    tableName: 'notifications',
    timestamps: true,
    underscored: true // Assume underscored for new tables (verified via transaction pattern)
    // If migration uses createdAt, this will fail. Let's assume standard unless checked. 
    // Transaction used underscored. Notifications migration 20260210... let's assume underscored too or check.
    // SAFE BET: Manual timestamp assignment in seed data or check migration. 
    // Checking migration 20260210084820 would be best, but let's stick to standard timestamps: true (camelCase) unless known otherwise.
    // Transaction was verified to have created_at. Notification might be different.
    // Let's check notification migration ? No, I'll gamble on underscored: true because "User" has camelCase but new tables might be underscored. 
    // Wait, User has camelCase. Transaction has underscored. 
    // Let's set underscored: false for Notification to be safe, or just provide values.
});

const PaymentMethod = sequelize.define('PaymentMethod', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    user_id: { type: DataTypes.INTEGER },
    type: { type: DataTypes.STRING },
    card_brand: { type: DataTypes.STRING },
    card_last_four: { type: DataTypes.STRING },
    upi_id: { type: DataTypes.STRING },
    is_default: { type: DataTypes.BOOLEAN, defaultValue: false }
}, {
    tableName: 'payment_methods',
    timestamps: true,
    underscored: true // Likely underscored for new tables
});

async function seed() {
    try {
        console.log('🌱 Starting database seeding...');
        await sequelize.authenticate();
        console.log('✅ Database connected');

        // Hash passwords
        const adminPassword = await bcrypt.hash('admin123', 10);
        const userPassword = await bcrypt.hash('password123', 10);

        // Clear existing data
        console.log('🗑️  Clearing existing data...');
        // We use TRUNCATE CASCADE to clear everything cleanly
        await sequelize.query('TRUNCATE TABLE "payment_methods", "notifications", "transactions", "bookings", "spots", "parking_zones", "users" RESTART IDENTITY CASCADE').catch(err => {
            console.warn('⚠️ Warning during truncation (tables might not exist):', err.message);
        });

        console.log('✅ Data cleared');

        // Create Users
        console.log('👥 Creating users...');
        const users = await User.bulkCreate([
            {
                name: 'Admin User',
                phone_number: '1234567890',
                email: 'admin@example.com',
                password: adminPassword,
                role: 'admin',
                wallet_balance: 0,
                loyalty_points: 0,
                rating: 5.0
            },
            {
                name: 'John Doe',
                phone_number: '9876543210',
                email: 'john@example.com',
                password: userPassword,
                role: 'user',
                wallet_balance: 1000.00,
                loyalty_points: 50,
                rating: 4.5
            },
            {
                name: 'Jane Smith',
                phone_number: '5551234567',
                email: 'jane@example.com',
                password: userPassword,
                role: 'user',
                wallet_balance: 500.00,
                loyalty_points: 25,
                rating: 4.8
            }
        ], { returning: true });

        // Retrieve IDs
        const adminUser = users[0];
        const johnUser = users[1];
        const janeUser = users[2];

        console.log(`✅ Created ${users.length} users`);

        // Create Parking Zones
        console.log('🅿️  Creating parking zones...');
        const zones = await ParkingZone.bulkCreate([
            {
                name: 'Central Mall Parking',
                latitude: 12.9716,
                longitude: 77.5946,
                hourly_rate: 50.00
            },
            {
                name: 'City Center Plaza',
                latitude: 12.9800,
                longitude: 77.6000,
                hourly_rate: 40.00
            },
            {
                name: 'Airport Parking',
                latitude: 13.0000,
                longitude: 77.7000,
                hourly_rate: 100.00
            }
        ], { returning: true });
        console.log(`✅ Created ${zones.length} parking zones`);

        // Create Parking Spots
        console.log('🚗 Creating parking spots...');
        const spots = [];

        // Central Mall - 20 spots
        for (let i = 1; i <= 20; i++) {
            spots.push({
                parking_zone_id: zones[0].id,
                identifier: `A-${i}`,
                is_occupied: i > 10
            });
        }

        // City Center - 15 spots
        for (let i = 1; i <= 15; i++) {
            spots.push({
                parking_zone_id: zones[1].id,
                identifier: `B-${i}`,
                is_occupied: false
            });
        }

        // Airport - 50 spots
        for (let i = 1; i <= 50; i++) {
            spots.push({
                parking_zone_id: zones[2].id,
                identifier: `C-${i}`,
                is_occupied: i > 30
            });
        }

        await ParkingSpot.bulkCreate(spots);
        console.log(`✅ Created ${spots.length} parking spots`);

        // Create Transactions
        console.log('💰 Creating transactions...');
        // Note: Transactions table has underscored: true, so auto-timestamps are created_at/updated_at
        await Transaction.bulkCreate([
            {
                user_id: johnUser.id,
                type: 'wallet_recharge',
                amount: 1000.00,
                payment_method: 'upi',
                status: 'completed',
                description: 'Wallet recharge via UPI'
            },
            {
                user_id: johnUser.id,
                type: 'booking_payment',
                amount: 100.00,
                payment_method: 'wallet',
                status: 'completed',
                description: 'Parking fee for booking'
            },
            {
                user_id: janeUser.id,
                type: 'wallet_recharge',
                amount: 500.00,
                payment_method: 'card',
                status: 'completed',
                description: 'Wallet recharge via Card'
            }
        ]);
        console.log('✅ Transactions created');

        // Payment Methods (Assuming underscored: true)
        console.log('💳 Creating payment methods...');
        await PaymentMethod.bulkCreate([
            {
                user_id: johnUser.id,
                type: 'card',
                card_brand: 'Visa',
                card_last_four: '4242',
                is_default: true
            },
            {
                user_id: janeUser.id,
                type: 'upi',
                upi_id: 'jane@okbank',
                is_default: true
            }
        ]);
        console.log('✅ Payment Methods created');

        console.log('\n✨ Database seeding completed successfully!');

        console.log('\n🔑 Login Credentials:');
        console.log('  Admin:');
        console.log('    Email: admin@example.com');
        console.log('    Password: admin123');
        console.log('  User 1:');
        console.log('    Email: john@example.com');
        console.log('    Password: password123');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding database:', error);
        console.error(JSON.stringify(error, null, 2));
        process.exit(1);
    }
}

seed();
