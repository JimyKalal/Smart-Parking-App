import sequelize from '../src/config/database';

async function checkSchema() {
    try {
        await sequelize.authenticate();
        console.log('Database connected.');

        const [results] = await sequelize.query(`
            SELECT column_name, data_type 
            FROM information_schema.columns 
            WHERE table_name = 'parking_zones'
        `);

        console.log('Columns in parking_zones table:');
        console.table(results);
        process.exit(0);
    } catch (error) {
        console.error('Failed to check schema:', error);
        process.exit(1);
    }
}

checkSchema();
