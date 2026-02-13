import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { FontAwesome } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export default function AdminProfileScreen() {
    const { signOut, user } = useAuth();
    const { colors, toggleTheme, isDark } = useTheme();
    const router = useRouter();

    const handleLogout = async () => {
        Alert.alert(
            "Logout",
            "Are you sure you want to logout?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Logout",
                    style: "destructive",
                    onPress: async () => {
                        await signOut();
                        // Verify redirection happens via _layout effect, but we can force it too
                        router.replace('/(auth)/login');
                    }
                }
            ]
        );
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={styles.header}>
                <Text style={[styles.headerTitle, { color: colors.text }]}>Admin Profile</Text>
            </View>

            <View style={styles.content}>
                <View style={[styles.profileCard, { backgroundColor: colors.surface }]}>
                    <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
                        <Text style={styles.avatarText}>{user?.name?.charAt(0).toUpperCase() || 'A'}</Text>
                    </View>
                    <Text style={[styles.name, { color: colors.text }]}>{user?.name || 'Admin User'}</Text>
                    <Text style={[styles.email, { color: colors.textSecondary }]}>{user?.email || 'admin@example.com'}</Text>
                    <View style={[styles.badge, { backgroundColor: colors.accentLavender + '20' }]}>
                        <Text style={[styles.badgeText, { color: colors.accentLavender }]}>Administrator</Text>
                    </View>
                </View>

                <View style={styles.menuContainer}>
                    <TouchableOpacity
                        style={[styles.menuItem, { backgroundColor: colors.surface }]}
                        onPress={() => toggleTheme()}
                    >
                        <View style={styles.menuLeft}>
                            <View style={[styles.iconBox, { backgroundColor: isDark ? '#334155' : '#FEF3C7' }]}>
                                <FontAwesome name={isDark ? "moon-o" : "sun-o"} size={20} color={isDark ? "#F8FAFC" : "#D97706"} />
                            </View>
                            <Text style={[styles.menuText, { color: colors.text }]}>
                                {isDark ? 'Dark Mode' : 'Light Mode'}
                            </Text>
                        </View>
                        <View style={[styles.toggleTrack, { backgroundColor: isDark ? colors.primary : '#E5E7EB' }]}>
                            <View style={[styles.toggleThumb, { marginLeft: isDark ? 20 : 2 }]} />
                        </View>
                    </TouchableOpacity>

                    <TouchableOpacity style={[styles.menuItem, { backgroundColor: colors.surface }]} onPress={handleLogout}>
                        <View style={styles.menuLeft}>
                            <View style={[styles.iconBox, { backgroundColor: '#FEE2E2' }]}>
                                <FontAwesome name="sign-out" size={20} color="#EF4444" />
                            </View>
                            <Text style={[styles.menuText, { color: '#EF4444' }]}>Logout</Text>
                        </View>
                        <FontAwesome name="chevron-right" size={16} color={colors.textSecondary} />
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 20 },
    headerTitle: { fontSize: 24, fontWeight: '900' },
    content: { flex: 1, paddingHorizontal: 20 },
    profileCard: { alignItems: 'center', padding: 24, borderRadius: 24, marginBottom: 24 },
    avatar: { width: 80, height: 80, borderRadius: 40, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
    avatarText: { fontSize: 32, fontWeight: 'bold', color: '#FFF' },
    name: { fontSize: 20, fontWeight: 'bold', marginBottom: 4 },
    email: { fontSize: 14, marginBottom: 12 },
    badge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 },
    badgeText: { fontSize: 12, fontWeight: '600' },
    menuContainer: { gap: 12 },
    menuItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderRadius: 16 },
    menuLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    iconBox: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
    menuText: { fontSize: 16, fontWeight: '600' },
    toggleTrack: { width: 44, height: 24, borderRadius: 12, justifyContent: 'center' },
    toggleThumb: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#FFF' }
});
