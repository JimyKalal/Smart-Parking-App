'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('transactions', {
            id: {
                allowNull: false,
                autoIncrement: true,
                primaryKey: true,
                type: Sequelize.INTEGER
            },
            user_id: {
                type: Sequelize.INTEGER,  // Changed from UUID to INTEGER
                allowNull: false,
                references: {
                    model: 'users',
                    key: 'id'
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE'
            },
            booking_id: {
                type: Sequelize.INTEGER,
                allowNull: true,
                references: {
                    model: 'bookings',
                    key: 'id'
                },
                onUpdate: 'CASCADE',
                onDelete: 'SET NULL'
            },
            type: {
                type: Sequelize.ENUM('booking_payment', 'wallet_recharge', 'refund'),
                allowNull: false
            },
            amount: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: false
            },
            payment_method: {
                type: Sequelize.ENUM('wallet', 'upi', 'card', 'cash'),
                allowNull: false
            },
            status: {
                type: Sequelize.ENUM('pending', 'completed', 'failed'),
                allowNull: false,
                defaultValue: 'pending'
            },
            description: {
                type: Sequelize.STRING,
                allowNull: true
            },
            metadata: {
                type: Sequelize.JSON,
                allowNull: true
            },
            created_at: {
                allowNull: false,
                type: Sequelize.DATE,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
            },
            updated_at: {
                allowNull: false,
                type: Sequelize.DATE,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
            }
        });

        await queryInterface.addIndex('transactions', ['user_id']);
        await queryInterface.addIndex('transactions', ['booking_id']);
        await queryInterface.addIndex('transactions', ['created_at']);
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable('transactions');
    }
};
