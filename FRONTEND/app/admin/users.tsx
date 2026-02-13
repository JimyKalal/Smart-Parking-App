import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, ActivityIndicator, Dimensions } from 'react-native';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { API_URL } from '../../constants/Config';
import { useTheme } from '../../context/ThemeContext';
import { StatCard } from '../../components/shared';
import { FontAwesome } from '@expo/vector-icons';
import { LineChart } from 'react-native-chart-kit';

const screenWidth = Dimensions.get('window').width;

export default function UsersScreen() {
    const { token } = useAuth();
    const { colors, isDark } = useTheme();
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [data, setData] = useState<any>(null);

    const fetchStats = async () => {
        try {
            const response = await axios.get(`${API_URL}/admin/users`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setData(response.data);
        } catch (error) {
            console.error('Error fetching user stats:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchStats();
    }, []);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        fetchStats();
    }, []);

    const renderUserItem = ({ item }: { item: any }) => (
        <View style={[
            styles.userRow,
            {
                backgroundColor: isDark ? colors.surface : colors.surface,
                borderColor: colors.border,
                shadowColor: colors.shadow
            }
        ]}>
            <View style={styles.userInfo}>
                <View style={[styles.avatar, { backgroundColor: isDark ? colors.surfaceVariant : colors.primaryLight + '20' }]}>
                    <Text style={{ color: colors.primary, fontWeight: '900', fontSize: 16 }}>
                        {(item.name || 'U').charAt(0).toUpperCase()}
                    </Text>
                </View>
                <View>
                    <Text style={[styles.userName, { color: colors.text }]}>{item.name}</Text>
                    <Text style={[styles.userPhone, { color: colors.textSecondary }]}>{item.phone_number}</Text>
                </View>
            </View>
            <View style={styles.userStats}>
                <Text style={[styles.spendText, { color: colors.accentMint }]}>₹{item.totalSpent?.toLocaleString() || 0}</Text>
                <Text style={[styles.bookingText, { color: colors.textSecondary }]}>{item.totalBookings || 0} bookings</Text>
            </View>
        </View>
    );

    if (loading && !refreshing) {
        return (
            <View style={[styles.centered, { backgroundColor: colors.background }]}>
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={[
                styles.header,
                {
                    backgroundColor: isDark ? colors.surface : colors.primary,
                    shadowColor: isDark ? colors.shadowDark : colors.shadow
                }
            ]}>
                <Text style={[styles.headerTitle, { color: '#FFFFFF' }]}>User Analytics</Text>
            </View>

            <View style={styles.summaryContainer}>
                <View style={styles.statsRow}>
                    <StatCard
                        icon={<FontAwesome name="users" size={16} color={colors.accentSky} />}
                        label="Total"
                        value={data?.summary?.totalUsers || 0}
                        accentColor={colors.accentSky + '20'}
                    />
                    <StatCard
                        icon={<FontAwesome name="user-plus" size={16} color={colors.accentMint} />}
                        label="New"
                        value={data?.summary?.newUsersThisMonth || 0}
                        accentColor={colors.accentMint + '20'}
                    />
                    <StatCard
                        icon={<FontAwesome name="bolt" size={16} color={colors.accentCoral} />}
                        label="Active"
                        value={data?.summary?.activeUsers || 0}
                        accentColor={colors.accentCoral + '20'}
                    />
                </View>
            </View>

            <FlatList
                data={data?.users}
                renderItem={renderUserItem}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.listContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={isDark ? colors.text : colors.primary} />}
                ListHeaderComponent={
                    <View>
                        <Text style={[styles.sectionTitle, { color: colors.textSecondary, marginTop: 5 }]}>USER GROWTH (7 DAYS)</Text>
                        {data?.growth && data.growth.length > 0 ? (
                            <LineChart
                                data={{
                                    labels: data.growth.map((d: any) => d.date.split('-').slice(-1)[0]),
                                    datasets: [{ data: data.growth.map((d: any) => parseInt(d.count) || 0) }]
                                }}
                                width={screenWidth - 40}
                                height={200}
                                chartConfig={{
                                    backgroundColor: colors.surface,
                                    backgroundGradientFrom: colors.surface,
                                    backgroundGradientTo: colors.surface,
                                    decimalPlaces: 0,
                                    color: (opacity = 1) => colors.accentSky,
                                    labelColor: (opacity = 1) => colors.textSecondary,
                                    propsForDots: { r: "5", strokeWidth: "2", stroke: colors.accentSky }
                                }}
                                bezier
                                style={{
                                    marginVertical: 15,
                                    borderRadius: 24,
                                    elevation: 6,
                                    shadowColor: colors.shadow,
                                    shadowOffset: { width: 0, height: 4 },
                                    shadowOpacity: 0.2,
                                    shadowRadius: 10,
                                }}
                            />
                        ) : (
                            <Text style={{ color: colors.textTertiary, textAlign: 'center', marginVertical: 30, fontWeight: '600' }}>No growth data available</Text>
                        )}
                        <Text style={[styles.sectionTitle, { color: colors.textSecondary, marginTop: 20 }]}>TOP SPENDERS</Text>
                    </View>
                }
            />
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
    summaryContainer: { paddingHorizontal: 20, marginTop: 25, marginBottom: 15 },
    statsRow: { flexDirection: 'row', gap: 10 },
    listContent: { paddingHorizontal: 20, paddingBottom: 40 },
    sectionTitle: { fontSize: 13, fontWeight: '800', letterSpacing: 1.5, marginBottom: 15, textTransform: 'uppercase' },
    userRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 18,
        borderRadius: 20,
        borderWidth: 1,
        marginBottom: 12,
        elevation: 3,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
    },
    userInfo: { flexDirection: 'row', alignItems: 'center', gap: 15 },
    avatar: { width: 44, height: 44, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
    userName: { fontWeight: '800', fontSize: 16, letterSpacing: -0.3 },
    userPhone: { fontSize: 12, fontWeight: '500', marginTop: 2 },
    userStats: { alignItems: 'flex-end' },
    spendText: { fontWeight: '900', fontSize: 18, letterSpacing: -0.5 },
    bookingText: { fontSize: 11, fontWeight: '600', marginTop: 2 }
});
