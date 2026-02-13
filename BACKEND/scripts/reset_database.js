const { Sequelize } = require('sequelize');
const dotenv = require('dotenv');

dotenv.config();

async function resetDatabase() {
    // Connect to postgres database (not parkingdb) to drop/create
    const sequelize = new Sequelize('postgres', process.env.DB_USER || 'postgres', process.env.DB_PASSWORD || 'password', {
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 5432,
        dialect: 'postgres',
        logging: false
    });

    try {
        console.log('Dropping database parkingdb...');
        await sequelize.query('DROP DATABASE IF EXISTS parkingdb;');

        console.log('Creating database parkingdb...');
        await sequelize.query('CREATE DATABASE parkingdb;');

        console.log('✅ Database reset successfully!');
        await sequelize.close();
        process.exit(0);
    } catch (error) {
        console.error('Error resetting database:', error.message);
        await sequelize.close();
        process.exit(1);
    }
}

resetDatabase();
