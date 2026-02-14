import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, ActivityIndicator, Dimensions, TouchableOpacity } from 'react-native';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { API_URL } from '../../constants/Config';
import { useTheme } from '../../context/ThemeContext';
import { LineChart, BarChart } from 'react-native-chart-kit';

const screenWidth = Dimensions.get('window').width;

const PERIODS = [
    { label: 'Today', value: 'daily' },
    { label: 'Week', value: 'week' },
    { label: 'Month', value: 'month' },
    { label: 'Year', value: 'yearly' }
];

export default function RevenueScreen() {
    const { token } = useAuth();
    const { colors, theme, isDark } = useTheme();
    const [loading, setLoading] = useState(true);
    const [period, setPeriod] = useState('week');
    const [data, setData] = useState<any>(null);

    const fetchStats = async () => {
        setLoading(true);
        try {
            const response = await axios.get(`${API_URL}/admin/revenue`, {
                params: { period },
                headers: { Authorization: `Bearer ${token}` }
            });
            setData(response.data);
        } catch (error) {
            console.error('Error fetching revenue stats:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStats();
    }, [period]);

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={[
                styles.header,
                {
                    backgroundColor: isDark ? colors.surface : colors.primary,
                    shadowColor: isDark ? colors.shadowDark : colors.shadow
                }
            ]}>
                <Text style={[styles.headerTitle, { color: '#FFFFFF' }]}>Revenue Analytics</Text>
            </View>

            {/* Filter */}
            <View style={styles.filterContainer}>
                {PERIODS.map((p) => (
                    <TouchableOpacity
                        key={p.value}
                        onPress={() => setPeriod(p.value)}
                        style={[
                            styles.filterButton,
                            {
                                backgroundColor: period === p.value ? colors.primary : (isDark ? colors.surfaceVariant : colors.surface),
                                borderColor: period === p.value ? colors.primary : colors.border
                            }
                        ]}
                    >
                        <Text style={{
                            color: period === p.value ? '#FFF' : colors.text,
                            fontWeight: period === p.value ? '800' : '500'
                        }}>{p.label}</Text>
                    </TouchableOpacity>
                ))}
            </View>

            <ScrollView style={styles.content}>
                {loading ? (
                    <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 20 }} />
                ) : (
                    <>
                        <View style={[
                            styles.summaryCard,
                            {
                                backgroundColor: isDark ? colors.glass : colors.surface,
                                borderColor: colors.border,
                                shadowColor: isDark ? colors.shadowDark : colors.shadow
                            }
                        ]}>
                            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Total Revenue ({period})</Text>
                            <Text style={[styles.summaryValue, { color: colors.primary }]}>₹{data?.totalRevenue?.toLocaleString() || 0}</Text>
                            <Text style={[styles.summarySub, { color: colors.textSecondary }]}>{data?.totalBookings || 0} Total Bookings</Text>
                        </View>

                        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>REVENUE TREND</Text>

                        {data?.chartData && data.chartData.length > 0 ? (
                            <LineChart
                                data={{
                                    labels: data.chartData.map((d: any) => d.label.split('-').slice(-1)[0]),
                                    datasets: [{ data: data.chartData.map((d: any) => parseFloat(d.value) || 0) }]
                                }}
                                width={screenWidth - 40}
                                height={220}
                                yAxisLabel="₹"
                                yAxisSuffix=""
                                chartConfig={{
                                    backgroundColor: colors.surface,
                                    backgroundGradientFrom: colors.surface,
                                    backgroundGradientTo: colors.surface,
                                    decimalPlaces: 0,
                                    color: (opacity = 1) => colors.primary,
                                    labelColor: (opacity = 1) => colors.textSecondary,
                                    propsForDots: { r: "5", strokeWidth: "3", stroke: colors.primaryLight }
                                }}
                                bezier
                                style={{
                                    marginVertical: 12,
                                    borderRadius: 24,
                                    elevation: 6,
                                    shadowColor: colors.shadow,
                                    shadowOffset: { width: 0, height: 4 },
                                    shadowOpacity: 0.2,
                                    shadowRadius: 10,
                                }}
                            />
                        ) : (
                            <Text style={{ color: colors.textTertiary, textAlign: 'center', marginVertical: 40, fontWeight: '600' }}>No trend data for this period</Text>
                        )}

                        <Text style={[styles.sectionTitle, { color: colors.textSecondary, marginTop: 40 }]}>REVENUE BY ZONE</Text>

                        {data?.revenuePerZone && data.revenuePerZone.length > 0 ? (
                            <BarChart
                                data={{
                                    labels: data.revenuePerZone.map((r: any) => (r.zone || 'Unknown').split(' ')[0]),
                                    datasets: [{ data: data.revenuePerZone.map((r: any) => parseFloat(r.revenue) || 0) }]
                                }}
                                width={screenWidth - 40}
                                height={220}
                                yAxisLabel="₹"
                                yAxisSuffix=""
                                chartConfig={{
                                    backgroundColor: colors.surface,
                                    backgroundGradientFrom: colors.surface,
                                    backgroundGradientTo: colors.surface,
                                    decimalPlaces: 0,
                                    color: (opacity = 1) => colors.accentSky,
                                    labelColor: (opacity = 1) => colors.textSecondary,
                                }}
                                style={{
                                    marginVertical: 12,
                                    borderRadius: 24,
                                    marginBottom: 60,
                                    elevation: 6,
                                    shadowColor: colors.shadow,
                                    shadowOffset: { width: 0, height: 4 },
                                    shadowOpacity: 0.2,
                                    shadowRadius: 10,
                                }}
                                showValuesOnTopOfBars={true}
                                fromZero={true}
                            />
                        ) : (
                            <Text style={{ color: colors.textTertiary, textAlign: 'center', marginVertical: 30, fontWeight: '600' }}>No zone data available</Text>
                        )}
                    </>
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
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
    filterContainer: { flexDirection: 'row', paddingHorizontal: 20, gap: 10, marginTop: 20, marginBottom: 15 },
    filterButton: { paddingVertical: 10, paddingHorizontal: 20, borderRadius: 15, borderWidth: 1 },
    content: { flex: 1, paddingHorizontal: 20 },
    summaryCard: {
        padding: 30,
        borderRadius: 24,
        borderWidth: 1.5,
        alignItems: 'center',
        marginBottom: 30,
        marginTop: 10,
        elevation: 12,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 15,
    },
    summaryLabel: { fontSize: 13, fontWeight: '700', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 1 },
    summaryValue: { fontSize: 42, fontWeight: '900', letterSpacing: -1 },
    summarySub: { fontSize: 14, marginTop: 8, fontWeight: '600' },
    sectionTitle: { fontSize: 13, fontWeight: '800', letterSpacing: 1.5, marginBottom: 10, marginTop: 10, textTransform: 'uppercase' },
});
