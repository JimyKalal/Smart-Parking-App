import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, ScrollView, RefreshControl, ActivityIndicator, StyleSheet, StatusBar, Alert, Linking, Platform } from 'react-native';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { API_URL } from '../../constants/Config';
import { StatCard, GradientButton, ThemeToggle } from '../../components/shared';
import ActiveBookingCard from '../../components/ActiveBookingCard';
import BookingHistoryItem from '../../components/BookingHistoryItem';
import { useFocusEffect } from 'expo-router';
import { useTheme } from '../../context/ThemeContext';
import { FontAwesome } from '@expo/vector-icons';
import { NotificationService } from '../../services/NotificationService';
import { WidgetService } from '../../services/WidgetService';

export default function BookingsScreen() {
    const [bookings, setBookings] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const { token, user } = useAuth();
    const { colors, isDark } = useTheme();

    const fetchBookings = async () => {
        try {
            const response = await axios.get(`${API_URL}/users/${user.id}/bookings`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const bookingsData = response.data;
            setBookings(bookingsData);

            // Sync Android Home Screen Widget
            const active = bookingsData.find((b: any) =>
                b.status === 'active' &&
                new Date(b.start_time) <= new Date() &&
                new Date(b.end_time) > new Date()
            );

            if (active) {
                WidgetService.update({
                    zoneName: active.Spot?.ParkingZone?.name || 'Local Parking',
                    spotNumber: active.Spot?.identifier || `Spot #${active.spot_id}`,
                    vehicleNumber: 'PB-01-XXXX',
                    endTime: new Date(active.end_time).getTime(),
                });
            } else {
                WidgetService.update(null);
            }

        } catch (error) {
            console.error('Error fetching bookings:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            if (token && user) {
                fetchBookings();
            }
        }, [token, user])
    );

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        fetchBookings();
    }, []);

    const handleEndBooking = async () => {
        if (!activeBooking) return;

        Alert.alert(
            'End Parking',
            'Are you sure you want to end your parking session now?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'End Now',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            const response = await axios.put(`${API_URL}/bookings/${activeBooking.id}/end`, {}, {
                                headers: { Authorization: `Bearer ${token}` }
                            });
                            const { refund } = response.data;
                            const message = refund > 0
                                ? `Parking session ended. ₹${parseFloat(refund).toFixed(2)} has been refunded to your wallet.`
                                : 'Parking session ended successfully.';

                            Alert.alert('Success', message);

                            // Trigger Local Notification
                            NotificationService.sendLocalNotification(
                                'Parking Ended 🏁',
                                `Your session at ${activeBooking.Spot?.ParkingZone?.name || 'the zone'} has been completed.`,
                                { bookingId: activeBooking.id }
                            );

                            // Clear Android Home Screen Widget
                            WidgetService.update(null);

                            fetchBookings(); // Refresh list
                        } catch (error) {
                            console.error('Error ending booking:', error);
                            Alert.alert('Error', 'Failed to end booking. Please try again.');
                        }
                    }
                }
            ]
        );
    };

    const handleNavigate = () => {
        if (!activeBooking?.Spot?.ParkingZone) return;
        const { latitude, longitude, name } = activeBooking.Spot.ParkingZone;
        const label = name || 'Parking Spot';

        const url = Platform.select({
            ios: `maps:0,0?q=${label}@${latitude},${longitude}`,
            android: `geo:0,0?q=${latitude},${longitude}(${label})`
        }) || `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;

        Linking.openURL(url).catch(err => {
            console.error('Error opening maps:', err);
            Alert.alert('Error', 'Could not open map application.');
        });
    };

    if (loading && !refreshing) {
        return (
            <View style={[styles.centered, { backgroundColor: colors.background }]}>
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    const now = new Date();

    const activeBooking = bookings.find(b =>
        b.status === 'active' &&
        new Date(b.start_time) <= now &&
        new Date(b.end_time) > now
    );

    const upcomingBookings = bookings
        .filter(b => b.status === 'active' && new Date(b.start_time) > now)
        .sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime());

    const historyBookings = bookings
        .filter(b => b.status === 'completed' || (b.status === 'active' && new Date(b.end_time) <= now))
        .sort((a, b) => new Date(b.end_time).getTime() - new Date(a.end_time).getTime());

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
            <ScrollView
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor={colors.primary}
                    />
                }
            >
                <View style={styles.header}>
                    <Text style={[styles.title, { color: colors.text }]}>My Bookings</Text>
                    <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                        Manage your active and past parking
                    </Text>
                </View>

                {/* Active Booking Section */}
                {activeBooking && (
                    <View style={styles.section}>
                        <View style={styles.sectionHeader}>
                            <FontAwesome name="circle" size={8} color={colors.accentMint} />
                            <Text style={[styles.sectionLabel, { color: colors.accentMint }]}>Active Now</Text>
                        </View>
                        <ActiveBookingCard
                            booking={activeBooking}
                            onEnd={handleEndBooking}
                            onNavigate={handleNavigate}
                            onView={() => { }} // Already on bookings screen
                        />
                    </View>
                )}

                {/* Upcoming Section */}
                {upcomingBookings.length > 0 && (
                    <View style={styles.section}>
                        <Text style={[styles.sectionLabel, { color: colors.textSecondary, marginLeft: 20 }]}>Upcoming</Text>
                        {upcomingBookings.map(booking => (
                            <BookingHistoryItem key={booking.id} booking={booking} />
                        ))}
                    </View>
                )}

                {/* History Section */}
                <View style={[styles.section, { marginBottom: 40 }]}>
                    <Text style={[styles.sectionLabel, { color: colors.textSecondary, marginLeft: 20 }]}>History</Text>
                    {historyBookings.length === 0 && !activeBooking && upcomingBookings.length === 0 ? (
                        <View style={styles.emptyContainer}>
                            <FontAwesome name="calendar-o" size={48} color={colors.border} />
                            <Text style={[styles.emptyText, { color: colors.textTertiary }]}>No bookings found</Text>
                        </View>
                    ) : (
                        historyBookings.map(booking => (
                            <BookingHistoryItem key={booking.id} booking={booking} />
                        ))
                    )}
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        paddingHorizontal: 20,
        paddingTop: 60,
        paddingBottom: 24,
    },
    title: {
        fontSize: 32,
        fontWeight: '900',
        letterSpacing: -1,
    },
    subtitle: {
        fontSize: 16,
        fontWeight: '500',
        marginTop: 4,
    },
    section: {
        marginTop: 10,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 12,
        gap: 8,
    },
    sectionLabel: {
        fontSize: 13,
        fontWeight: '800',
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 12,
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
        gap: 16,
    },
    emptyText: {
        fontSize: 16,
        fontWeight: '600',
    },
});
