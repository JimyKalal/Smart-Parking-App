import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, ActivityIndicator, Alert, Dimensions } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { API_URL } from '../../constants/Config';
import { useTheme } from '../../context/ThemeContext';
import { StatCard } from '../../components/shared';

const { width: screenWidth } = Dimensions.get('window');

export default function AdminDashboard() {
    const { token } = useAuth();
    const { colors, isDark } = useTheme();
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [data, setData] = useState<any>(null);

    const fetchStats = async () => {
        try {
            const [zonesResponse, revenueResponse] = await Promise.all([
                axios.get(`${API_URL}/admin/zones`, { headers: { Authorization: `Bearer ${token}` } }),
                axios.get(`${API_URL}/admin/revenue`, { params: { period: 'daily' }, headers: { Authorization: `Bearer ${token}` } })
            ]);

            setData({
                ...zonesResponse.data,
                dailyRevenue: revenueResponse.data?.totalRevenue || 0
            });

            // Update Widget
            const activeBookings = zonesResponse.data?.summary?.activeBookings || 0;
            const revenue = revenueResponse.data?.totalRevenue || 0;

            // Format revenue for display
            const formattedRevenue = `₹${revenue.toLocaleString()}`;

            // Lazy import to avoid cycle if any (cleaner)
            const { WidgetService } = require('../../services/WidgetService');
            WidgetService.update({
                isAdmin: true,
                activeBookings: activeBookings,
                revenue: formattedRevenue,
            });

        } catch (error) {
            console.error('Error fetching admin dashboard:', error);
            // Don't show alert for background refetch
            if (loading) Alert.alert('Error', 'Failed to fetch dashboard data');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchStats();
        const interval = setInterval(fetchStats, 10000); // Poll every 10 seconds
        return () => clearInterval(interval);
    }, []);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        fetchStats();
    }, []);

    if (loading && !refreshing) {
        return (
            <View style={[styles.centered, { backgroundColor: colors.background }]}>
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={[styles.header, { backgroundColor: isDark ? colors.surface : colors.primary }]}>
                <Text style={[styles.headerTitle, { color: '#FFFFFF' }]}>Live Overview</Text>
            </View>

            <ScrollView
                style={styles.content}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={isDark ? colors.text : colors.primary} />}
            >
                {/* Summary Stats */}
                <View style={styles.statsGrid}>
                    <StatCard
                        icon={<FontAwesome name="rupee" size={20} color={colors.accentMint} />}
                        label="Today's Revenue"
                        value={data?.dailyRevenue ? `₹${data.dailyRevenue.toLocaleString()}` : '₹0'}
                        accentColor={colors.accentMint + '20'}
                        valueStyle={{ fontSize: 20 }}
                    />
                    <StatCard
                        icon={<FontAwesome name="pie-chart" size={20} color={colors.accentLavender} />}
                        label="Utilization"
                        value={`${data?.summary?.utilization || 0}%`}
                        accentColor={colors.accentLavender + '20'}
                    />
                </View>
                <View style={styles.statsGrid}>
                    <StatCard
                        icon={<FontAwesome name="clock-o" size={20} color={colors.accentCoral} />}
                        label="Peak Hour"
                        value={data?.summary?.peakHour || '--'}
                        accentColor={colors.accentCoral + '20'}
                        valueStyle={{ fontSize: 18 }}
                    />
                </View>
                <View style={styles.statsGrid}>
                    <StatCard
                        icon={<FontAwesome name="check-circle" size={20} color={colors.accentMint} />}
                        label="Available"
                        value={data?.summary?.totalAvailable || 0}
                        accentColor={colors.accentMint + '20'}
                    />
                    <StatCard
                        icon={<FontAwesome name="car" size={20} color={colors.accentSky} />}
                        label="Active Bookings"
                        value={data?.summary?.activeBookings || 0}
                        accentColor={colors.accentSky + '20'}
                    />
                </View>

                {/* Zones List */}
                <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>ZONE STATUS</Text>

                {data?.zones?.map((zone: any) => (
                    <View key={zone.id} style={[styles.zoneCard, { backgroundColor: colors.surface, borderColor: colors.border, shadowColor: colors.shadow }]}>
                        <View style={styles.zoneHeader}>
                            <View>
                                <Text style={[styles.zoneName, { color: colors.text }]}>{zone.name}</Text>
                                <Text style={[styles.zoneAddress, { color: colors.textSecondary }]}>{zone.address}</Text>
                            </View>
                            <View style={[styles.zoneStats, { backgroundColor: colors.surfaceVariant }]}>
                                <Text style={[styles.statText, { color: colors.text }]}>{zone.stats.available}/{zone.stats.total} Free</Text>
                            </View>
                        </View>

                        {/* Visual Grid */}
                        <View style={styles.gridContainer}>
                            {zone.spots.map((spot: any) => (
                                <View key={spot.id} style={styles.spotWrapper}>
                                    <View
                                        style={[
                                            styles.spotBox,
                                            {
                                                backgroundColor: spot.is_occupied ? colors.surfaceVariant : colors.primary,
                                                shadowColor: colors.shadowDark,
                                                borderColor: spot.is_occupied ? colors.border : colors.primaryLight,
                                                borderWidth: 1.5,
                                            }
                                        ]}
                                    >
                                        <Text style={styles.spotIdentifier}>{spot.identifier}</Text>
                                    </View>
                                    {spot.is_occupied && spot.booking && (
                                        <View style={[styles.bookingDetails, { backgroundColor: isDark ? colors.surfaceVariant : colors.surfaceCard, borderColor: colors.border }]}>
                                            <Text style={[styles.detailText, { color: colors.text }]} numberOfLines={1}>{spot.booking.user_name}</Text>
                                            <Text style={[styles.detailText, { color: colors.textSecondary }]} numberOfLines={1}>{spot.booking.vehicle_number}</Text>
                                        </View>
                                    )}
                                </View>
                            ))}
                        </View>
                    </View>
                ))}

                <View style={{ height: 40 }} />
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    header: {
        paddingHorizontal: 20,
        paddingTop: 60,
        paddingBottom: 25,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
        elevation: 8,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 10,
    },
    headerTitle: { fontSize: 24, fontWeight: '900', letterSpacing: -0.5 },
    content: { flex: 1, paddingHorizontal: 20, paddingTop: 20 },
    statsGrid: { flexDirection: 'row', gap: 12, marginBottom: 25 },
    sectionTitle: { fontSize: 13, fontWeight: '800', letterSpacing: 1.5, marginBottom: 15, marginTop: 10, textTransform: 'uppercase' },
    zoneCard: {
        borderRadius: 24,
        padding: 16,
        borderWidth: 1,
        marginBottom: 20,
        elevation: 4,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
    },
    zoneHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
    zoneName: { fontWeight: '800', fontSize: 18, flex: 1, marginRight: 8, letterSpacing: -0.5 },
    zoneAddress: { fontSize: 12, fontWeight: '500' },
    zoneStats: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 },
    statText: { fontSize: 12, fontWeight: '700' },
    gridContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    spotWrapper: { alignItems: 'center', width: (screenWidth - 72) / 4 - 8, marginBottom: 12 },
    spotBox: {
        width: '100%',
        aspectRatio: 1,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 10,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.35,
        shadowRadius: 12,
    },
    spotIdentifier: { color: '#FFF', fontWeight: '900', fontSize: 15, textShadowColor: 'rgba(0,0,0,0.3)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 2 },
    bookingDetails: { marginTop: 8, padding: 8, borderRadius: 12, width: '100%', borderWidth: 1, elevation: 2 },
    detailText: { fontSize: 10, textAlign: 'center', fontWeight: '700', letterSpacing: -0.2 }
});
