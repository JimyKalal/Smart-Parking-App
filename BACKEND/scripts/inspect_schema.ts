import sequelize from '../src/config/database';

async function inspectSchema() {
    try {
        await sequelize.authenticate();
        console.log('--- Table Schema Check ---');

        const [results] = await sequelize.query(`
            SELECT table_name, column_name, data_type 
            FROM information_schema.columns 
            WHERE table_schema = 'public'
            ORDER BY table_name, ordinal_position;
        `);

        console.log('All Columns in public schema:');
        console.log(JSON.stringify(results, null, 2));

        const [tables]: any[] = await sequelize.query(`
            SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';
        `);
        console.log('\nAll Tables in public schema:');
        console.log(JSON.stringify(tables, null, 2));

        process.exit(0);
    } catch (error) {
        console.error('Inspection failed:', error);
        process.exit(1);
    }
}

inspectSchema();
