import sequelize from './src/config/database';

async function checkSchema() {
    try {
        console.log('--- Checking users table schema ---');
        const [results] = await sequelize.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'users'");
        console.log('Columns in users table:');
        console.log(JSON.stringify(results, null, 2));
    } catch (error) {
        console.error('Failed to get schema:', error);
    } finally {
        await sequelize.close();
    }
}

checkSchema();
