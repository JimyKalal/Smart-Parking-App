import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../context/ThemeContext';

interface GradientCardProps {
    children: React.ReactNode;
    colors?: string[];
    style?: ViewStyle;
    startPoint?: { x: number; y: number };
    endPoint?: { x: number; y: number };
}

export const GradientCard: React.FC<GradientCardProps> = ({
    children,
    colors,
    style,
    startPoint = { x: 0, y: 0 },
    endPoint = { x: 1, y: 1 },
}) => {
    const { colors: themeColors, isDark } = useTheme();

    const defaultColors = isDark
        ? [themeColors.primary, themeColors.primaryDark]
        : [themeColors.primary, themeColors.primaryLight];

    return (
        <LinearGradient
            colors={colors || defaultColors as any}
            start={startPoint}
            end={endPoint}
            style={[styles.container, style]}
        >
            {children}
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: {
        borderRadius: 24,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.15,
        shadowRadius: 10,
        elevation: 6,
    },
});
