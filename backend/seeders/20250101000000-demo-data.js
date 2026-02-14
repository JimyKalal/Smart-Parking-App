'use strict';
const bcrypt = require('bcryptjs');

module.exports = {
    up: async (queryInterface, Sequelize) => {
        // Hash passwords
        const adminPassword = await bcrypt.hash('admin123', 10);
        const userPassword = await bcrypt.hash('password123', 10);

        // Insert Users (Admin and Regular Users)
        await queryInterface.bulkInsert('users', [
            {
                id: 1,
                name: 'Admin User',
                phone_number: '1234567890',
                email: 'admin@example.com',
                password: adminPassword,
                role: 'admin',
                wallet_balance: 0,
                loyalty_points: 0,
                rating: 5.0,
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                id: 2,
                name: 'John Doe',
                phone_number: '9876543210',
                email: 'john@example.com',
                password: userPassword,
                role: 'user',
                wallet_balance: 1000.00,
                loyalty_points: 50,
                rating: 4.5,
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                id: 3,
                name: 'Jane Smith',
                phone_number: '5551234567',
                email: 'jane@example.com',
                password: userPassword,
                role: 'user',
                wallet_balance: 500.00,
                loyalty_points: 25,
                rating: 4.8,
                createdAt: new Date(),
                updatedAt: new Date()
            }
        ], {});

        // Insert Parking Zones
        await queryInterface.bulkInsert('parking_zones', [
            {
                id: 1,
                name: 'Central Mall Parking',
                address: '123 Main Street, Downtown',
                latitude: 12.9716,
                longitude: 77.5946,
                hourly_rate: 50.00,
                total_spots: 20,
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                id: 2,
                name: 'City Center Plaza',
                address: '456 Park Avenue',
                latitude: 12.9800,
                longitude: 77.6000,
                hourly_rate: 40.00,
                total_spots: 15,
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                id: 3,
                name: 'Airport Parking',
                address: 'Airport Road',
                latitude: 13.0000,
                longitude: 77.7000,
                hourly_rate: 100.00,
                total_spots: 50,
                createdAt: new Date(),
                updatedAt: new Date()
            }
        ], {});

        // Insert Parking Spots
        const spots = [];
        // Central Mall - 20 spots (10 available, 10 occupied)
        for (let i = 1; i <= 20; i++) {
            spots.push({
                id: i,
                parking_zone_id: 1,
                identifier: `A-${i}`, // Changed from spot_number
                is_occupied: i > 10, // First 10 available, rest occupied
                createdAt: new Date(),
                updatedAt: new Date()
            });
        }
        // City Center - 15 spots (all available)
        for (let i = 1; i <= 15; i++) {
            spots.push({
                id: 20 + i,
                parking_zone_id: 2,
                identifier: `B-${i}`,
                is_occupied: false,
                createdAt: new Date(),
                updatedAt: new Date()
            });
        }
        // Airport - 50 spots (30 available, 20 occupied)
        for (let i = 1; i <= 50; i++) {
            spots.push({
                id: 35 + i,
                parking_zone_id: 3,
                identifier: `C-${i}`,
                is_occupied: i > 30,
                createdAt: new Date(),
                updatedAt: new Date()
            });
        }
        await queryInterface.bulkInsert('spots', spots, {}); // Changed table name from parking_spots

        // Insert Transactions
        await queryInterface.bulkInsert('transactions', [
            {
                id: 1,
                user_id: 2,
                type: 'wallet_recharge',
                amount: 1000.00,
                status: 'completed',
                description: 'Wallet recharge via UPI',
                payment_method: 'upi', // Added missing field
                created_at: new Date('2026-02-10'),
                updated_at: new Date('2026-02-10')
            },
            {
                id: 2,
                user_id: 2,
                type: 'booking_payment',
                amount: 100.00,
                status: 'completed',
                description: 'Parking fee for booking #1',
                payment_method: 'wallet', // Added missing field
                created_at: new Date('2026-02-11'),
                updated_at: new Date('2026-02-11')
            },
            {
                id: 3,
                user_id: 3,
                type: 'wallet_recharge',
                amount: 500.00,
                status: 'completed',
                description: 'Wallet recharge via Card',
                payment_method: 'card', // Added missing field
                created_at: new Date('2026-02-11'),
                updated_at: new Date('2026-02-11')
            }
        ], {});

        // Insert Notifications
        await queryInterface.bulkInsert('notifications', [
            {
                id: 1,
                user_id: 2,
                message: 'Welcome to Smart Parking!',
                type: 'system',
                is_read: false,
                createdAt: new Date('2026-02-10'),
                updatedAt: new Date('2026-02-10')
            },
            {
                id: 2,
                user_id: 2,
                message: 'Your wallet has been recharged with ₹1000',
                type: 'wallet',
                is_read: true,
                createdAt: new Date('2026-02-10'),
                updatedAt: new Date('2026-02-10')
            },
            {
                id: 3,
                user_id: 2,
                message: 'Your booking has started at Central Mall Parking',
                type: 'booking',
                is_read: false,
                created_at: new Date('2026-02-11'),
                updated_at: new Date('2026-02-11')
            },
            {
                id: 4,
                user_id: 3,
                message: 'Welcome to Smart Parking!',
                type: 'system',
                is_read: false,
                created_at: new Date('2026-02-11'),
                updated_at: new Date('2026-02-11')
            }
        ], {});

        // Insert Payment Methods
        await queryInterface.bulkInsert('payment_methods', [
            {
                id: 1,
                user_id: 2,
                type: 'card',
                card_brand: 'Visa',
                card_last_four: '4242',
                card_expiry_month: '12',
                card_expiry_year: '2025',
                is_default: true,
                created_at: new Date(),
                updated_at: new Date()
            },
            {
                id: 2,
                user_id: 3,
                type: 'upi',
                upi_id: 'jane@okbank',
                is_default: true,
                created_at: new Date(),
                updated_at: new Date()
            }
        ], {});

        console.log('✅ Seeder completed successfully!');
        console.log('📊 Created:');
        console.log('  - 3 Users (1 Admin, 2 Regular)');
        console.log('  - 3 Parking Zones');
        console.log('  - 85 Parking Spots');
        console.log('  - 3 Transactions');
        console.log('  - 4 Notifications');
        console.log('  - 2 Payment Methods');
    },

    down: async (queryInterface, Sequelize) => {
        await queryInterface.bulkDelete('payment_methods', null, {});
        await queryInterface.bulkDelete('notifications', null, {});
        await queryInterface.bulkDelete('transactions', null, {});
        await queryInterface.bulkDelete('parking_spots', null, {});
        await queryInterface.bulkDelete('parking_zones', null, {});
        await queryInterface.bulkDelete('users', null, {});
    }
};
