'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        // Add new fields to users table (removed 'after' clauses for PostgreSQL compatibility)
        await queryInterface.addColumn('users', 'role', {
            type: Sequelize.ENUM('user', 'admin'),
            allowNull: false,
            defaultValue: 'user'
        });

        await queryInterface.addColumn('users', 'wallet_balance', {
            type: Sequelize.DECIMAL(10, 2),
            allowNull: false,
            defaultValue: 0.00
        });

        await queryInterface.addColumn('users', 'loyalty_points', {
            type: Sequelize.INTEGER,
            allowNull: false,
            defaultValue: 0
        });

        await queryInterface.addColumn('users', 'rating', {
            type: Sequelize.DECIMAL(3, 2),
            allowNull: false,
            defaultValue: 5.00
        });

        await queryInterface.addColumn('users', 'profile_image_url', {
            type: Sequelize.STRING,
            allowNull: true
        });

        await queryInterface.addColumn('users', 'is_blocked', {
            type: Sequelize.BOOLEAN,
            allowNull: false,
            defaultValue: false
        });
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.removeColumn('users', 'is_blocked');
        await queryInterface.removeColumn('users', 'profile_image_url');
        await queryInterface.removeColumn('users', 'rating');
        await queryInterface.removeColumn('users', 'loyalty_points');
        await queryInterface.removeColumn('users', 'wallet_balance');
        await queryInterface.removeColumn('users', 'role');
    }
};
