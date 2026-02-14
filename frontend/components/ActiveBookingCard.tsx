import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform, Linking } from 'react-native';
import * as Notifications from 'expo-notifications';
import { FontAwesome } from '@expo/vector-icons';

interface ActiveBookingCardProps {
    booking: any;
    onEnd?: () => void;
    onNavigate?: () => void;
    onView?: () => void;
}

const ActiveBookingCard: React.FC<ActiveBookingCardProps> = ({ booking, onEnd, onNavigate, onView }) => {
    const [timeLeft, setTimeLeft] = useState<string>('');
    const [progress, setProgress] = useState<number>(0);
    const [notified, setNotified] = useState(false);

    const calculateTimeLeft = async () => {
        const now = new Date().getTime();
        const start = new Date(booking.start_time).getTime();
        const end = new Date(booking.end_time).getTime();
        const totalDuration = end - start;
        const elapsed = now - start;
        const remaining = end - now;

        if (remaining <= 0) {
            setTimeLeft('00:00:00');
            setProgress(1);
            return;
        }

        // 5 Minutes Remaining Notification (Local)
        if (remaining <= 300000 && remaining > 290000 && !notified) {
            setNotified(true);
            await Notifications.scheduleNotificationAsync({
                content: {
                    title: "Parking Ending Soon! ⏳",
                    body: `Your session at ${booking.Spot?.ParkingZone?.name || 'the parking zone'} ends in 5 minutes.`,
                    data: { bookingId: booking.id },
                },
                trigger: null, // Send immediately
            });
        }

        const hours = Math.floor((remaining / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((remaining / (1000 * 60)) % 60);
        const seconds = Math.floor((remaining / 1000) % 60);

        setTimeLeft(
            `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
        );

        if (now < start) {
            setProgress(0);
        } else {
            setProgress(Math.min(Math.max(elapsed / totalDuration, 0), 1));
        }
    };

    useEffect(() => {
        calculateTimeLeft();
        const timer = setInterval(calculateTimeLeft, 1000);
        return () => clearInterval(timer);
    }, [booking]);

    return (
        <View style={styles.card}>
            <View style={styles.headerRow}>
                <Text style={styles.label}>Active Parking Now</Text>
                <TouchableOpacity onPress={onView} style={styles.viewBadge}>
                    <Text style={styles.viewText}>DETAILS</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.timerRow}>
                <Text style={styles.timerText}>{timeLeft}</Text>
                <Text style={styles.remainingLabel}>Remaining</Text>
            </View>

            <View style={styles.progressBg}>
                <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
            </View>

            <View style={styles.infoRow}>
                <View style={styles.footerItem}>
                    <Text style={styles.footerLabel}>SPOT</Text>
                    <Text style={styles.footerValue}>
                        {booking.Spot?.identifier || `Spot #${booking.spot_id}`}
                    </Text>
                    <Text style={styles.zoneLabel}>{booking.Spot?.ParkingZone?.name || 'Local Parking'}</Text>
                </View>
                <View style={styles.footerItemRight}>
                    <Text style={styles.footerLabel}>ENDS AT</Text>
                    <Text style={styles.footerValue}>
                        {new Date(booking.end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </Text>
                </View>
            </View>

            <View style={styles.actionRow}>
                <TouchableOpacity style={styles.actionButton} onPress={onNavigate}>
                    <FontAwesome name="location-arrow" size={16} color="#ffffff" />
                    <Text style={styles.actionText}>Navigate</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.actionButton, styles.endButton]} onPress={onEnd}>
                    <FontAwesome name="stop-circle" size={16} color="#ffffff" />
                    <Text style={styles.actionText}>End Session</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#4f46e5',
        padding: 24,
        marginHorizontal: 20,
        borderRadius: 28,
        marginBottom: 24,
        shadowColor: '#4f46e5',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 15,
        elevation: 10,
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    viewBadge: {
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    viewText: {
        color: '#ffffff',
        fontSize: 10,
        fontWeight: '800',
    },
    label: {
        color: 'rgba(255,255,255,0.8)',
        fontSize: 14,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    timerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'baseline',
        marginBottom: 20,
    },
    timerText: {
        color: '#ffffff',
        fontSize: 48,
        fontWeight: '900',
        letterSpacing: -1,
    },
    remainingLabel: {
        color: 'rgba(255,255,255,0.6)',
        fontSize: 12,
        fontWeight: '600',
    },
    progressBg: {
        height: 6,
        backgroundColor: 'rgba(255,255,255,0.2)',
        borderRadius: 3,
        overflow: 'hidden',
        marginBottom: 24,
    },
    progressFill: {
        height: '100%',
        backgroundColor: '#ffffff',
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 24,
    },
    footerItem: {
        flex: 1,
    },
    footerItemRight: {
        alignItems: 'flex-end',
    },
    footerLabel: {
        color: 'rgba(255,255,255,0.5)',
        fontSize: 10,
        fontWeight: '800',
        marginBottom: 4,
    },
    footerValue: {
        color: '#ffffff',
        fontSize: 18,
        fontWeight: '800',
    },
    zoneLabel: {
        color: 'rgba(255,255,255,0.7)',
        fontSize: 13,
        fontWeight: '600',
        marginTop: 2,
    },
    actionRow: {
        flexDirection: 'row',
        gap: 12,
    },
    actionButton: {
        flex: 1,
        height: 48,
        backgroundColor: 'rgba(255,255,255,0.2)',
        borderRadius: 14,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    endButton: {
        backgroundColor: '#ef4444',
    },
    actionText: {
        color: '#ffffff',
        fontSize: 14,
        fontWeight: '700',
    },
});

export default ActiveBookingCard;
