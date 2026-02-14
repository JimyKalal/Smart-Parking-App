
import sequelize from '../src/config/database';
import { QueryTypes } from 'sequelize';

async function checkAndFixSchema() {
    try {
        await sequelize.authenticate();
        console.log('Connected.');

        // Check if column exists
        const [results] = await sequelize.query(
            "SELECT column_name FROM information_schema.columns WHERE table_name = 'parking_zones' AND column_name = 'hourly_rate';"
        );

        if (results.length === 0) {
            console.log('Column hourly_rate missing. Adding it...');
            await sequelize.query(
                "ALTER TABLE parking_zones ADD COLUMN hourly_rate DECIMAL(10, 2) NOT NULL DEFAULT 5.00;"
            );
            console.log('Column added successfully.');
        } else {
            console.log('Column hourly_rate already exists.');
        }

    } catch (error) {
        console.error('Schema Fix Error:', error);
    } finally {
        await sequelize.close();
    }
}

checkAndFixSchema();
