
import sequelize from '../src/config/database';
import '../src/models'; // Register models

async function debugSync() {
    try {
        console.log('Authenticating...');
        await sequelize.authenticate();
        console.log('Connected.');

        console.log('Syncing...');
        await sequelize.sync({ alter: true });
        console.log('Sync successful!');
    } catch (error: any) {
        console.error('SYNC ERROR:', error);
        if (error.original) {
            console.error('SQL Error:', error.original);
        }
    } finally {
        await sequelize.close();
    }
}

debugSync();
