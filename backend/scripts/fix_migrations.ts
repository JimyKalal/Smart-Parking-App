import sequelize from '../src/config/database';

async function fixMigrations() {
    try {
        await sequelize.authenticate();
        console.log('Database connected.');

        // Add osm_id column if it doesn't exist
        await sequelize.query('ALTER TABLE parking_zones ADD COLUMN IF NOT EXISTS osm_id BIGINT UNIQUE');
        console.log('osm_id column verified/added.');

        // Insert migration records
        const migrations = [
            '20260210090000-add-email-to-users.js',
            '20260211000000-add-osm-id-to-parking-zones.js'
        ];

        for (const migration of migrations) {
            await sequelize.query('INSERT INTO "SequelizeMeta" (name) VALUES (?) ON CONFLICT DO NOTHING', {
                replacements: [migration]
            });
            console.log(`Migration record for ${migration} ensured.`);
        }

        console.log('Database fixed successfully.');
        process.exit(0);
    } catch (error) {
        console.error('Failed to fix migrations:', error);
        process.exit(1);
    }
}

fixMigrations();
