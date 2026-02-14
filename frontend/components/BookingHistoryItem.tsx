import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';

interface BookingHistoryItemProps {
    booking: any;
}

const BookingHistoryItem: React.FC<BookingHistoryItemProps> = ({ booking }) => {
    const startTime = new Date(booking.start_time);
    const endTime = new Date(booking.end_time);

    // Calculate duration in hours
    const durationMs = endTime.getTime() - startTime.getTime();
    const durationHrs = (durationMs / (1000 * 60 * 60)).toFixed(1);

    return (
        <View style={styles.card}>
            <View style={styles.leftContent}>
                <View style={styles.iconBox}>
                    <FontAwesome name="map-marker" size={16} color="#4f46e5" />
                </View>
                <View style={styles.details}>
                    <Text style={styles.spotIdentifier}>{booking.Spot?.identifier || `Spot #${booking.spot_id}`}</Text>
                    <Text style={styles.zoneName}>{booking.Spot?.ParkingZone?.name || 'Local Parking'}</Text>
                    <Text style={styles.timeInfo}>
                        {startTime.toLocaleDateString()} • {startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {durationHrs} hrs
                    </Text>
                </View>
            </View>
            <View style={styles.rightContent}>
                <Text style={styles.price}>₹{parseFloat(booking.total_price || 0).toFixed(0)}</Text>
                <View style={[styles.statusBadge, booking.status === 'active' && new Date(booking.end_time) > new Date() ? styles.statusActive : styles.statusCompleted]}>
                    <Text style={[styles.statusText, booking.status === 'active' && new Date(booking.end_time) > new Date() ? styles.statusTextActive : styles.statusTextCompleted]}>
                        {booking.status === 'active' && new Date(booking.end_time) > new Date() ? 'Upcoming' : 'Completed'}
                    </Text>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#ffffff',
        padding: 16,
        marginHorizontal: 20,
        marginBottom: 12,
        borderRadius: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    leftContent: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    iconBox: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: '#f5f3ff',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 14,
    },
    details: {
        flex: 1,
    },
    spotIdentifier: {
        fontSize: 16,
        fontWeight: '800',
        color: '#1e1b4b',
        marginBottom: 2,
    },
    zoneName: {
        fontSize: 13,
        fontWeight: '600',
        color: '#6366f1',
        marginBottom: 4,
    },
    timeInfo: {
        fontSize: 11,
        color: '#94a3b8',
        fontWeight: '500',
    },
    rightContent: {
        alignItems: 'flex-end',
        gap: 6,
    },
    price: {
        fontSize: 17,
        fontWeight: '900',
        color: '#1e1b4b',
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    statusActive: {
        backgroundColor: '#ecfdf5',
    },
    statusCompleted: {
        backgroundColor: '#f8fafc',
    },
    statusText: {
        fontSize: 10,
        fontWeight: '800',
        textTransform: 'uppercase',
    },
    statusTextActive: {
        color: '#10b981',
    },
    statusTextCompleted: {
        color: '#64748b',
    },
});

export default BookingHistoryItem;
