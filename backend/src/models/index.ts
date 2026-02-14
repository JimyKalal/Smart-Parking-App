import User from './user';
import ParkingZone from './parkingZone';
import Spot from './spot';
import Booking from './booking';
import Payment from './payment';
import Violation from './violation';
import Notification from './notification';
import Transaction from './transaction';
import PaymentMethod from './paymentMethod';

// Associations

// ParkingZone - Spot
ParkingZone.hasMany(Spot, { foreignKey: 'parking_zone_id' });
Spot.belongsTo(ParkingZone, { foreignKey: 'parking_zone_id' });

// Spot - Booking
Spot.hasMany(Booking, { foreignKey: 'spot_id' });
Booking.belongsTo(Spot, { foreignKey: 'spot_id' });

// User - Booking
User.hasMany(Booking, { foreignKey: 'user_id' });
Booking.belongsTo(User, { foreignKey: 'user_id' });

// Booking - Payment
Booking.hasOne(Payment, { foreignKey: 'booking_id' });
Payment.belongsTo(Booking, { foreignKey: 'booking_id' });

// Booking - Violation
Booking.hasMany(Violation, { foreignKey: 'booking_id' });
Violation.belongsTo(Booking, { foreignKey: 'booking_id' });

// User - Notification
User.hasMany(Notification, { foreignKey: 'user_id' });
Notification.belongsTo(User, { foreignKey: 'user_id' });

// User - Transaction
User.hasMany(Transaction, { foreignKey: 'user_id' });
Transaction.belongsTo(User, { foreignKey: 'user_id' });

// Booking - Transaction
Booking.hasMany(Transaction, { foreignKey: 'booking_id' });
Transaction.belongsTo(Booking, { foreignKey: 'booking_id' });

// User - PaymentMethod
User.hasMany(PaymentMethod, { foreignKey: 'user_id' });
PaymentMethod.belongsTo(User, { foreignKey: 'user_id' });

export {
    User,
    ParkingZone,
    Spot,
    Booking,
    Payment,
    Violation,
    Notification,
    Transaction,
    PaymentMethod,
};
