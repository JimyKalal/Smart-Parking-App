import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/database';

class ParkingZone extends Model {
    public id!: number;
    public name!: string;
    public address!: string;
    public latitude!: number;
    public longitude!: number;
    public hourly_rate!: number;
    public osm_id?: number;

    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

ParkingZone.init(
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        osm_id: {
            type: DataTypes.BIGINT,
            allowNull: true,
            unique: true,
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        address: {
            type: DataTypes.STRING,
            allowNull: true, // Allow null for backward compatibility if needed, or false if sure
        },
        latitude: {
            type: DataTypes.FLOAT,
            allowNull: false,
        },
        longitude: {
            type: DataTypes.FLOAT,
            allowNull: false,
        },
        hourly_rate: {
            type: DataTypes.FLOAT,
            allowNull: false,
        },
    },
    {
        sequelize,
        tableName: 'parking_zones',
        timestamps: true, // Migration has createdAt/updatedAt
    }
);

export default ParkingZone;
