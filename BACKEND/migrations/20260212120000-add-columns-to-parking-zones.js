'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn('parking_zones', 'address', {
            type: Sequelize.TEXT,
            allowNull: true
        });

        await queryInterface.addColumn('parking_zones', 'total_spots', {
            type: Sequelize.INTEGER,
            allowNull: false,
            defaultValue: 0
        });
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.removeColumn('parking_zones', 'total_spots');
        await queryInterface.removeColumn('parking_zones', 'address');
    }
};
