import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors } from '../utils/colors';

const BeneficiaryCard = ({ beneficiary, onRemove }) => {
    return (
        <View style={styles.card}>
            <View style={styles.info}>
                <Text style={styles.name}>{beneficiary.first_name} {beneficiary.last_name}</Text>
                <Text style={styles.details}>
                    Age: {beneficiary.age || 'N/A'} | Qty: {beneficiary.quantity || 1} | Gender: {beneficiary.gender}
                    {beneficiary.phone ? ` | Phone: ${beneficiary.phone}` : ''}
                </Text>
            </View>
            {onRemove && (
                <TouchableOpacity style={styles.removeButton} onPress={() => onRemove(beneficiary.id)}>
                    <Text style={styles.removeText}>Remove</Text>
                </TouchableOpacity>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: colors.grayLight,
        padding: 12,
        borderRadius: 8,
        marginTop: 8,
    },
    info: { flex: 1 },
    name: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.textPrimary,
    },
    details: {
        fontSize: 12,
        color: colors.textSecondary,
        marginTop: 2,
    },
    removeButton: {
        paddingHorizontal: 12,
        paddingVertical: 6,
    },
    removeText: {
        color: colors.danger,
        fontWeight: '600',
        fontSize: 12,
    },
});

export default BeneficiaryCard;