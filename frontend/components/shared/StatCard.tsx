import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { LinearGradient } from 'expo-linear-gradient';

interface StatCardProps {
    label: string;
    value: string | number;
    icon?: React.ReactNode;
    gradient?: string[];
    accentColor?: string;
    valueStyle?: any;
}

export const StatCard: React.FC<StatCardProps> = ({
    label,
    value,
    icon,
    gradient,
    accentColor,
    valueStyle,
}) => {
    const { colors, isDark } = useTheme();

    const defaultGradient = gradient || [
        isDark ? colors.surface : colors.surface,
        isDark ? colors.surfaceVariant : colors.surfaceVariant,
    ];

    return (
        <LinearGradient
            colors={defaultGradient as any}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[
                styles.container,
                {
                    borderColor: colors.border,
                    shadowColor: isDark ? colors.shadowDark : colors.shadow,
                },
            ]}
        >
            {icon && (
                <View
                    style={[
                        styles.iconContainer,
                        {
                            backgroundColor: accentColor || colors.primary + '20',
                        },
                    ]}
                >
                    {icon}
                </View>
            )}
            <Text
                style={[
                    styles.value,
                    {
                        color: colors.text,
                    },
                    valueStyle
                ]}
            >
                {value}
            </Text>
            <Text
                style={[
                    styles.label,
                    {
                        color: colors.textSecondary,
                    },
                ]}
            >
                {label}
            </Text>
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        borderRadius: 24,
        padding: 20,
        borderWidth: 1.5,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.2,
        shadowRadius: 10,
        elevation: 6,
        minWidth: 110,
    },
    iconContainer: {
        width: 44,
        height: 44,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
    },
    value: {
        fontSize: 26,
        fontWeight: '900',
        marginBottom: 6,
        letterSpacing: -0.5,
    },
    label: {
        fontSize: 12,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
});
