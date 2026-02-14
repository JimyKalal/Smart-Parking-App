import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';
import User from './user';
import Booking from './booking';

interface TransactionAttributes {
    id: number;
    user_id: number;
    booking_id?: number | null;
    type: 'booking_payment' | 'wallet_recharge' | 'refund';
    amount: number;
    payment_method: 'wallet' | 'upi' | 'card' | 'cash';
    status: 'pending' | 'completed' | 'failed';
    description?: string | null;
    metadata?: any;
    created_at?: Date;
    updated_at?: Date;
}

interface TransactionCreationAttributes extends Optional<TransactionAttributes, 'id' | 'booking_id' | 'description' | 'metadata' | 'created_at' | 'updated_at'> { }

class Transaction extends Model<TransactionAttributes, TransactionCreationAttributes> implements TransactionAttributes {
    public id!: number;
    public user_id!: number;
    public booking_id!: number | null;
    public type!: 'booking_payment' | 'wallet_recharge' | 'refund';
    public amount!: number;
    public payment_method!: 'wallet' | 'upi' | 'card' | 'cash';
    public status!: 'pending' | 'completed' | 'failed';
    public description!: string | null;
    public metadata!: any;
    public readonly created_at!: Date;
    public readonly updated_at!: Date;
}

Transaction.init(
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
        booking_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
                model: Booking,
                key: 'id',
            },
        },
        type: {
            type: DataTypes.ENUM('booking_payment', 'wallet_recharge', 'refund'),
            allowNull: false,
        },
        amount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
        },
        payment_method: {
            type: DataTypes.ENUM('wallet', 'upi', 'card', 'cash'),
            allowNull: false,
        },
        status: {
            type: DataTypes.ENUM('pending', 'completed', 'failed'),
            allowNull: false,
            defaultValue: 'pending',
        },
        description: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        metadata: {
            type: DataTypes.JSON,
            allowNull: true,
        },
    },
    {
        sequelize,
        tableName: 'transactions',
        timestamps: true,
        underscored: true,
    }
);

export default Transaction;
