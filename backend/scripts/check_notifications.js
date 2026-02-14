const { Sequelize } = require('sequelize');
const config = require('../config/config.js').development;

const sequelize = new Sequelize(config.database, config.username, config.password, {
    host: config.host,
    dialect: config.dialect,
    logging: false
});

async function checkNotifications() {
    try {
        const results = await sequelize.query("SELECT * FROM notifications WHERE user_id = 1", {
            type: Sequelize.QueryTypes.SELECT
        });
        console.log('Notifications for User 1:', JSON.stringify(results, null, 2));
    } catch (error) {
        console.error('Error:', error);
    } finally {
        await sequelize.close();
    }
}

checkNotifications();
