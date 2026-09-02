import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Alert,
    Platform,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { colors } from '../utils/colors';

const AddBeneficiaryScreen = ({ route, navigation }) => {
    const { onAdd } = route.params || {};
    const [form, setForm] = useState({
        first_name: '',
        last_name: '',
        age: '',
        quantity: '',
        gender: 'Female',
        phone: '',
    });

    const handleSave = () => {
        if (!form.first_name || !form.last_name) {
            Alert.alert('Error', 'First name and last name are required');
            return;
        }

        if (onAdd) {
            onAdd({
                ...form,
                age: parseInt(form.age) || 0,
                quantity: parseInt(form.quantity) || 1,
                id: Date.now(),
            });
        }

        navigation.goBack();
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Beneficiary Information</Text>

                <Text style={styles.label}>First Name *</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Enter first name"
                    value={form.first_name}
                    onChangeText={(text) => setForm({ ...form, first_name: text })}
                />

                <Text style={styles.label}>Last Name *</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Enter last name"
                    value={form.last_name}
                    onChangeText={(text) => setForm({ ...form, last_name: text })}
                />

                <Text style={styles.label}>Age</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Enter age"
                    keyboardType="numeric"
                    value={form.age}
                    onChangeText={(text) => setForm({ ...form, age: text })}
                />

                <Text style={styles.label}>Quantity</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Enter quantity"
                    keyboardType="numeric"
                    value={form.quantity}
                    onChangeText={(text) => setForm({ ...form, quantity: text })}
                />

                <Text style={styles.label}>Gender</Text>
                <View style={styles.pickerContainer}>
                    <Picker
                        selectedValue={form.gender}
                        onValueChange={(value) => setForm({ ...form, gender: value })}
                        style={styles.picker}
                    >
                        <Picker.Item label="Female" value="Female" />
                        <Picker.Item label="Male" value="Male" />
                        <Picker.Item label="Other" value="Other" />
                    </Picker>
                </View>

                <Text style={styles.label}>Phone</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Enter phone number"
                    keyboardType="phone-pad"
                    value={form.phone}
                    onChangeText={(text) => setForm({ ...form, phone: text })}
                />
            </View>

            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                <Text style={styles.saveButtonText}>Save Beneficiary</Text>
            </TouchableOpacity>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
        padding: 16,
    },
    section: {
        backgroundColor: colors.white,
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.textPrimary,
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
        paddingVertical: Platform.OS === 'ios' ? 12 : 10,
        fontSize: 16,
        backgroundColor: colors.white,
        marginBottom: 16,
    },
    pickerContainer: {
        borderWidth: 1,
        borderColor: colors.grayLight,
        borderRadius: 8,
        marginBottom: 16,
        overflow: 'hidden',
    },
    picker: {
        height: Platform.OS === 'ios' ? 150 : 50,
    },
    saveButton: {
        backgroundColor: colors.primary,
        paddingVertical: 14,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: 30,
    },
    saveButtonText: {
        color: colors.white,
        fontSize: 16,
        fontWeight: 'bold',
    },
});

export default AddBeneficiaryScreen;