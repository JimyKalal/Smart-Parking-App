import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/database';
import ParkingZone from './parkingZone';

class Spot extends Model {
    public id!: number;
    public parking_zone_id!: number;
    public identifier!: string;
    public is_occupied!: boolean;

    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

Spot.init(
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        parking_zone_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: ParkingZone,
                key: 'id',
            },
        },
        identifier: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        is_occupied: {
            type: DataTypes.BOOLEAN,
            defaultValue: false,
        },
    },
    {
        sequelize,
        tableName: 'spots',
        timestamps: true, // Migration has createdAt/updatedAt
    }
);

export default Spot;
