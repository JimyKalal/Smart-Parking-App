import User from './src/models/user';
import sequelize from './src/config/database';
import bcrypt from 'bcryptjs';

async function restoreAdmin() {
    try {
        await sequelize.authenticate();
        console.log('Database connected.');

        const adminEmail = 'admin@gmail.com';
        const hashedPassword = await bcrypt.hash('admin123', 10);

        const [admin, created] = await User.findOrCreate({
            where: { email: adminEmail },
            defaults: {
                name: 'System Admin',
                phone_number: '0000000000',
                password: hashedPassword,
                role: 'admin',
                wallet_balance: 1000.00,
                loyalty_points: 500,
                rating: 5.0,
                is_blocked: false
            }
        });

        if (created) {
            console.log('Admin user created successfully.');
        } else {
            console.log('Admin user already exists. Updating password...');
            admin.password = hashedPassword;
            await admin.save();
            console.log('Admin password updated.');
        }

    } catch (error) {
        console.error('Failed to restore admin:', error);
    } finally {
        await sequelize.close();
    }
}

restoreAdmin();
