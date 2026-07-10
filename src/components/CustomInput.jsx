import React from 'react';
import { View, TextInput, Text, StyleSheet } from 'react-native';
import { colors } from '../utils/colors';

const CustomInput = ({ label, value, onChangeText, placeholder, keyboardType, secureTextEntry, multiline, numberOfLines, error, editable = true, ...props }) => (
    <View style={styles.container}>
        {label && <Text style={styles.label}>{label}</Text>}
        <TextInput
            style={[styles.input, multiline && styles.multiline, error && styles.inputError]}
            value={value}
            onChangeText={onChangeText}
            placeholder={placeholder}
            keyboardType={keyboardType}
            secureTextEntry={secureTextEntry}
            multiline={multiline}
            numberOfLines={numberOfLines}
            editable={editable}
            placeholderTextColor={colors.gray}
            {...props}
        />
        {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
);

const styles = StyleSheet.create({
    container: {
        marginBottom: 16,
    },
    label: {
        fontSize: 14,
        fontWeight: '500',
        color: colors.textPrimary,
        marginBottom: 8,
    },
    input: {
        borderWidth: 1,
        borderColor: colors.grayLight,
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 16,
        backgroundColor: colors.white,
        color: colors.textPrimary,
    },
    multiline: {
        height: 80,
        textAlignVertical: 'top',
    },
    inputError: {
        borderColor: colors.danger,
    },
    errorText: {
        color: colors.danger,
        fontSize: 12,
        marginTop: 4,
    },
});

export default CustomInput;