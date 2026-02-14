"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
var sequelize_1 = require("sequelize");
var database_1 = __importDefault(require("../src/config/database"));
var booking_1 = __importDefault(require("../src/models/booking"));
var spot_1 = __importDefault(require("../src/models/spot"));
var forceExpire = function () { return __awaiter(void 0, void 0, void 0, function () {
    var now, expiredBookings, anyActive, _i, expiredBookings_1, booking, error_1;
    var _a;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                _b.trys.push([0, 11, , 12]);
                return [4 /*yield*/, database_1.default.authenticate()];
            case 1:
                _b.sent();
                console.log('Database connected.');
                now = new Date();
                console.log('Current Server Time (ISO):', now.toISOString());
                console.log('Current Server Time (Local):', now.toString());
                // Find all active bookings that have passed their end time
                // Logging the query condition
                console.log('Searching for bookings with end_time <=', now);
                return [4 /*yield*/, booking_1.default.findAll({
                        where: {
                            status: 'active',
                            end_time: (_a = {},
                                _a[sequelize_1.Op.lte] = now,
                                _a)
                        },
                        include: [spot_1.default]
                    })];
            case 2:
                expiredBookings = _b.sent();
                console.log("Found ".concat(expiredBookings.length, " expired bookings."));
                if (!(expiredBookings.length === 0)) return [3 /*break*/, 4];
                return [4 /*yield*/, booking_1.default.findOne({ where: { status: 'active' } })];
            case 3:
                anyActive = _b.sent();
                if (anyActive) {
                    console.log('DEBUG: Found an active booking (not expired). End time:', anyActive.end_time);
                }
                else {
                    console.log('DEBUG: No active bookings found at all.');
                }
                _b.label = 4;
            case 4:
                _i = 0, expiredBookings_1 = expiredBookings;
                _b.label = 5;
            case 5:
                if (!(_i < expiredBookings_1.length)) return [3 /*break*/, 10];
                booking = expiredBookings_1[_i];
                console.log("Expiring Booking ID: ".concat(booking.id, ", End Time: ").concat(booking.end_time));
                // Mark booking as completed
                booking.status = 'completed';
                return [4 /*yield*/, booking.save()];
            case 6:
                _b.sent();
                if (!booking.Spot) return [3 /*break*/, 8];
                console.log("  -> Freeing Spot ".concat(booking.Spot.identifier, " (Current occupied: ").concat(booking.Spot.is_occupied, ")"));
                booking.Spot.is_occupied = false;
                return [4 /*yield*/, booking.Spot.save()];
            case 7:
                _b.sent();
                console.log("  -> Spot freed.");
                return [3 /*break*/, 9];
            case 8:
                console.log('  -> No spot associated with this booking.');
                _b.label = 9;
            case 9:
                _i++;
                return [3 /*break*/, 5];
            case 10:
                console.log('Done.');
                process.exit(0);
                return [3 /*break*/, 12];
            case 11:
                error_1 = _b.sent();
                console.error('Error:', error_1);
                process.exit(1);
                return [3 /*break*/, 12];
            case 12: return [2 /*return*/];
        }
    });
}); };
forceExpire();
