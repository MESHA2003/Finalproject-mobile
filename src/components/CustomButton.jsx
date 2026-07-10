import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { colors } from '../utils/colors';

const CustomButton = ({ title, onPress, loading = false, disabled = false, variant = 'primary', style }) => {
    const bgColor = variant === 'secondary' ? colors.secondary :
                    variant === 'danger' ? colors.danger :
                    variant === 'warning' ? colors.warning : colors.primary;

    return (
        <TouchableOpacity
            style={[styles.button, { backgroundColor: bgColor }, (disabled || loading) && styles.disabled, style]}
            onPress={onPress}
            disabled={disabled || loading}
            activeOpacity={0.8}
        >
            {loading ? (
                <ActivityIndicator color={colors.white} size="small" />
            ) : (
                <Text style={styles.text}>{title}</Text>
            )}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    button: {
        paddingVertical: 14,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 48,
    },
    disabled: {
        opacity: 0.6,
    },
    text: {
        color: colors.white,
        fontSize: 16,
        fontWeight: '600',
    },
});

export default CustomButton;