import React from 'react';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import { colors } from '../utils/colors';

const LoadingSpinner = ({ message = 'Loading...', size = 'large', color = colors.primary }) => (
    <View style={styles.container}>
        <ActivityIndicator size={size} color={color} />
        <Text style={styles.message}>{message}</Text>
    </View>
);

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    message: {
        marginTop: 12,
        fontSize: 14,
        color: colors.textSecondary,
    },
});

export default LoadingSpinner;