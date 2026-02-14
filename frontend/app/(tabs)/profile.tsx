import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, Alert, StyleSheet, Image } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'expo-router';
import { FontAwesome } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import axios from 'axios';
import { API_URL, BASE_URL } from '../../constants/Config';
import { useTheme } from '../../context/ThemeContext';
import { StatCard, GradientButton, ThemeToggle } from '../../components/shared';

export default function ProfileScreen() {
    const { user, signOut, token, signIn } = useAuth();
    const router = useRouter();
    const { colors, theme, toggleTheme, isDark } = useTheme();
    const [editMode, setEditMode] = useState<'none' | 'name'>('none');
    const [newName, setNewName] = useState(user?.name || '');
    const [loading, setLoading] = useState(false);

    const uploadImage = async (uri: string) => {
        setLoading(true);
        try {
            const formData = new FormData();

            // Better filename/type extraction
            const uriParts = uri.split('/');
            const filename = uriParts[uriParts.length - 1];

            // Extract extension
            const fileType = filename.split('.').pop();
            const mimeType = fileType ? `image/${fileType}` : 'image/jpeg';

            formData.append('image', {
                uri: uri,
                name: filename || 'profile.jpg',
                type: mimeType,
            } as any);

            const response = await axios.post(
                `${API_URL}/users/${user.id}/upload-image`,
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const updatedUser = { ...user, profile_image_url: response.data.profile_image_url };
            await signIn(token!, updatedUser);
            Alert.alert('Success', 'Profile picture updated!');
        } catch (error: any) {
            console.error('Upload Error:', error.response?.data || error.message);
            Alert.alert('Error', 'Failed to upload image. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const pickImage = async () => {
        Alert.alert(
            'Profile Picture',
            'Choose an option',
            [
                {
                    text: 'Camera',
                    onPress: async () => {
                        const { status } = await ImagePicker.requestCameraPermissionsAsync();
                        if (status !== 'granted') {
                            Alert.alert('Permission Required', 'Permission to access camera is required!');
                            return;
                        }

                        const result = await ImagePicker.launchCameraAsync({
                            mediaTypes: 'images',
                            allowsEditing: true,
                            aspect: [1, 1],
                            quality: 0.5,
                        });

                        if (!result.canceled && result.assets && result.assets.length > 0) {
                            uploadImage(result.assets[0].uri);
                        }
                    }
                },
                {
                    text: 'Gallery',
                    onPress: async () => {
                        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
                        if (status !== 'granted') {
                            Alert.alert('Permission Required', 'Permission to access gallery is required!');
                            return;
                        }

                        const result = await ImagePicker.launchImageLibraryAsync({
                            mediaTypes: 'images',
                            allowsEditing: true,
                            aspect: [1, 1],
                            quality: 0.5,
                        });

                        if (!result.canceled && result.assets && result.assets.length > 0) {
                            uploadImage(result.assets[0].uri);
                        }
                    }
                },
                { text: 'Cancel', style: 'cancel' }
            ]
        );
    };

    const handleUpdateName = async () => {
        if (!newName.trim()) {
            Alert.alert('Error', 'Name cannot be empty');
            return;
        }

        setLoading(true);
        try {
            await axios.put(
                `${API_URL}/users/${user.id}`,
                { name: newName },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            await signIn(token!, { ...user, name: newName });
            Alert.alert('Success', 'Name updated successfully!');
            setEditMode('none');
        } catch (error: any) {
            Alert.alert('Error', error.response?.data?.message || 'Failed to update name');
        } finally {
            setLoading(false);
        }
    };

    const handleSignOut = () => {
        Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Sign Out', style: 'destructive', onPress: signOut },
        ]);
    };

    return (
        <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={[styles.headerTitle, { color: colors.text }]}>Profile</Text>
                <ThemeToggle />
            </View>

            {/* Profile Card */}
            <View style={[styles.profileCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <TouchableOpacity onPress={pickImage} style={styles.avatarContainer}>
                    {user?.profile_image_url ? (
                        <Image
                            source={{
                                uri: user.profile_image_url.startsWith('http')
                                    ? user.profile_image_url
                                    : `${BASE_URL}${user.profile_image_url}`
                            }}
                            style={styles.avatar}
                        />
                    ) : (
                        <View style={[styles.avatarPlaceholder, { backgroundColor: colors.primary }]}>
                            <FontAwesome name="user" size={40} color="#FFFFFF" />
                        </View>
                    )}
                    <View style={[styles.editBadge, { backgroundColor: colors.primary }]}>
                        <FontAwesome name="camera" size={12} color="#FFFFFF" />
                    </View>
                </TouchableOpacity>

                {editMode === 'name' ? (
                    <View style={styles.editContainer}>
                        <TextInput
                            value={newName}
                            onChangeText={setNewName}
                            style={[
                                styles.input,
                                {
                                    backgroundColor: colors.surfaceVariant,
                                    color: colors.text,
                                    borderColor: colors.border,
                                },
                            ]}
                            placeholder="Enter your name"
                            placeholderTextColor={colors.textTertiary}
                        />
                        <View style={styles.editActions}>
                            <TouchableOpacity
                                style={[styles.editButton, { backgroundColor: colors.surfaceVariant }]}
                                onPress={() => setEditMode('none')}
                            >
                                <Text style={{ color: colors.text }}>Cancel</Text>
                            </TouchableOpacity>
                            <GradientButton
                                title="Save"
                                onPress={handleUpdateName}
                                loading={loading}
                                style={{ flex: 1 }}
                            />
                        </View>
                    </View>
                ) : (
                    <TouchableOpacity onPress={() => setEditMode('name')} style={styles.nameContainer}>
                        <Text style={[styles.name, { color: colors.text }]}>{user?.name || 'User'}</Text>
                        <FontAwesome name="edit" size={18} color={colors.textSecondary} />
                    </TouchableOpacity>
                )}

                <Text style={[styles.email, { color: colors.textSecondary }]}>{user?.email}</Text>

                {/* Rating */}
                <View style={styles.ratingContainer}>
                    <FontAwesome name="star" size={20} color={colors.accentCoral} />
                    <Text style={[styles.rating, { color: colors.text }]}>
                        {Number(user?.rating || 5).toFixed(1)}
                    </Text>
                    <Text style={[styles.ratingLabel, { color: colors.textSecondary }]}>Rating</Text>
                </View>
            </View>

            {/* Stats */}
            <View style={styles.statsSection}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Your Stats</Text>
                <View style={styles.statsGrid}>
                    <StatCard
                        icon={<FontAwesome name="star" size={20} color={colors.accentLavender} />}
                        label="Loyalty Points"
                        value={user?.loyalty_points || 0}
                        accentColor={colors.accentLavender + '20'}
                    />
                    <StatCard
                        icon={<FontAwesome name="credit-card" size={20} color={colors.accentMint} />}
                        label="Wallet Balance"
                        value={`₹${user?.wallet_balance || 0}`}
                        accentColor={colors.accentMint + '20'}
                    />
                </View>
            </View>

            {/* Menu Options */}
            <View style={styles.menuSection}>
                {user?.role === 'admin' && (
                    <MenuItem
                        icon="dashboard"
                        title="Admin Dashboard"
                        onPress={() => router.push('/admin/dashboard' as any)}
                        colors={colors}
                    />
                )}
                <MenuItem
                    icon="credit-card"
                    title="Wallet & Payments"
                    onPress={() => router.push('/wallet' as any)}
                    colors={colors}
                />
                <MenuItem
                    icon="bell"
                    title="Notifications"
                    onPress={() => router.push('/notifications' as any)}
                    colors={colors}
                />
                <MenuItem
                    icon="history"
                    title="Booking History"
                    onPress={() => router.push('/(tabs)/bookings')}
                    colors={colors}
                />
                <MenuItem
                    icon="cog"
                    title="Settings"
                    onPress={() => Alert.alert('Settings', 'Settings screen coming soon')}
                    colors={colors}
                />
                <MenuItem
                    icon="question-circle"
                    title="Help & Support"
                    onPress={() => Alert.alert('Help', 'Support screen coming soon')}
                    colors={colors}
                />
            </View>

            {/* Theme Toggle Section */}
            <View style={[styles.settingItem, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <View style={styles.settingInfo}>
                    <FontAwesome name={isDark ? 'moon-o' : 'sun-o'} size={20} color={colors.primary} />
                    <Text style={[styles.settingTitle, { color: colors.text }]}>Dark Mode</Text>
                </View>
                <TouchableOpacity
                    onPress={toggleTheme}
                    style={[
                        styles.toggle,
                        {
                            backgroundColor: isDark ? colors.primary : colors.border,
                        },
                    ]}
                >
                    <View
                        style={[
                            styles.toggleButton,
                            {
                                backgroundColor: '#FFFFFF',
                                transform: [{ translateX: isDark ? 22 : 0 }],
                            },
                        ]}
                    />
                </TouchableOpacity>
            </View>

            {/* Sign Out */}
            <GradientButton
                title="Sign Out"
                onPress={handleSignOut}
                variant="danger"
                style={styles.signOutButton}
            />

            <View style={{ height: 40 }} />
        </ScrollView>
    );
}

interface MenuItemProps {
    icon: string;
    title: string;
    onPress: () => void;
    colors: any;
}

const MenuItem: React.FC<MenuItemProps> = ({ icon, title, onPress, colors }) => (
    <TouchableOpacity
        style={[styles.menuItem, { backgroundColor: colors.surface, borderColor: colors.border }]}
        onPress={onPress}
    >
        <View style={styles.menuItemLeft}>
            <FontAwesome name={icon as any} size={20} color={colors.primary} />
            <Text style={[styles.menuItemTitle, { color: colors.text }]}>{title}</Text>
        </View>
        <FontAwesome name="chevron-right" size={16} color={colors.textSecondary} />
    </TouchableOpacity>
);

const styles = StyleSheet.create({
    container: {
        flex: 1,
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
        fontSize: 32,
        fontWeight: '900',
        letterSpacing: -1,
    },
    profileCard: {
        marginHorizontal: 20,
        padding: 24,
        borderRadius: 20,
        borderWidth: 1,
        alignItems: 'center',
        marginBottom: 24,
    },
    avatarContainer: {
        position: 'relative',
        marginBottom: 16,
    },
    avatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
    },
    avatarPlaceholder: {
        width: 100,
        height: 100,
        borderRadius: 50,
        alignItems: 'center',
        justifyContent: 'center',
    },
    editBadge: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    nameContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 4,
    },
    name: {
        fontSize: 24,
        fontWeight: '700',
    },
    email: {
        fontSize: 14,
        marginBottom: 12,
    },
    ratingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    rating: {
        fontSize: 18,
        fontWeight: '600',
    },
    ratingLabel: {
        fontSize: 14,
    },
    editContainer: {
        width: '100%',
        gap: 12,
    },
    input: {
        borderWidth: 1,
        borderRadius: 12,
        padding: 12,
        fontSize: 16,
    },
    editActions: {
        flexDirection: 'row',
        gap: 12,
    },
    editButton: {
        flex: 1,
        padding: 14,
        borderRadius: 12,
        alignItems: 'center',
    },
    statsSection: {
        paddingHorizontal: 20,
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: '700',
        marginBottom: 16,
    },
    statsGrid: {
        flexDirection: 'row',
        gap: 12,
    },
    menuSection: {
        paddingHorizontal: 20,
        gap: 12,
        marginBottom: 24,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
        borderRadius: 12,
        borderWidth: 1,
    },
    menuItemLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    menuItemTitle: {
        fontSize: 16,
        fontWeight: '600',
    },
    settingItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginHorizontal: 20,
        padding: 16,
        borderRadius: 12,
        borderWidth: 1,
        marginBottom: 24,
    },
    settingInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    settingTitle: {
        fontSize: 16,
        fontWeight: '600',
    },
    toggle: {
        width: 50,
        height: 28,
        borderRadius: 14,
        padding: 3,
    },
    toggleButton: {
        width: 22,
        height: 22,
        borderRadius: 11,
    },
    signOutButton: {
        marginHorizontal: 20,
    },
});
