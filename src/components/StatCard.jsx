import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors } from '../utils/colors';

const StatCard = ({ title, value, color, onPress }) => (
    <TouchableOpacity style={[styles.card, { borderLeftColor: color || colors.primary }]} onPress={onPress} activeOpacity={0.7}>
        <Text style={styles.value}>{value}</Text>
        <Text style={styles.title}>{title}</Text>
    </TouchableOpacity>
);

const styles = StyleSheet.create({
    card: {
        backgroundColor: colors.white,
        borderRadius: 12,
        padding: 16,
        margin: 6,
        width: '45%',
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
        borderLeftWidth: 4,
    },
    value: {
        fontSize: 28,
        fontWeight: 'bold',
        color: colors.textPrimary,
    },
    title: {
        fontSize: 12,
        color: colors.textSecondary,
        marginTop: 4,
    },
});

export default StatCard;