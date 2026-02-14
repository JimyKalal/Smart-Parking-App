import User from '../src/models/user';
import sequelize from '../src/config/database';

async function checkAdmin() {
    try {
        await sequelize.authenticate();
        const users = await User.findAll();
        console.log('--- Current Users in DB ---');
        users.forEach(u => {
            console.log(`ID: ${u.id} | Name: ${u.name} | Role: ${u.role} | Identifier: ${u.email || u.phone_number}`);
        });
        console.log('---------------------------');
        process.exit(0);
    } catch (error) {
        console.error('Error checking users:', error);
        process.exit(1);
    }
}

checkAdmin();
