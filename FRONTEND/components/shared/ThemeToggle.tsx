import React from 'react';
import { TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';

interface ThemeToggleProps {
    style?: any;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ style }) => {
    const { theme, toggleTheme, colors } = useTheme();
    const isDark = theme === 'dark';

    return (
        <TouchableOpacity
            onPress={toggleTheme}
            style={[
                styles.container,
                {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                },
                style,
            ]}
            activeOpacity={0.7}
        >
            <FontAwesome
                name={isDark ? 'moon-o' : 'sun-o'}
                size={20}
                color={isDark ? colors.accentLavender : colors.accentCoral}
            />
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
});
