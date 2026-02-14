import React, { useState, useEffect } from 'react';
import { View, Text, Modal, TouchableOpacity, Alert, StyleSheet, Dimensions, TextInput, ScrollView, Platform } from 'react-native';
import axios from 'axios';
import { API_URL } from '../constants/Config';
import { useAuth } from '../context/AuthContext';
import { FontAwesome } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { NotificationService } from '../services/NotificationService';
import { WidgetService } from '../services/WidgetService';

interface BookingModalProps {
    visible: boolean;
    onClose: () => void;
    zone: any | null;
}

const { width, height } = Dimensions.get('window');

export default function BookingModal({ visible, onClose, zone }: BookingModalProps) {
    const [durationMinutes, setDurationMinutes] = useState(60);
    const [loading, setLoading] = useState(false);
    const { token } = useAuth();
    const [spotsAvailable, setSpotsAvailable] = useState<boolean | null>(null);

    const [hourInput, setHourInput] = useState(Math.floor(durationMinutes / 60).toString());
    const [minuteInput, setMinuteInput] = useState((durationMinutes % 60).toString().padStart(2, '0'));

    useEffect(() => {
        const h = parseInt(hourInput) || 0;
        const m = parseInt(minuteInput) || 0;
        setDurationMinutes(h * 60 + m);
    }, [hourInput, minuteInput]);

    // Reset state when modal opens
    useEffect(() => {
        if (visible && zone) {
            checkAvailability();
        }
    }, [visible, zone]);

    const checkAvailability = async () => {
        if (!token || !zone) return;
        try {
            const zoneResponse = await axios.get(`${API_URL}/zones/${zone.id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const zoneDetails = zoneResponse.data;
            const spots = zoneDetails.spots || zoneDetails.Spots || [];
            const hasAvailable = spots.some((s: any) => !s.is_occupied);
            setSpotsAvailable(hasAvailable);
        } catch (error) {
            console.error("Error checking availability:", error);
            setSpotsAvailable(false);
        }
    };

    const handleBooking = async () => {
        if (!token || !zone) return;

        setLoading(true);
        try {
            const zoneResponse = await axios.get(`${API_URL}/zones/${zone.id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const zoneDetails = zoneResponse.data;
            const spots = zoneDetails.spots || zoneDetails.Spots || [];
            const availableSpot = spots.find((s: any) => !s.is_occupied);

            if (!availableSpot) {
                Alert.alert('No Spots Available', 'Sorry, this parking zone is currently full.');
                setLoading(false);
                return;
            }

            const startTime = new Date();
            const endTime = new Date(startTime.getTime() + durationMinutes * 60 * 1000);

            const response = await axios.post(
                `${API_URL}/bookings`,
                {
                    parking_zone_id: zone.id,
                    spot_id: availableSpot.id,
                    start_time: startTime.toISOString(),
                    end_time: endTime.toISOString(),
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            const newBooking = response.data;

            Alert.alert('Success', `Spot ${availableSpot.identifier} assigned to you!`);

            // Trigger Local Notification for immediate feedback
            NotificationService.sendLocalNotification(
                'Booking Confirmed! 🚗',
                `You have reserved spot ${availableSpot.identifier} for ${durationMinutes} minutes.`,
                {
                    screen: 'ActiveBooking',
                    bookingId: newBooking.id
                }
            );

            // Update Android Home Screen Widget
            WidgetService.update({
                zoneName: zone.name,
                spotNumber: availableSpot.identifier,
                vehicleNumber: 'PB-01-XXXX', // Future: Get from user profile
                endTime: endTime.getTime(),
            });

            onClose();
        } catch (error: any) {
            console.error(error);
            Alert.alert('Booking Failed', error.response?.data?.error || 'Could not place booking');
        } finally {
            setLoading(false);
        }
    };

    if (!zone) return null;

    const hourlyRate = parseFloat(zone.hourly_rate || '40.00');
    const totalCost = (hourlyRate * (durationMinutes / 60)).toFixed(2);

    // Clock calculation
    const startTime = new Date();
    const endTime = new Date(startTime.getTime() + durationMinutes * 60 * 1000);
    const formatTime = (date: Date) => {
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const quickOptions = [
        { label: '30m', val: 30 },
        { label: '1h', val: 60 },
        { label: '2h', val: 120 },
        { label: '4h', val: 240 },
    ];

    return (
        <Modal
            animationType="slide"
            transparent={true}
            visible={visible}
            onRequestClose={onClose}
        >
            <View style={styles.overlay}>
                <TouchableOpacity style={styles.backdrop} onPress={onClose} activeOpacity={1} />

                <View style={styles.modalContent}>
                    <View style={styles.dragIndicator} />

                    {/* Header */}
                    <View style={styles.header}>
                        <View>
                            <Text style={styles.modalTitle}>Reservation</Text>
                            <View style={styles.zoneRow}>
                                <FontAwesome name="map-marker" size={12} color="#6366f1" />
                                <Text style={styles.zoneName}>{zone.name}</Text>
                            </View>
                        </View>
                        <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                            <FontAwesome name="close" size={20} color="#94a3b8" />
                        </TouchableOpacity>
                    </View>

                    <ScrollView showsVerticalScrollIndicator={false}>
                        {/* Quick Selection */}
                        <View style={styles.section}>
                            <Text style={styles.sectionLabel}>Quick Duration</Text>
                            <View style={styles.quickGrid}>
                                {quickOptions.map((opt) => (
                                    <TouchableOpacity
                                        key={opt.val}
                                        style={[styles.quickBox, durationMinutes === opt.val && styles.quickBoxActive]}
                                        onPress={() => {
                                            setDurationMinutes(opt.val);
                                            setHourInput(Math.floor(opt.val / 60).toString());
                                            setMinuteInput((opt.val % 60).toString().padStart(2, '0'));
                                        }}
                                    >
                                        <Text style={[styles.quickText, durationMinutes === opt.val && styles.quickTextActive]}>
                                            {opt.label}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>

                        {/* Flexible Duration Picker (Digital Clock Style) */}
                        <View style={styles.clockSection}>
                            <Text style={styles.sectionLabel}>Set Custom Duration</Text>
                            <View style={styles.clockCard}>
                                <View style={styles.timeControl}>
                                    <View style={styles.timeInputGroup}>
                                        <TextInput
                                            style={styles.timeInput}
                                            keyboardType="numeric"
                                            value={hourInput}
                                            onChangeText={setHourInput}
                                            maxLength={2}
                                            selectTextOnFocus
                                        />
                                        <Text style={styles.timeUnit}>HR</Text>
                                    </View>

                                    <Text style={styles.timeColon}>:</Text>

                                    <View style={styles.timeInputGroup}>
                                        <TextInput
                                            style={styles.timeInput}
                                            keyboardType="numeric"
                                            value={minuteInput}
                                            onChangeText={(text) => {
                                                const clean = text.replace(/[^0-9]/g, '');
                                                if (parseInt(clean) > 59) {
                                                    setMinuteInput('59');
                                                } else {
                                                    setMinuteInput(clean);
                                                }
                                            }}
                                            maxLength={2}
                                            selectTextOnFocus
                                        />
                                        <Text style={styles.timeUnit}>MIN</Text>
                                    </View>
                                </View>
                                <View style={styles.clockDivider} />
                                <View style={styles.endTimeRow}>
                                    <FontAwesome name="history" size={14} color="#6366f1" />
                                    <Text style={styles.endTimeLabel}>Park until <Text style={styles.highlightText}>{formatTime(endTime)}</Text></Text>
                                </View>
                            </View>
                        </View>

                        {/* Summary Card */}
                        <LinearGradient
                            colors={['#4f46e5', '#3730a3']}
                            style={styles.summaryCard}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                        >
                            <View style={styles.summaryRow}>
                                <Text style={styles.summaryLabel}>Hourly Rate</Text>
                                <Text style={styles.summaryValue}>₹{hourlyRate.toFixed(2)}</Text>
                            </View>
                            <View style={styles.summaryDivider} />
                            <View style={styles.summaryRow}>
                                <Text style={styles.totalLabel}>Grand Total</Text>
                                <View style={styles.totalGroup}>
                                    <Text style={styles.totalCurrency}>₹</Text>
                                    <Text style={styles.totalVal}>{totalCost}</Text>
                                </View>
                            </View>
                        </LinearGradient>

                        {spotsAvailable === false && (
                            <View style={styles.errorBox}>
                                <FontAwesome name="exclamation-circle" size={16} color="#ef4444" />
                                <Text style={styles.errorText}>This zone is currently saturated.</Text>
                            </View>
                        )}

                        {/* Booking Button */}
                        <TouchableOpacity
                            onPress={handleBooking}
                            disabled={loading || spotsAvailable === false || durationMinutes <= 0}
                            style={styles.actionBtnWrapper}
                        >
                            <LinearGradient
                                colors={loading || spotsAvailable === false || durationMinutes <= 0 ? ['#cbd5e1', '#94a3b8'] : ['#6366f1', '#4338ca']}
                                style={styles.actionBtn}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                            >
                                <Text style={styles.actionText}>
                                    {loading ? 'Processing...' : 'Reserve Parking Spot'}
                                </Text>
                                {!loading && <FontAwesome name="chevron-right" size={14} color="white" style={{ marginLeft: 10 }} />}
                            </LinearGradient>
                        </TouchableOpacity>
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(15, 23, 42, 0.7)',
    },
    backdrop: {
        ...StyleSheet.absoluteFillObject,
    },
    modalContent: {
        backgroundColor: '#ffffff',
        borderTopLeftRadius: 40,
        borderTopRightRadius: 40,
        paddingHorizontal: 28,
        paddingTop: 12,
        height: height * 0.8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -12 },
        shadowOpacity: 0.15,
        shadowRadius: 16,
        elevation: 24,
    },
    dragIndicator: {
        width: 40,
        height: 4,
        backgroundColor: '#f1f5f9',
        borderRadius: 2,
        alignSelf: 'center',
        marginBottom: 20,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 28,
    },
    modalTitle: {
        fontSize: 28,
        fontWeight: '900',
        color: '#1e293b',
        letterSpacing: -0.5,
    },
    zoneRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 4,
    },
    zoneName: {
        fontSize: 14,
        color: '#6366f1',
        fontWeight: '700',
        marginLeft: 6,
    },
    closeBtn: {
        backgroundColor: '#f8fafc',
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    section: {
        marginBottom: 24,
    },
    sectionLabel: {
        fontSize: 13,
        fontWeight: '800',
        color: '#94a3b8',
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 14,
    },
    quickGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    quickBox: {
        width: '23%',
        paddingVertical: 14,
        borderRadius: 16,
        backgroundColor: '#f8fafc',
        borderWidth: 2,
        borderColor: 'transparent',
        alignItems: 'center',
    },
    quickBoxActive: {
        backgroundColor: '#f5f3ff',
        borderColor: '#6366f1',
    },
    quickText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#64748b',
    },
    quickTextActive: {
        color: '#4f46e5',
    },
    clockSection: {
        marginBottom: 28,
    },
    clockCard: {
        backgroundColor: '#ffffff',
        borderRadius: 28,
        padding: 24,
        borderWidth: 1,
        borderColor: '#f1f5f9',
        shadowColor: '#6366f1',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.05,
        shadowRadius: 15,
        alignItems: 'center',
    },
    timeControl: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
    },
    timeInputGroup: {
        alignItems: 'center',
    },
    timeInput: {
        fontSize: 48,
        fontWeight: '900',
        color: '#1e1b4b',
        textAlign: 'center',
        width: 80,
        padding: 0,
    },
    timeUnit: {
        fontSize: 10,
        fontWeight: '800',
        color: '#94a3b8',
        marginTop: -5,
    },
    timeColon: {
        fontSize: 48,
        fontWeight: '300',
        color: '#cbd5e1',
        marginHorizontal: 10,
        marginTop: -10,
    },
    clockDivider: {
        height: 1,
        width: '100%',
        backgroundColor: '#f1f5f9',
        marginBottom: 16,
    },
    endTimeRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    endTimeLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#64748b',
        marginLeft: 8,
    },
    highlightText: {
        color: '#4f46e5',
        fontWeight: '800',
    },
    summaryCard: {
        borderRadius: 28,
        padding: 24,
        marginBottom: 28,
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    summaryLabel: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.7)',
        fontWeight: '600',
    },
    summaryValue: {
        fontSize: 16,
        color: '#ffffff',
        fontWeight: '800',
    },
    summaryDivider: {
        height: 1,
        backgroundColor: 'rgba(255,255,255,0.1)',
        marginVertical: 14,
    },
    totalLabel: {
        fontSize: 18,
        color: '#ffffff',
        fontWeight: '600',
    },
    totalGroup: {
        flexDirection: 'row',
        alignItems: 'flex-start',
    },
    totalCurrency: {
        fontSize: 20,
        color: '#818cf8',
        fontWeight: '900',
        marginTop: 6,
        marginRight: 2,
    },
    totalVal: {
        fontSize: 42,
        color: '#ffffff',
        fontWeight: '900',
        letterSpacing: -1,
    },
    errorBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fef2f2',
        padding: 16,
        borderRadius: 20,
        marginBottom: 24,
    },
    errorText: {
        color: '#ef4444',
        fontSize: 14,
        fontWeight: '600',
        marginLeft: 10,
    },
    actionBtnWrapper: {
        marginBottom: 40,
    },
    actionBtn: {
        borderRadius: 24,
        paddingVertical: 22,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#4f46e5',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 10,
    },
    actionText: {
        color: '#ffffff',
        fontSize: 18,
        fontWeight: '900',
        letterSpacing: 0.2,
    },
});
