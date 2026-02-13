import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, TextInput, Alert, ActivityIndicator, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { FontAwesome } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import axios from 'axios';
import { API_URL } from '../constants/Config';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { GradientCard, GradientButton, FilterChip } from '../components/shared';
import { NotificationService } from '../services/NotificationService';

export default function WalletScreen() {
    const router = useRouter();
    const { user, token } = useAuth();
    const { colors, isDark } = useTheme();
    const [balance, setBalance] = useState(0);
    const [loyaltyPoints, setLoyaltyPoints] = useState(0);
    const [transactions, setTransactions] = useState<any[]>([]);
    const [paymentMethods, setPaymentMethods] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [rechargeAmount, setRechargeAmount] = useState('');
    const [showRechargeModal, setShowRechargeModal] = useState(false);
    const [filterType, setFilterType] = useState<'all' | 'recharge' | 'payment' | 'refund'>('all');

    const fetchWalletData = async () => {
        try {
            const [walletRes, transactionsRes, methodsRes] = await Promise.all([
                axios.get(`${API_URL}/users/${user.id}/wallet`, {
                    headers: { Authorization: `Bearer ${token}` },
                }),
                axios.get(`${API_URL}/users/${user.id}/transactions?limit=50`, {
                    headers: { Authorization: `Bearer ${token}` },
                }),
                axios.get(`${API_URL}/users/${user.id}/payment-methods`, {
                    headers: { Authorization: `Bearer ${token}` },
                }),
            ]);

            setBalance(walletRes.data.balance);
            setLoyaltyPoints(walletRes.data.loyaltyPoints);
            setTransactions(transactionsRes.data.transactions);
            setPaymentMethods(methodsRes.data.paymentMethods);
        } catch (error) {
            console.error('Error fetching wallet data:', error);
            Alert.alert('Error', 'Failed to load wallet data');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchWalletData();
        }, [])
    );

    const onRefresh = () => {
        setRefreshing(true);
        fetchWalletData();
    };

    const handleRecharge = async () => {
        const amount = parseFloat(rechargeAmount);
        if (!amount || amount <= 0) {
            Alert.alert('Error', 'Please enter a valid amount');
            return;
        }

        try {
            setLoading(true);
            await axios.post(
                `${API_URL}/users/${user.id}/wallet/recharge`,
                {
                    amount,
                    paymentMethod: 'upi', // In production, let user choose
                },
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );

            Alert.alert('Success', `₹${amount} added to your wallet!`);

            // Trigger Local Notification for immediate feedback
            NotificationService.sendLocalNotification(
                'Recharge Successful 💰',
                `₹${amount} has been added to your wallet.`,
                { amount }
            );

            setRechargeAmount('');
            setShowRechargeModal(false);
            fetchWalletData();
        } catch (error: any) {
            Alert.alert('Error', error.response?.data?.message || 'Recharge failed');
        } finally {
            setLoading(false);
        }
    };

    const getTransactionIcon = (type: string) => {
        switch (type) {
            case 'wallet_recharge':
                return 'arrow-down';
            case 'booking_payment':
                return 'arrow-up';
            case 'refund':
                return 'undo';
            default:
                return 'exchange';
        }
    };

    const getTransactionColor = (type: string) => {
        switch (type) {
            case 'wallet_recharge':
                return colors.success;
            case 'booking_payment':
                return colors.error;
            case 'refund':
                return colors.info;
            default:
                return colors.textSecondary;
        }
    };

    const filteredTransactions = transactions.filter((t) => {
        if (filterType === 'all') return true;
        if (filterType === 'recharge') return t.type === 'wallet_recharge';
        if (filterType === 'payment') return t.type === 'booking_payment';
        if (filterType === 'refund') return t.type === 'refund';
        return true;
    });

    if (loading && !refreshing) {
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
                <TouchableOpacity onPress={() => router.back()}>
                    <FontAwesome name="arrow-left" size={24} color={colors.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: colors.text }]}>Wallet</Text>
                <View style={{ width: 24 }} />
            </View>

            {/* Balance Card */}
            <GradientCard
                colors={isDark ? [colors.primaryDark + 'DD', colors.primary + 'DD'] : [colors.primary, colors.primaryLight]}
                style={styles.balanceCard}
            >
                <Text style={styles.balanceLabel}>Total Balance</Text>
                <Text style={styles.balanceAmount}>₹{balance.toFixed(2)}</Text>

                <View style={styles.pointsContainer}>
                    <FontAwesome name="star" size={16} color="#FFFFFF" />
                    <Text style={styles.pointsText}>{loyaltyPoints} Loyalty Points</Text>
                </View>

                <GradientButton
                    title="💰 Add Money"
                    onPress={() => setShowRechargeModal(!showRechargeModal)}
                    variant="secondary"
                    style={styles.addMoneyButton}
                />
            </GradientCard>

            {/* Recharge Section */}
            {showRechargeModal && (
                <View style={[styles.rechargeSection, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>Recharge Amount</Text>

                    <View style={styles.quickAmounts}>
                        {[100, 200, 500, 1000].map((amt) => (
                            <TouchableOpacity
                                key={amt}
                                style={[
                                    styles.quickAmount,
                                    {
                                        backgroundColor: rechargeAmount === amt.toString() ? colors.primary : colors.surfaceVariant,
                                        borderColor: colors.border,
                                    },
                                ]}
                                onPress={() => setRechargeAmount(amt.toString())}
                            >
                                <Text
                                    style={{
                                        color: rechargeAmount === amt.toString() ? '#FFFFFF' : colors.text,
                                        fontWeight: '600',
                                    }}
                                >
                                    ₹{amt}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    <TextInput
                        value={rechargeAmount}
                        onChangeText={setRechargeAmount}
                        placeholder="Enter custom amount"
                        placeholderTextColor={colors.textTertiary}
                        keyboardType="numeric"
                        style={[
                            styles.input,
                            {
                                backgroundColor: colors.surfaceVariant,
                                color: colors.text,
                                borderColor: colors.border,
                            },
                        ]}
                    />

                    <GradientButton title="Recharge Now" onPress={handleRecharge} loading={loading} />
                </View>
            )}

            {/* Payment Methods */}
            {paymentMethods.length > 0 && (
                <View style={styles.section}>
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>Payment Methods</Text>
                    {paymentMethods.map((method) => (
                        <View
                            key={method.id}
                            style={[styles.paymentMethod, { backgroundColor: colors.surface, borderColor: colors.border }]}
                        >
                            <View style={styles.paymentMethodLeft}>
                                <FontAwesome name={method.type === 'card' ? 'credit-card' : 'mobile'} size={20} color={colors.primary} />
                                <View>
                                    <Text style={[styles.paymentMethodTitle, { color: colors.text }]}>
                                        {method.type === 'card' ? `${method.card_brand} ****${method.card_last_four}` : method.upi_id}
                                    </Text>
                                    {method.is_default && (
                                        <Text style={[styles.defaultBadge, { color: colors.success }]}>Default</Text>
                                    )}
                                </View>
                            </View>
                        </View>
                    ))}
                </View>
            )}

            {/* Transactions */}
            <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Transaction History</Text>

                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filters}>
                    <FilterChip label="All" selected={filterType === 'all'} onPress={() => setFilterType('all')} />
                    <FilterChip label="Recharge" selected={filterType === 'recharge'} onPress={() => setFilterType('recharge')} />
                    <FilterChip label="Payments" selected={filterType === 'payment'} onPress={() => setFilterType('payment')} />
                    <FilterChip label="Refunds" selected={filterType === 'refund'} onPress={() => setFilterType('refund')} />
                </ScrollView>

                {filteredTransactions.length === 0 ? (
                    <View style={styles.emptyState}>
                        <FontAwesome name="inbox" size={48} color={colors.textTertiary} />
                        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No transactions yet</Text>
                    </View>
                ) : (
                    filteredTransactions.map((transaction) => (
                        <View
                            key={transaction.id}
                            style={[styles.transaction, { backgroundColor: colors.surface, borderColor: colors.border }]}
                        >
                            <View
                                style={[
                                    styles.transactionIcon,
                                    { backgroundColor: getTransactionColor(transaction.type) + '20' },
                                ]}
                            >
                                <FontAwesome
                                    name={getTransactionIcon(transaction.type) as any}
                                    size={16}
                                    color={getTransactionColor(transaction.type)}
                                />
                            </View>

                            <View style={styles.transactionDetails}>
                                <Text style={[styles.transactionTitle, { color: colors.text }]}>{transaction.description}</Text>
                                <Text style={[styles.transactionDate, { color: colors.textSecondary }]}>
                                    {new Date(transaction.created_at).toLocaleDateString()}
                                </Text>
                            </View>

                            <Text
                                style={[
                                    styles.transactionAmount,
                                    {
                                        color:
                                            transaction.type === 'wallet_recharge' || transaction.type === 'refund'
                                                ? colors.success
                                                : colors.error,
                                    },
                                ]}
                            >
                                {transaction.type === 'booking_payment' ? '-' : '+'}₹{transaction.amount}
                            </Text>
                        </View>
                    ))
                )}
            </View>

            <View style={{ height: 40 }} />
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
    headerTitle: {
        fontSize: 20,
        fontWeight: '700',
    },
    balanceCard: {
        marginHorizontal: 20,
        marginBottom: 20,
    },
    balanceLabel: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.8)',
        marginBottom: 8,
    },
    balanceAmount: {
        fontSize: 42,
        fontWeight: '700',
        color: '#FFFFFF',
        marginBottom: 12,
    },
    pointsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 16,
    },
    pointsText: {
        color: 'rgba(255, 255, 255, 0.9)',
        fontSize: 14,
        fontWeight: '600',
    },
    addMoneyButton: {
        marginTop: 8,
    },
    rechargeSection: {
        marginHorizontal: 20,
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 12,
    },
    quickAmounts: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 16,
    },
    quickAmount: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 12,
        alignItems: 'center',
        borderWidth: 1,
    },
    input: {
        borderWidth: 1,
        borderRadius: 12,
        padding: 14,
        fontSize: 16,
        marginBottom: 16,
    },
    section: {
        paddingHorizontal: 20,
        marginBottom: 24,
    },
    filters: {
        marginBottom: 16,
    },
    paymentMethod: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
        borderRadius: 12,
        borderWidth: 1,
        marginBottom: 12,
    },
    paymentMethodLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    paymentMethodTitle: {
        fontSize: 15,
        fontWeight: '600',
    },
    defaultBadge: {
        fontSize: 12,
        fontWeight: '600',
        marginTop: 2,
    },
    transaction: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 14,
        borderRadius: 12,
        borderWidth: 1,
        marginBottom: 12,
    },
    transactionIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    transactionDetails: {
        flex: 1,
    },
    transactionTitle: {
        fontSize: 15,
        fontWeight: '600',
        marginBottom: 2,
    },
    transactionDate: {
        fontSize: 13,
    },
    transactionAmount: {
        fontSize: 16,
        fontWeight: '700',
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: 40,
    },
    emptyText: {
        marginTop: 12,
        fontSize: 15,
    },
});
