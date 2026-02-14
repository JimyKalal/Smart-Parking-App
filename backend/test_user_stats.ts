import { getUserStats } from './src/controllers/adminController';
import { Request, Response } from 'express';
import sequelize from './src/config/database';

async function testController() {
    console.log('--- Calling getUserStats controller directly ---');

    const req = {
        query: {},
        user: { id: 1, role: 'admin' } // Mock user
    } as any as Request;

    const res = {
        json: (data: any) => {
            console.log('SUCCESS RESPONSE:', JSON.stringify(data, null, 2));
        },
        status: (code: number) => {
            console.log('STATUS CODE:', code);
            return res;
        }
    } as any as Response;

    try {
        await getUserStats(req, res);
    } catch (error) {
        console.error('CRASHED BEFORE CATCH BLOCK:', error);
    } finally {
        await sequelize.close();
    }
}

testController();
