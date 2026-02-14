import React, { useState, useEffect, useCallback } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, ActivityIndicator, RefreshControl, Alert, Linking, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { FontAwesome } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import axios from 'axios';
import { API_URL } from '../../constants/Config';
import { useTheme } from '../../context/ThemeContext';
import { StatCard, GradientButton, ThemeToggle } from '../../components/shared';
import ActiveBookingCard from '../../components/ActiveBookingCard';

export default function HomeScreen() {
  const router = useRouter();
  const { user, token } = useAuth();
  const { colors, isDark } = useTheme();
  const [activeBooking, setActiveBooking] = useState<any>(null);
  const [stats, setStats] = useState({ spent: 0, trips: 0, avgTime: 0, points: 0 });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    try {
      // Fetch bookings
      if (!user?.id) return;
      const bookingsRes = await axios.get(`${API_URL}/users/${user.id}/bookings`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const bookings = bookingsRes.data;
      const now = new Date();

      // Find active booking - use status 'active' and ensure it's within time
      const active = bookings.find((b: any) =>
        b.status === 'active' &&
        new Date(b.start_time) <= now &&
        new Date(b.end_time) > now
      );

      setActiveBooking(active);

      // Calculate stats based on completed/past bookings
      const completedBookings = bookings.filter((b: any) =>
        b.status === 'completed' || new Date(b.end_time) <= now
      );
      const totalSpent = completedBookings.reduce((sum: number, b: any) => sum + parseFloat(b.total_price || 0), 0);
      const avgTime = completedBookings.length > 0
        ? completedBookings.reduce((sum: number, b: any) => {
          const start = new Date(b.start_time);
          const end = new Date(b.end_time);
          return sum + (end.getTime() - start.getTime()) / (1000 * 60 * 60); // hours
        }, 0) / completedBookings.length
        : 0;

      setStats({
        spent: totalSpent,
        trips: completedBookings.length,
        avgTime: Math.round(avgTime * 10) / 10,
        points: user.loyalty_points || 0,
      });
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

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
              await axios.put(`${API_URL}/bookings/${activeBooking.id}/end`, {}, {
                headers: { Authorization: `Bearer ${token}` }
              });
              Alert.alert('Success', 'Parking session ended successfully.');
              fetchData(); // Refresh stats and active booking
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

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.greeting, { color: colors.text }]}>
            Hello, {user?.name || 'Driver'} 👋
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Find your perfect parking spot
          </Text>
        </View>
        <ThemeToggle />
      </View>

      {/* Active Booking - Promoted to top for visibility */}
      {activeBooking && (
        <ActiveBookingCard
          booking={activeBooking}
          onEnd={handleEndBooking}
          onNavigate={handleNavigate}
          onView={() => router.push('/(tabs)/bookings')}
        />
      )}

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <StatCard
          icon={<FontAwesome name="rupee" size={20} color={colors.accentCoral} />}
          label="Total Spent"
          value={`₹${stats.spent.toFixed(0)}`}
          accentColor={colors.accentCoral + '20'}
        />
        <StatCard
          icon={<FontAwesome name="car" size={20} color={colors.accentMint} />}
          label="Trips"
          value={stats.trips}
          accentColor={colors.accentMint + '20'}
        />
      </View>

      <View style={styles.statsContainer}>
        <StatCard
          icon={<FontAwesome name="clock-o" size={20} color={colors.accentSky} />}
          label="Avg Time"
          value={`${stats.avgTime}h`}
          accentColor={colors.accentSky + '20'}
        />
        <StatCard
          icon={<FontAwesome name="star" size={20} color={colors.accentLavender} />}
          label="Points"
          value={stats.points}
          accentColor={colors.accentLavender + '20'}
        />
      </View>

      {/* Main CTA */}
      <GradientButton
        title="🎯 Find Parking Now"
        onPress={() => router.push('/(tabs)/explore')}
        style={styles.ctaButton}
      />

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Quick Access</Text>
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={[styles.quickAction, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => router.push('/(tabs)/bookings')}
          >
            <FontAwesome name="history" size={24} color={colors.primary} />
            <Text style={[styles.quickActionText, { color: colors.text }]}>My Bookings</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.quickAction, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => router.push('/wallet' as any)}
          >
            <FontAwesome name="credit-card" size={24} color={colors.accentMint} />
            <Text style={[styles.quickActionText, { color: colors.text }]}>Wallet</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.quickAction, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => router.push('/(tabs)/profile')}
          >
            <FontAwesome name="user" size={24} color={colors.accentCoral} />
            <Text style={[styles.quickActionText, { color: colors.text }]}>Profile</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  greeting: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 15,
    fontWeight: '500',
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  ctaButton: {
    marginHorizontal: 20,
    marginVertical: 20,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
  },
  quickActions: {
    flexDirection: 'row',
    gap: 12,
  },
  quickAction: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  quickActionText: {
    marginTop: 8,
    fontSize: 13,
    fontWeight: '600',
  },
});
