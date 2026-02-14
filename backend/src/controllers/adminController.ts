import { Request, Response } from 'express';
import { User, Booking, ParkingZone, Spot, Transaction } from '../models';
import { Op } from 'sequelize';
import sequelize from '../config/database';

/**
 * Get dashboard zones overview (Live Status)
 * GET /api/admin/zones
 */
export const getZonesStats = async (req: Request, res: Response) => {
    try {
        const zones = await ParkingZone.findAll({
            include: [{
                model: Spot,
                include: [{
                    model: Booking,
                    where: { status: 'active' },
                    required: false,
                    include: [{ model: User, attributes: ['name', 'phone_number'] }]
                }]
            }]
        });

        // Current active bookings count
        const activeBookingsCount = await Booking.count({ where: { status: 'active' } });

        // Calculate Peak Hour (Simplified logic: Most common hour for bookings in last 30 days)
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const recentBookings = await Booking.findAll({
            where: { createdAt: { [Op.gte]: thirtyDaysAgo } },
            attributes: ['createdAt'],
            raw: true
        });

        const hoursDistribution = new Array(24).fill(0);
        recentBookings.forEach((b: any) => {
            if (b.createdAt) {
                const date = new Date(b.createdAt);
                if (!isNaN(date.getTime())) {
                    const hour = date.getHours();
                    hoursDistribution[hour]++;
                }
            }
        });
        const peakHourIndex = hoursDistribution.indexOf(Math.max(...hoursDistribution));
        const peakHour = `${peakHourIndex}:00 - ${peakHourIndex + 1}:00`;

        const totalSpots = await Spot.count();
        const totalOccupied = await Spot.count({ where: { is_occupied: true } });
        const utilization = totalSpots > 0 ? Math.round((totalOccupied / totalSpots) * 100) : 0;

        const formattedZones = zones.map(zone => {
            const spots = zone.dataValues.Spots || [];
            const zTotal = spots.length;
            const zOccupied = spots.filter((s: any) => s.is_occupied).length;
            const zAvailable = zTotal - zOccupied;

            return {
                id: zone.id,
                name: zone.name,
                address: zone.address,
                hourly_rate: zone.hourly_rate,
                stats: {
                    total: zTotal,
                    occupied: zOccupied,
                    available: zAvailable
                },
                spots: spots.map((spot: any) => {
                    const activeBooking = spot.Bookings && spot.Bookings.length > 0 ? spot.Bookings[0] : null;
                    return {
                        id: spot.id,
                        identifier: spot.identifier,
                        is_occupied: spot.is_occupied,
                        type: spot.type,
                        booking: activeBooking ? {
                            id: activeBooking.id,
                            user_name: activeBooking.User?.name || 'Unknown',
                            vehicle_number: activeBooking.vehicle_number,
                            start_time: activeBooking.start_time,
                            end_time: activeBooking.end_time
                        } : null
                    };
                }).sort((a: any, b: any) => a.id - b.id)
            };
        });

        res.json({
            summary: {
                totalZones: zones.length,
                totalSpots,
                totalOccupied,
                totalAvailable: totalSpots - totalOccupied,
                activeBookings: activeBookingsCount,
                utilization,
                peakHour
            },
            zones: formattedZones
        });
    } catch (error) {
        console.error('Zones stats error:', error);
        res.status(500).json({ message: 'Failed to fetch zones statistics' });
    }
};

/**
 * Get revenue statistics with filters
 * GET /api/admin/revenue?period=daily|monthly|yearly
 */
export const getRevenueStats = async (req: Request, res: Response) => {
    try {
        const { period = 'monthly' } = req.query;
        let dateFormat;
        let groupBy;



        let groupByVal;
        const whereCondition: any = {
            type: 'booking_payment',
            status: 'completed'
        };

        if (period === 'daily') {
            const startOfDay = new Date();
            startOfDay.setHours(0, 0, 0, 0);
            whereCondition.createdAt = { [Op.gte]: startOfDay };

            if (process.env.DB_DIALECT === 'postgres') {
                groupByVal = "TO_CHAR(created_at, 'HH24:00')";
            } else {
                groupByVal = "strftime('%H:00', created_at)";
            }
        } else {
            if (process.env.DB_DIALECT === 'postgres') {
                if (period === 'yearly') {
                    groupByVal = "TO_CHAR(created_at, 'YYYY')";
                } else if (period === 'monthly') {
                    groupByVal = "TO_CHAR(created_at, 'YYYY-MM')";
                } else {
                    groupByVal = "TO_CHAR(created_at, 'YYYY-MM-DD')";
                }
            } else {
                if (period === 'yearly') {
                    groupByVal = "strftime('%Y', created_at)";
                } else if (period === 'monthly') {
                    groupByVal = "strftime('%Y-%m', created_at)";
                } else {
                    groupByVal = "strftime('%Y-%m-%d', created_at)";
                }
            }
        }

        const stats = await Transaction.findAll({
            where: whereCondition,
            attributes: [
                [sequelize.fn('SUM', sequelize.col('amount')), 'totalRevenue'],
                [sequelize.fn('COUNT', sequelize.col('id')), 'totalBookings'],
                // Grouping for chart
                [sequelize.literal(groupByVal), 'date']
            ],
            group: [sequelize.literal(groupByVal) as any],
            order: [[sequelize.literal('date'), 'ASC']],
            raw: true
        });

        const totalRevenue = stats.reduce((acc, curr: any) => acc + parseFloat(curr.totalRevenue), 0);
        const totalBookings = stats.reduce((acc, curr: any) => acc + parseInt(curr.totalBookings), 0);

        // Find revenue breakdown per zone
        const revenuePerZone = await Transaction.findAll({
            where: {
                type: 'booking_payment',
                status: 'completed'
            },
            attributes: [
                [sequelize.col('Booking->Spot->ParkingZone.name'), 'zoneName'],
                [sequelize.fn('SUM', sequelize.col('Transaction.amount')), 'totalRevenue']
            ],
            include: [{
                model: Booking,
                attributes: [],
                include: [{
                    model: Spot,
                    attributes: [],
                    include: [{
                        model: ParkingZone,
                        attributes: []
                    }]
                }]
            }],
            group: [sequelize.col('Booking->Spot->ParkingZone.name')],
            raw: true
        });

        res.json({
            period,
            totalRevenue,
            totalBookings,
            chartData: stats.map((s: any) => ({
                label: s.date,
                value: parseFloat(s.totalRevenue)
            })),
            revenuePerZone: revenuePerZone.map((r: any) => ({
                zone: r.zoneName || 'Unknown',
                revenue: parseFloat(r.totalRevenue)
            }))
        });

    } catch (error) {
        console.error('Revenue stats error:', error);
        res.status(500).json({ message: 'Failed to fetch revenue statistics' });
    }
};

/**
 * Get user analytics
 * GET /api/admin/users
 */
export const getUserStats = async (req: Request, res: Response) => {
    try {
        // Explicitly count users to avoid any potential scope/join issues
        const totalUsers = await User.count({
            where: { role: 'user' }
        });

        // Users who have made at least one booking
        const activeUsersCount = await Booking.count({
            distinct: true,
            col: 'user_id',
            include: [{
                model: User,
                where: { role: 'user' },
                required: true
            }]
        });

        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

        const newUsersThisMonth = await User.count({
            where: {
                role: 'user',
                createdAt: { [Op.gte]: startOfMonth }
            }
        });

        console.log(`[AdminStats] Total: ${totalUsers}, Active: ${activeUsersCount}, New: ${newUsersThisMonth}`);

        // User growth last 7 days
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        sevenDaysAgo.setHours(0, 0, 0, 0);

        const growthStats = await User.findAll({
            where: {
                role: 'user',
                createdAt: { [Op.gte]: sevenDaysAgo }
            },
            attributes: [
                [sequelize.literal(process.env.DB_DIALECT === 'postgres' ? "TO_CHAR(\"User\".\"createdAt\", 'YYYY-MM-DD')" : "strftime('%Y-%m-%d', \"createdAt\")"), 'date'],
                [sequelize.fn('COUNT', sequelize.col('User.id')), 'count']
            ],
            group: [sequelize.literal(process.env.DB_DIALECT === 'postgres' ? "TO_CHAR(\"User\".\"createdAt\", 'YYYY-MM-DD')" : "strftime('%Y-%m-%d', \"createdAt\")") as any],
            order: [[sequelize.literal('date'), 'ASC']],
            raw: true
        });

        // Get top users with SQL aggregation for performance
        const topUsers = await User.findAll({
            where: { role: 'user' },
            attributes: [
                'id', 'name', 'phone_number', 'createdAt',
                [sequelize.fn('COUNT', sequelize.fn('DISTINCT', sequelize.col('Bookings.id'))), 'totalBookings'],
                [sequelize.fn('SUM', sequelize.col('Transactions.amount')), 'totalSpent']
            ],
            include: [
                {
                    model: Transaction,
                    as: 'Transactions',
                    attributes: [],
                    where: { type: 'booking_payment', status: 'completed' },
                    required: false
                },
                {
                    model: Booking,
                    attributes: [],
                    required: false
                }
            ],
            group: ['User.id', 'User.name', 'User.phone_number', 'User.createdAt'],
            order: [[sequelize.fn('SUM', sequelize.col('Transactions.amount')), 'DESC']],
            limit: 20,
            subQuery: false
        });

        const userList = topUsers.map((user: any) => ({
            id: user.id,
            name: user.name,
            phone_number: user.phone_number,
            totalBookings: parseInt(user.get('totalBookings') as string) || 0,
            totalSpent: parseFloat(user.get('totalSpent') as string) || 0,
            createdAt: user.createdAt
        }));

        res.json({
            summary: {
                totalUsers,
                activeUsers: activeUsersCount,
                newUsersThisMonth
            },
            growth: growthStats.map((g: any) => ({
                date: g.date,
                count: parseInt(g.count) || 0
            })),
            users: userList
        });

    } catch (error: any) {
        console.error('User stats error:', error);
        if (error.original) console.error('Original error:', error.original);
        res.status(500).json({ message: 'Failed to fetch user statistics', error: error.message });
    }
};
