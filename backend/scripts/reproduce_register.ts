
import User from '../src/models/user';
import sequelize from '../src/config/database';
import bcrypt from 'bcryptjs';

async function reproduceRegister() {
    try {
        console.log('Connecting to database...');
        await sequelize.authenticate();
        console.log('Database connected.');

        const payload = {
            email: "jimi12@gmail.com",
            name: "Jimisha",
            password: "jimi12",
            phone_number: "7861894156"
        };

        console.log('Attempting to create user with payload:', payload);

        // Simulate Controller Logic
        const existingUser = await User.findOne({ where: { phone_number: payload.phone_number } });
        if (existingUser) {
            console.log('⚠️  User already exists (Simulating 400 Bad Request)');
            return;
        }

        const hashedPassword = await bcrypt.hash(payload.password, 10);

        const user = await User.create({
            name: payload.name,
            phone_number: payload.phone_number,
            email: payload.email,
            password: hashedPassword,
            role: 'user',
            wallet_balance: 0,
            loyalty_points: 0,
            rating: 5.0,
            is_blocked: false
        });

        console.log('✅ User created successfully:', user.toJSON());

    } catch (error: any) {
        console.error('❌ Failed to create user:', error);
        if (error.name === 'SequelizeValidationError') {
            console.error('Validation Errors:', error.errors);
        }
        if (error.original) {
            console.error('Original DB Error:', error.original);
        }
    } finally {
        await sequelize.close();
    }
}

reproduceRegister();
