'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('parking_zones', [
      {
        name: 'Adajan Parking Complex',
        address: 'Adajan, Surat',
        latitude: 21.1959,
        longitude: 72.7933,
        hourly_rate: 20.00,
        total_spots: 50,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Rahul Raj Mall Parking',
        address: 'Piplod, Surat',
        latitude: 21.1517,
        longitude: 72.7758,
        hourly_rate: 30.00,
        total_spots: 100,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: 'Station Area Premium',
        address: 'Surat Railway Station',
        latitude: 21.2035,
        longitude: 72.8392,
        hourly_rate: 50.00,
        total_spots: 30,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ], {});
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('parking_zones', null, {});
  }
};
