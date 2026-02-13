import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/database';
import User from './user';

class NotificationModel extends Model {
    public id!: number;
    public user_id!: number;
    public type!: string; // booking_confirmed, payment_success, booking_cancelled, etc.
    public message!: string;
    public is_read!: boolean;
    public metadata!: any; // Optional JSON data

    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

NotificationModel.init(
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: User,
                key: 'id',
            },
        },
        type: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        message: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        is_read: {
            type: DataTypes.BOOLEAN,
            defaultValue: false,
        },
        metadata: {
            type: DataTypes.JSON,
            allowNull: true,
        },
    },
    {
        sequelize,
        tableName: 'notifications',
        timestamps: true,
    }
);

export default NotificationModel;
