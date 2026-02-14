import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { FontAwesome } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import axios from 'axios';
import { API_URL } from '../constants/Config';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { FilterChip } from '../components/shared';

export default function NotificationsScreen() {
    const router = useRouter();
    const { user, token } = useAuth();
    const { colors } = useTheme();
    const [notifications, setNotifications] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');

    const fetchNotifications = async () => {
        try {
            const response = await axios.get(`${API_URL}/users/${user.id}/notifications`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setNotifications(response.data);
        } catch (error) {
            console.error('Error fetching notifications:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchNotifications();
        }, [])
    );

    const onRefresh = () => {
        setRefreshing(true);
        fetchNotifications();
    };

    const markAsRead = async (id: number) => {
        try {
            await axios.put(
                `${API_URL}/users/${user.id}/notifications/${id}`,
                { is_read: true },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setNotifications(notifications.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
        } catch (error) {
            console.error('Error marking notification as read:', error);
        }
    };

    const markAllAsRead = async () => {
        try {
            await axios.put(
                `${API_URL}/users/${user.id}/notifications/mark-all-read`,
                {},
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setNotifications(notifications.map((n) => ({ ...n, is_read: true })));
        } catch (error) {
            console.error('Error marking all as read:', error);
        }
    };

    const getNotificationIcon = (type: string) => {
        switch (type) {
            case 'booking':
                return 'car';
            case 'payment':
                return 'credit-card';
            case 'promotion':
                return 'gift';
            case 'reminder':
                return 'bell';
            default:
                return 'info-circle';
        }
    };

    const getNotificationColor = (type: string) => {
        switch (type) {
            case 'booking':
                return colors.accentSky;
            case 'payment':
                return colors.accentMint;
            case 'promotion':
                return colors.accentCoral;
            case 'reminder':
                return colors.accentLavender;
            default:
                return colors.primary;
        }
    };

    const filteredNotifications = notifications.filter((n) => {
        if (filter === 'all') return true;
        if (filter === 'unread') return !n.is_read;
        if (filter === 'read') return n.is_read;
        return true;
    });

    const groupedNotifications = filteredNotifications.reduce((groups: any, notification) => {
        const date = new Date(notification.createdAt).toLocaleDateString();
        if (!groups[date]) {
            groups[date] = [];
        }
        groups[date].push(notification);
        return groups;
    }, {});

    if (loading && !refreshing) {
        return (
            <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    const unreadCount = notifications.filter((n) => !n.is_read).length;

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    <TouchableOpacity onPress={() => router.back()}>
                        <FontAwesome name="arrow-left" size={24} color={colors.text} />
                    </TouchableOpacity>
                    <View>
                        <Text style={[styles.headerTitle, { color: colors.text }]}>Notifications</Text>
                        {unreadCount > 0 && (
                            <Text style={[styles.unreadCount, { color: colors.textSecondary }]}>
                                {unreadCount} unread
                            </Text>
                        )}
                    </View>
                </View>
                {unreadCount > 0 && (
                    <TouchableOpacity onPress={markAllAsRead}>
                        <Text style={[styles.markAllRead, { color: colors.primary }]}>Mark all as read</Text>
                    </TouchableOpacity>
                )}
            </View>

            {/* Filters */}
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.filters}
                contentContainerStyle={{ alignItems: 'center' }}
            >
                <FilterChip label="All" selected={filter === 'all'} onPress={() => setFilter('all')} />
                <FilterChip label="Unread" selected={filter === 'unread'} onPress={() => setFilter('unread')} />
                <FilterChip label="Read" selected={filter === 'read'} onPress={() => setFilter('read')} />
            </ScrollView>

            {/* Notifications List */}
            <ScrollView
                style={styles.scrollView}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
            >
                {Object.keys(groupedNotifications).length === 0 ? (
                    <View style={styles.emptyState}>
                        <FontAwesome name="bell-slash-o" size={48} color={colors.textTertiary} />
                        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No notifications</Text>
                    </View>
                ) : (
                    Object.keys(groupedNotifications).map((date) => (
                        <View key={date} style={styles.dateGroup}>
                            <Text style={[styles.dateHeader, { color: colors.textSecondary }]}>{date}</Text>
                            {groupedNotifications[date].map((notification: any) => (
                                <TouchableOpacity
                                    key={notification.id}
                                    style={[
                                        styles.notification,
                                        {
                                            backgroundColor: notification.is_read ? colors.surface : colors.surfaceVariant,
                                            borderColor: colors.border,
                                        },
                                    ]}
                                    onPress={() => {
                                        if (!notification.is_read) {
                                            markAsRead(notification.id);
                                        }
                                    }}
                                >
                                    <View
                                        style={[
                                            styles.notificationIcon,
                                            { backgroundColor: getNotificationColor(notification.type) + '20' },
                                        ]}
                                    >
                                        <FontAwesome
                                            name={getNotificationIcon(notification.type) as any}
                                            size={20}
                                            color={getNotificationColor(notification.type)}
                                        />
                                    </View>

                                    <View style={styles.notificationContent}>
                                        <Text style={[styles.notificationTitle, { color: colors.text }]}>
                                            {notification.message}
                                        </Text>
                                        <Text style={[styles.notificationTime, { color: colors.textSecondary }]}>
                                            {new Date(notification.createdAt).toLocaleTimeString([], {
                                                hour: '2-digit',
                                                minute: '2-digit',
                                            })}
                                        </Text>
                                    </View>

                                    {!notification.is_read && (
                                        <View style={[styles.unreadDot, { backgroundColor: colors.primary }]} />
                                    )}
                                </TouchableOpacity>
                            ))}
                        </View>
                    ))
                )}

                <View style={{ height: 40 }} />
            </ScrollView>
        </View>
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
        paddingBottom: 16,
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: '700',
    },
    unreadCount: {
        fontSize: 13,
        marginTop: 2,
    },
    markAllRead: {
        fontSize: 14,
        fontWeight: '600',
    },
    filters: {
        paddingHorizontal: 20,
        marginBottom: 16,
    },
    scrollView: {
        flex: 1,
    },
    dateGroup: {
        marginBottom: 20,
    },
    dateHeader: {
        fontSize: 14,
        fontWeight: '600',
        paddingHorizontal: 20,
        marginBottom: 12,
    },
    notification: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
        paddingHorizontal: 20,
        borderBottomWidth: 1,
    },
    notificationIcon: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    notificationContent: {
        flex: 1,
    },
    notificationTitle: {
        fontSize: 15,
        fontWeight: '500',
        marginBottom: 4,
    },
    notificationTime: {
        fontSize: 13,
    },
    unreadDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: 60,
    },
    emptyText: {
        marginTop: 12,
        fontSize: 15,
    },
});
