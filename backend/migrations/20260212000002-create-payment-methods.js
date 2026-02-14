'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('payment_methods', {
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
            type: {
                type: Sequelize.ENUM('card', 'upi'),
                allowNull: false
            },
            card_last_four: {
                type: Sequelize.STRING(4),
                allowNull: true
            },
            card_brand: {
                type: Sequelize.STRING(20),
                allowNull: true
            },
            upi_id: {
                type: Sequelize.STRING,
                allowNull: true
            },
            is_default: {
                type: Sequelize.BOOLEAN,
                allowNull: false,
                defaultValue: false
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

        await queryInterface.addIndex('payment_methods', ['user_id']);
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable('payment_methods');
    }
};
