import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/database';
import User from './user';
import Spot from './spot';

class Booking extends Model {
    public id!: number;
    public user_id!: number;
    public spot_id!: number;
    public start_time!: Date;
    public end_time!: Date;
    public total_price!: number;
    public status!: 'active' | 'completed' | 'cancelled';

    public Spot?: Spot;
    public User?: User;

    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

Booking.init(
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        spot_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: Spot,
                key: 'id',
            },
        },
        start_time: {
            type: DataTypes.DATE, // Timestamp
            allowNull: false,
        },
        end_time: {
            type: DataTypes.DATE, // Timestamp
            allowNull: false,
        },
        total_price: {
            type: DataTypes.FLOAT,
            allowNull: false,
            defaultValue: 0.0
        },
        status: {
            type: DataTypes.STRING(20),
            defaultValue: 'active',
        },
    },
    {
        sequelize,
        tableName: 'bookings',
        timestamps: true,
    }
);

export default Booking;
