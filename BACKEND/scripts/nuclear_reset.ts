import sequelize from '../src/config/database';

async function nuclearReset() {
    try {
        await sequelize.authenticate();
        console.log('Connected to database:', sequelize.getDatabaseName());

        console.log('--- NUCLEAR RESET START ---');

        // Drop all tables
        await sequelize.query(`
            DROP SCHEMA public CASCADE;
            CREATE SCHEMA public;
            GRANT ALL ON SCHEMA public TO postgres;
            GRANT ALL ON SCHEMA public TO public;
        `);

        console.log('Public schema dropped and recreated (All tables, types, and views removed).');
        console.log('--- NUCLEAR RESET FINISHED ---');
        process.exit(0);
    } catch (error) {
        console.error('Nuclear reset failed:', error);
        process.exit(1);
    }
}

nuclearReset();
