import User from './src/models/user';
import sequelize from './src/config/database';

async function testLoginSim() {
    try {
        await sequelize.authenticate();
        console.log('Database connected.');

        // Find a user (any user)
        const user = await User.findOne();
        if (user) {
            console.log('User found:', user.id);
            console.log('User class constructor name:', user.constructor.name);
            console.log('User instance of User:', user instanceof User);
            console.log('Password field present:', !!user.password);
            // Try to instantiate manually to see if it throws
            try {
                const newUser = new User();
                console.log('Manual instantiation successful.');
            } catch (e: any) {
                console.error('Manual instantiation failed:', e.message);
            }
        } else {
            console.log('No users found in database.');
        }
    } catch (error: any) {
        console.error('Test failed:', error.message);
    } finally {
        await sequelize.close();
    }
}

testLoginSim();
