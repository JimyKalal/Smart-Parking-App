import dotenv from 'dotenv';
import app from './app';
import sequelize from './config/database';

dotenv.config();

const PORT = process.env.PORT || 3000;

async function startServer() {
    try {
        await sequelize.authenticate();
        console.log('Database connection has been established successfully.');

        // Sync database (safe mode - no alter)
        // DISABLED: Using migrations instead to avoid type conflicts
        // await sequelize.sync();
        // console.log('Database synchronized.');

        app.listen(Number(PORT), '0.0.0.0', () => {
            console.log(`Server is running on port ${PORT} at 0.0.0.0`);
        });

        // Keep-alive heartbeat to prevent premature exit
        setInterval(() => { }, 60000);
    } catch (error) {
        console.error('Unable to connect to the database:', error);
    }
}

startServer();
