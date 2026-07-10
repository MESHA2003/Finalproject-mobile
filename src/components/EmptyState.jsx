import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Icon from '@expo/vector-icons/MaterialIcons';
import { colors } from '../utils/colors';

const EmptyState = ({ icon = 'inbox', title = 'No Data', message = 'Nothing to show here yet' }) => (
    <View style={styles.container}>
        <Icon name={icon} size={64} color={colors.grayLight} />
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.message}>{message}</Text>
    </View>
);

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 40,
    },
    title: {
        fontSize: 18,
        fontWeight: '600',
        color: colors.textSecondary,
        marginTop: 16,
    },
    message: {
        fontSize: 14,
        color: colors.gray,
        marginTop: 8,
        textAlign: 'center',
    },
});

export default EmptyState;