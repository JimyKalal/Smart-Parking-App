
import sequelize from '../src/config/database';

async function checkUserSchema() {
    try {
        await sequelize.authenticate();
        console.log('Connected.');

        const [results] = await sequelize.query(
            "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'users';"
        );

        console.log("SCHEMA RESULTS:", JSON.stringify(results, null, 2));

    } catch (error) {
        console.error('Schema Check Error:', error);
    } finally {
        await sequelize.close();
    }
}

checkUserSchema();
