'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn('parking_zones', 'osm_id', {
            type: Sequelize.BIGINT,
            allowNull: true,
            unique: true
        });
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.removeColumn('parking_zones', 'osm_id');
    }
};
