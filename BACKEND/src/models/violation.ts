import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/database';
import Booking from './booking';

class Violation extends Model {
    public id!: number;
    public booking_id!: number;
    public reason!: string;
    public fine_amount!: number;
    public is_paid!: boolean;

    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

Violation.init(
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
        reason: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        fine_amount: {
            type: DataTypes.FLOAT,
            allowNull: false,
        },
        is_paid: {
            type: DataTypes.BOOLEAN,
            defaultValue: false,
        },
    },
    {
        sequelize,
        tableName: 'violations',
        timestamps: true,
    }
);

export default Violation;
