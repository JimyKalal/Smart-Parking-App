import User from '../src/models/user';
import sequelize from '../src/config/database';
import bcrypt from 'bcryptjs';

async function seedAdmin() {
    try {
        await sequelize.authenticate();

        const adminEmail = 'admin123@gmail.com';
        const hashedPassword = await bcrypt.hash('admin123', 10);

        const [user, created] = await User.findOrCreate({
            where: { email: adminEmail },
            defaults: {
                name: 'Admin User',
                phone_number: '1234567890',
                password: hashedPassword,
                role: 'admin',
                wallet_balance: 0,
                loyalty_points: 0,
                rating: 5.0,
                is_blocked: false
            }
        });

        if (created) {
            console.log('✅ Admin user created successfully.');
        } else {
            // Update existing user to admin if necessary
            user.role = 'admin';
            user.password = hashedPassword;
            await user.save();
            console.log('✅ User already existed, updated to Admin role and password reset.');
        }

        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding admin:', error);
        process.exit(1);
    }
}

seedAdmin();
