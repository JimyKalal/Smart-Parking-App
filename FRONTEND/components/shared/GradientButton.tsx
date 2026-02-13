import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../context/ThemeContext';

interface GradientButtonProps {
    title: string;
    onPress: () => void;
    loading?: boolean;
    disabled?: boolean;
    style?: ViewStyle;
    variant?: 'primary' | 'secondary' | 'success' | 'danger';
}

export const GradientButton: React.FC<GradientButtonProps> = ({
    title,
    onPress,
    loading = false,
    disabled = false,
    style,
    variant = 'primary',
}) => {
    const { colors, isDark } = useTheme();

    const getGradientColors = () => {
        switch (variant) {
            case 'success':
                return [colors.success, colors.accentMint];
            case 'danger':
                return [colors.error, '#DC2626'];
            case 'secondary':
                return isDark
                    ? [colors.surfaceVariant, colors.surface]
                    : [colors.surfaceVariant, colors.border];
            case 'primary':
            default:
                return [colors.primary, colors.primaryDark];
        }
    };

    const isDisabled = disabled || loading;

    return (
        <TouchableOpacity
            onPress={onPress}
            disabled={isDisabled}
            activeOpacity={0.8}
            style={[
                styles.container,
                style,
                { shadowColor: isDark ? colors.shadowDark : colors.shadow }
            ]}
        >
            <LinearGradient
                colors={getGradientColors() as any}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[
                    styles.gradient,
                    isDisabled && styles.disabled,
                ]}
            >
                {loading ? (
                    <ActivityIndicator color="#FFFFFF" />
                ) : (
                    <Text style={[styles.text, variant === 'secondary' && { color: colors.text }]}>
                        {title}
                    </Text>
                )}
            </LinearGradient>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        borderRadius: 16,
        overflow: 'hidden',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        elevation: 5,
    },
    gradient: {
        paddingVertical: 15,
        paddingHorizontal: 25,
        alignItems: 'center',
        justifyContent: 'center',
    },
    text: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '800',
        letterSpacing: 0.3,
    },
    disabled: {
        opacity: 0.5,
    },
});
