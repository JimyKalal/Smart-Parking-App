import User from '../src/models/user';
import ParkingZone from '../src/models/parkingZone';
import Spot from '../src/models/spot';
import sequelize from '../src/config/database';

async function checkData() {
    try {
        await sequelize.authenticate();
        console.log('--- Database Check ---');

        const userCount = await User.count();
        const users = await User.findAll({ attributes: ['id', 'name', 'phone_number', 'email'] });
        console.log(`Users (${userCount}):`);
        console.log(JSON.stringify(users, null, 2));

        const zoneCount = await ParkingZone.count();
        const zones = await ParkingZone.findAll();
        console.log(`\nParking Zones (${zoneCount}):`);
        console.log(JSON.stringify(zones, null, 2));

        const spotCount = await Spot.count();
        console.log(`\nTotal Spots: ${spotCount}`);

        process.exit(0);
    } catch (error) {
        console.error('Check failed:', error);
        process.exit(1);
    }
}

checkData();
