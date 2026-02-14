const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USERNAME,
    process.env.DB_PASSWORD,
    {
        host: process.env.DB_HOST,
        dialect: process.env.DB_DIALECT,
        logging: false
    }
);

async function check() {
    try {
        await sequelize.authenticate();
        console.log('Connection has been established successfully.');

        const tables = ['users', 'parking_zones', 'spots', 'transactions', 'notifications', 'payment_methods'];

        for (const table of tables) {
            const [results] = await sequelize.query(`SELECT COUNT(*) FROM "${table}"`);
            console.log(`${table}: ${results[0].count}`);
        }

    } catch (error) {
        console.error('Unable to connect to the database:', error);
    } finally {
        await sequelize.close();
    }
}

check();
