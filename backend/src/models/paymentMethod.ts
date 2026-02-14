import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';
import User from './user';

interface PaymentMethodAttributes {
    id: number;
    user_id: number;
    type: 'card' | 'upi';
    card_last_four?: string | null;
    card_brand?: string | null;
    upi_id?: string | null;
    is_default: boolean;
    created_at?: Date;
    updated_at?: Date;
}

interface PaymentMethodCreationAttributes extends Optional<PaymentMethodAttributes, 'id' | 'card_last_four' | 'card_brand' | 'upi_id' | 'is_default' | 'created_at' | 'updated_at'> { }

class PaymentMethod extends Model<PaymentMethodAttributes, PaymentMethodCreationAttributes> implements PaymentMethodAttributes {
    public id!: number;
    public user_id!: number;
    public type!: 'card' | 'upi';
    public card_last_four!: string | null;
    public card_brand!: string | null;
    public upi_id!: string | null;
    public is_default!: boolean;
    public readonly created_at!: Date;
    public readonly updated_at!: Date;
}

PaymentMethod.init(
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
            type: DataTypes.ENUM('card', 'upi'),
            allowNull: false,
        },
        card_last_four: {
            type: DataTypes.STRING(4),
            allowNull: true,
        },
        card_brand: {
            type: DataTypes.STRING(20),
            allowNull: true,
        },
        upi_id: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        is_default: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
        },
    },
    {
        sequelize,
        tableName: 'payment_methods',
        timestamps: true,
        underscored: true,
    }
);

export default PaymentMethod;
