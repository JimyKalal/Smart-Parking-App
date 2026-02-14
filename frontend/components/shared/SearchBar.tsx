import React from 'react';
import { View, TextInput, StyleSheet, TextInputProps } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';

interface SearchBarProps extends TextInputProps {
    onSearch?: (text: string) => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({ onSearch, ...props }) => {
    const { colors } = useTheme();

    return (
        <View
            style={[
                styles.container,
                {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                },
            ]}
        >
            <FontAwesome name="search" size={18} color={colors.textSecondary} style={styles.icon} />
            <TextInput
                {...props}
                style={[
                    styles.input,
                    {
                        color: colors.text,
                    },
                ]}
                placeholderTextColor={colors.textTertiary}
                onChangeText={onSearch}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderWidth: 1,
    },
    icon: {
        marginRight: 12,
    },
    input: {
        flex: 1,
        fontSize: 15,
        fontWeight: '500',
    },
});
