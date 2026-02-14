import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Appearance } from 'react-native';

type Theme = 'light' | 'dark';

interface ColorPalette {
    background: string;
    surface: string;
    surfaceVariant: string;
    surfaceCard: string;
    text: string;
    textSecondary: string;
    textTertiary: string;
    primary: string;
    primaryDark: string;
    primaryLight: string;
    accentMint: string;
    accentCoral: string;
    accentSky: string;
    accentLavender: string;
    success: string;
    warning: string;
    error: string;
    info: string;
    border: string;
    borderLight: string;
    shadow: string;
    shadowDark: string;
    glass: string;
}

interface ThemeContextType {
    theme: Theme;
    toggleTheme: () => void;
    isDark: boolean;
    colors: ColorPalette;
}

// Light theme colors
const lightColors: ColorPalette = {
    background: '#F3F4F6',
    surface: '#FFFFFF',
    surfaceVariant: '#E5E7EB',
    surfaceCard: '#FFFFFF',
    text: '#111827',
    textSecondary: '#4B5563',
    textTertiary: '#9CA3AF',
    primary: '#4F46E5',
    primaryDark: '#3730A3',
    primaryLight: '#818CF8',
    accentMint: '#10B981',
    accentCoral: '#F59E0B',
    accentSky: '#0EA5E9',
    accentLavender: '#8B5CF6',
    success: '#059669',
    warning: '#D97706',
    error: '#DC2626',
    info: '#2563EB',
    border: '#E5E7EB',
    borderLight: '#F3F4F6',
    shadow: 'rgba(0, 0, 0, 0.05)',
    shadowDark: 'rgba(0, 0, 0, 0.1)',
    glass: 'rgba(255, 255, 255, 0.7)',
};

// Dark theme colors
const darkColors: ColorPalette = {
    background: '#020617',
    surface: '#0F172A',
    surfaceVariant: '#1E293B',
    surfaceCard: '#1E293B',
    text: '#F8FAFC',
    textSecondary: '#94A3B8',
    textTertiary: '#475569',
    primary: '#818CF8',
    primaryDark: '#6366F1',
    primaryLight: '#A5B4FC',
    accentMint: '#34D399',
    accentCoral: '#FBBF24',
    accentSky: '#38BDF8',
    accentLavender: '#C084FC',
    success: '#10B981',
    warning: '#F59E0B',
    error: '#F87171',
    info: '#60A5FA',
    border: 'rgba(51, 65, 85, 0.5)',
    borderLight: 'rgba(51, 65, 85, 0.3)',
    shadow: 'rgba(0, 0, 0, 0.5)',
    shadowDark: 'rgba(0, 0, 0, 0.8)',
    glass: 'rgba(15, 23, 42, 0.7)',
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const THEME_STORAGE_KEY = '@parking_app_theme';

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const systemTheme = Appearance.getColorScheme() || 'light';
    const [theme, setTheme] = useState<Theme>(systemTheme);

    useEffect(() => {
        loadTheme();
    }, []);

    useEffect(() => {
        const subscription = Appearance.addChangeListener(({ colorScheme }) => {
            AsyncStorage.getItem(THEME_STORAGE_KEY).then(savedTheme => {
                if (!savedTheme && colorScheme) {
                    setTheme(colorScheme);
                }
            });
        });
        return () => subscription.remove();
    }, []);

    const loadTheme = async () => {
        try {
            const savedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY);
            if (savedTheme) {
                setTheme(savedTheme as Theme);
            }
        } catch (error) {
            console.error('Failed to load theme:', error);
        }
    };

    const toggleTheme = async () => {
        const newTheme = theme === 'light' ? 'dark' : 'light';
        setTheme(newTheme);
        try {
            await AsyncStorage.setItem(THEME_STORAGE_KEY, newTheme);
        } catch (error) {
            console.error('Failed to save theme:', error);
        }
    };

    const value: ThemeContextType = {
        theme,
        toggleTheme,
        isDark: theme === 'dark',
        colors: theme === 'dark' ? darkColors : lightColors,
    };

    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within ThemeProvider');
    }
    return context;
};
