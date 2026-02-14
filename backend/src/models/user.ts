import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/database';

class User extends Model {
    declare public id: number;
    declare public name: string;
    declare public phone_number: string;
    declare public email: string;
    declare public password: string;
    declare public push_token: string | undefined;
    declare public role: 'user' | 'admin';
    declare public wallet_balance: number;
    declare public loyalty_points: number;
    declare public rating: number;
    declare public profile_image_url: string | undefined;
    declare public is_blocked: boolean;

    declare public readonly createdAt: Date;
    declare public readonly updatedAt: Date;
}

User.init(
    {
        id: {
            type: DataTypes.INTEGER,  // Changed from UUID
            autoIncrement: true,
            primaryKey: true,
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        email: {
            type: DataTypes.STRING,
            allowNull: true,
            unique: true,
            validate: {
                isEmail: true,
            }
        },
        phone_number: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
        },
        password: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        push_token: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },
        role: {
            type: DataTypes.ENUM('user', 'admin'),
            allowNull: false,
            defaultValue: 'user',
        },
        wallet_balance: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
            defaultValue: 0.00,
        },
        loyalty_points: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0,
        },
        rating: {
            type: DataTypes.DECIMAL(3, 2),
            allowNull: false,
            defaultValue: 5.00,
        },
        profile_image_url: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        is_blocked: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
        },
    },
    {
        sequelize,
        tableName: 'users',
        timestamps: true,
    }
);

export default User;
