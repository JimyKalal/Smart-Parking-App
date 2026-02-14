import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/database';
import Booking from './booking';

class Payment extends Model {
    public id!: number;
    public booking_id!: number;
    public amount!: number;
    public status!: string; // pending, completed, failed

    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

Payment.init(
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        booking_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: Booking,
                key: 'id',
            },
        },
        amount: {
            type: DataTypes.FLOAT,
            allowNull: false,
        },
        status: {
            type: DataTypes.ENUM('pending', 'completed', 'failed'),
            defaultValue: 'pending',
        },
    },
    {
        sequelize,
        tableName: 'payments',
        timestamps: true,
    }
);

export default Payment;
