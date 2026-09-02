import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView, ActivityIndicator, Modal, Platform } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { distributionService } from '../services/api';
import BeneficiaryCard from '../components/BeneficiaryCard';
import { colors } from '../utils/colors';
import Icon from '@expo/vector-icons/MaterialIcons';

const DistributionForm = ({ route, navigation }) => {
    const { assignment } = route.params || {};
    const [assignments, setAssignments] = useState([]);
    const [selectedAssignment, setSelectedAssignment] = useState(assignment?.id || null);
    const [campaignItems, setCampaignItems] = useState([]);
    const [selectedItem, setSelectedItem] = useState(null);
    const [quantity, setQuantity] = useState('');
    const [notes, setNotes] = useState('');
    const [beneficiaries, setBeneficiaries] = useState([]);
    const [beneficiaryForm, setBeneficiaryForm] = useState({
        first_name: '', last_name: '', age: '', quantity: '', gender: 'Female', phone: ''
    });
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [showBeneficiaryModal, setShowBeneficiaryModal] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        if (selectedAssignment) {
            fetchCampaignItems(selectedAssignment);
        }
    }, [selectedAssignment]);

    const fetchData = async () => {
        try {
            const assignmentsRes = await distributionService.getMyAssignments();
            const activeAssignments = (assignmentsRes.results || []).filter(a => a.status === 'InProgress');
            setAssignments(activeAssignments);

            if (assignment?.id && activeAssignments.some(a => a.id === assignment.id)) {
                setSelectedAssignment(assignment.id);
            } else if (activeAssignments.length > 0) {
                setSelectedAssignment(activeAssignments[0].id);
            }
        } catch (error) {
            console.error('Fetch error:', error);
            Alert.alert('Error', 'Failed to load assignments');
        } finally {
            setLoading(false);
        }
    };

    const fetchCampaignItems = async (assignmentId) => {
        try {
            const currentAssignment = assignments.find(a => a.id === assignmentId);
            if (!currentAssignment) return;

            const response = await distributionService.getCampaignItems(currentAssignment.campaign);
            setCampaignItems(response.results || []);
            setSelectedItem(null);
            setQuantity('');
        } catch (error) {
            console.error('Fetch items error:', error);
        }
    };

    const addBeneficiary = () => {
        if (!beneficiaryForm.first_name || !beneficiaryForm.last_name) {
            Alert.alert('Error', 'First name and last name are required');
            return;
        }
        setBeneficiaries([...beneficiaries, { ...beneficiaryForm, id: Date.now(), age: parseInt(beneficiaryForm.age) || 0, quantity: parseInt(beneficiaryForm.quantity) || 1 }]);
        setBeneficiaryForm({ first_name: '', last_name: '', age: '', quantity: '', gender: 'Female', phone: '' });
        setShowBeneficiaryModal(false);
    };

    const removeBeneficiary = (id) => {
        setBeneficiaries(beneficiaries.filter(b => b.id !== id));
    };

    const handleSubmit = async () => {
        if (!selectedAssignment || !selectedItem || !quantity) {
            Alert.alert('Error', 'Please fill all required fields');
            return;
        }

        setSubmitting(true);
        try {
            const distributionRes = await distributionService.recordDistribution({
                assignmentId: selectedAssignment,
                itemId: selectedItem,
                quantity: parseInt(quantity),
                notes: notes || `Distributed at ${assignments.find(a => a.id === selectedAssignment)?.village_name || 'Village'}`,
            });

            const distribution = distributionRes.data || distributionRes;

            for (const beneficiary of beneficiaries) {
                try {
                    await distributionService.addBeneficiary(distribution.id || distributionRes.id, beneficiary);
                } catch (benError) {
                    console.error('Error adding beneficiary:', benError);
                }
            }

            Alert.alert('Success', `Distribution recorded! ${beneficiaries.length} beneficiaries added.`, [
                { text: 'OK', onPress: () => navigation.goBack() }
            ]);
        } catch (error) {
            const msg = error.response?.data?.quantity || error.response?.data?.error || error.response?.data?.message || 'Failed to record distribution';
            Alert.alert('Submission Error', msg.toString());
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    const currentAssignment = assignments.find(a => a.id === selectedAssignment);

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            <View style={styles.headerCard}>
                <Text style={styles.headerTitle}>Record Distribution</Text>
                {currentAssignment && (
                    <Text style={styles.headerSubtitle}>{currentAssignment.village_name}</Text>
                )}
            </View>

            {assignments.length === 0 && (
                <View style={styles.noAssignmentBanner}>
                    <Icon name="info" size={24} color={colors.warning} />
                    <Text style={styles.noAssignmentText}>No active assignments. Start an assignment first.</Text>
                </View>
            )}

            <View style={styles.section}>
                <Text style={styles.label}>Select Assignment *</Text>
                <View style={styles.pickerContainer}>
                    <Picker
                        selectedValue={selectedAssignment}
                        onValueChange={(value) => setSelectedAssignment(value)}
                        style={styles.picker}
                    >
                        <Picker.Item label="Select an assignment" value={null} />
                        {assignments.map(a => (
                            <Picker.Item key={a.id} label={`${a.campaign_name} - ${a.village_name}`} value={a.id} />
                        ))}
                    </Picker>
                </View>
            </View>

            {currentAssignment && (
                <View style={styles.infoCard}>
                    <Text style={styles.infoTitle}>Campaign: {currentAssignment.campaign_name}</Text>
                    <Text style={styles.infoText}>Village: {currentAssignment.village_name}</Text>
                    <Text style={styles.infoText}>Target: {currentAssignment.target_beneficiaries} beneficiaries</Text>
                </View>
            )}

            <View style={styles.section}>
                <Text style={styles.label}>Select Item *</Text>
                <View style={styles.pickerContainer}>
                    <Picker
                        selectedValue={selectedItem}
                        onValueChange={(value) => setSelectedItem(value)}
                        enabled={!!selectedAssignment}
                        style={styles.picker}
                    >
                        <Picker.Item label="Select an item" value={null} />
                        {campaignItems.map(i => (
                            <Picker.Item
                                key={i.id}
                                label={`${i.inventory_item_name} (${i.quantity} left)`}
                                value={i.inventory_item || i.id}
                            />
                        ))}
                    </Picker>
                </View>
            </View>

            <View style={styles.section}>
                <Text style={styles.label}>Quantity *</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Enter quantity"
                    keyboardType="numeric"
                    value={quantity}
                    onChangeText={setQuantity}
                />
            </View>

            <View style={styles.section}>
                <Text style={styles.label}>Notes</Text>
                <TextInput
                    style={[styles.input, styles.textArea]}
                    placeholder="Add notes..."
                    multiline
                    numberOfLines={3}
                    value={notes}
                    onChangeText={setNotes}
                />
            </View>

            <View style={styles.section}>
                <View style={styles.beneficiaryHeader}>
                    <Text style={styles.label}>Beneficiaries ({beneficiaries.length})</Text>
                    <TouchableOpacity style={styles.addButton} onPress={() => setShowBeneficiaryModal(true)}>
                        <Icon name="person-add" size={16} color={colors.white} />
                        <Text style={styles.addButtonText}> Add</Text>
                    </TouchableOpacity>
                </View>
                {beneficiaries.map(b => (
                    <BeneficiaryCard key={b.id} beneficiary={b} onRemove={removeBeneficiary} />
                ))}
                {beneficiaries.length === 0 && (
                    <Text style={styles.emptyText}>No beneficiaries added yet</Text>
                )}
            </View>

            <TouchableOpacity
                style={[styles.submitButton, submitting && styles.disabledButton]}
                onPress={handleSubmit}
                disabled={submitting}
            >
                {submitting ? (
                    <ActivityIndicator color={colors.white} />
                ) : (
                    <Text style={styles.submitButtonText}>Submit Distribution</Text>
                )}
            </TouchableOpacity>

            {/* Beneficiary Modal */}
            <Modal
                visible={showBeneficiaryModal}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setShowBeneficiaryModal(false)}
            >
                <View style={styles.modalContainer}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Add Beneficiary</Text>

                        <TextInput style={styles.modalInput} placeholder="First Name *" value={beneficiaryForm.first_name} onChangeText={(text) => setBeneficiaryForm({ ...beneficiaryForm, first_name: text })} />
                        <TextInput style={styles.modalInput} placeholder="Last Name *" value={beneficiaryForm.last_name} onChangeText={(text) => setBeneficiaryForm({ ...beneficiaryForm, last_name: text })} />
                        <TextInput style={styles.modalInput} placeholder="Age" keyboardType="numeric" value={beneficiaryForm.age} onChangeText={(text) => setBeneficiaryForm({ ...beneficiaryForm, age: text })} />
                        <TextInput style={styles.modalInput} placeholder="Quantity" keyboardType="numeric" value={beneficiaryForm.quantity} onChangeText={(text) => setBeneficiaryForm({ ...beneficiaryForm, quantity: text })} />

                        <Text style={styles.modalLabel}>Gender</Text>
                        <View style={styles.modalPickerContainer}>
                            <Picker
                                selectedValue={beneficiaryForm.gender}
                                onValueChange={(value) => setBeneficiaryForm({ ...beneficiaryForm, gender: value })}
                                style={styles.modalPicker}
                            >
                                <Picker.Item label="Female" value="Female" />
                                <Picker.Item label="Male" value="Male" />
                                <Picker.Item label="Other" value="Other" />
                            </Picker>
                        </View>

                        <TextInput style={styles.modalInput} placeholder="Phone (Optional)" keyboardType="phone-pad" value={beneficiaryForm.phone} onChangeText={(text) => setBeneficiaryForm({ ...beneficiaryForm, phone: text })} />

                        <View style={styles.modalButtons}>
                            <TouchableOpacity style={styles.cancelButton} onPress={() => setShowBeneficiaryModal(false)}>
                                <Text style={styles.cancelButtonText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.saveButton} onPress={addBeneficiary}>
                                <Text style={styles.saveButtonText}>Add</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background, padding: 16 },
    centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    headerCard: {
        backgroundColor: colors.primary,
        borderRadius: 12,
        padding: 20,
        marginBottom: 16,
    },
    headerTitle: { fontSize: 22, fontWeight: 'bold', color: colors.white },
    headerSubtitle: { fontSize: 14, color: 'rgba(255,255,255,0.9)', marginTop: 4 },
    noAssignmentBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFF8E1',
        padding: 12,
        borderRadius: 8,
        marginBottom: 16,
    },
    noAssignmentText: { marginLeft: 8, color: '#F57F17', fontSize: 13, flex: 1 },
    section: {
        backgroundColor: colors.white,
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    label: { fontSize: 14, fontWeight: '600', color: colors.textPrimary, marginBottom: 8 },
    pickerContainer: {
        borderWidth: 1,
        borderColor: colors.grayLight,
        borderRadius: 8,
        overflow: 'hidden',
    },
    picker: { height: Platform.OS === 'ios' ? 150 : 50 },
    input: {
        borderWidth: 1,
        borderColor: colors.grayLight,
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: Platform.OS === 'ios' ? 12 : 10,
        fontSize: 16,
        backgroundColor: colors.white,
    },
    textArea: { height: 80, textAlignVertical: 'top' },
    infoCard: { backgroundColor: colors.primaryLight, borderRadius: 12, padding: 16, marginBottom: 16 },
    infoTitle: { fontSize: 16, fontWeight: 'bold', color: colors.white, marginBottom: 4 },
    infoText: { fontSize: 14, color: colors.white, marginTop: 2, opacity: 0.95 },
    beneficiaryHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    addButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.secondary,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
    },
    addButtonText: { color: colors.white, fontWeight: '600', fontSize: 13 },
    emptyText: { textAlign: 'center', color: colors.textSecondary, paddingVertical: 16 },
    submitButton: {
        backgroundColor: colors.success,
        paddingVertical: 14,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: 30,
    },
    disabledButton: { opacity: 0.6 },
    submitButtonText: { color: colors.white, fontSize: 16, fontWeight: 'bold' },
    modalContainer: {
        flex: 1,
        justifyContent: 'center',
        backgroundColor: 'rgba(0,0,0,0.5)',
        padding: 20,
    },
    modalContent: {
        backgroundColor: colors.white,
        borderRadius: 12,
        padding: 20,
        maxHeight: '80%',
    },
    modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 16, textAlign: 'center', color: colors.textPrimary },
    modalLabel: { fontSize: 14, fontWeight: '500', color: colors.textPrimary, marginBottom: 8, marginTop: 4 },
    modalInput: {
        borderWidth: 1,
        borderColor: colors.grayLight,
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: Platform.OS === 'ios' ? 12 : 10,
        marginBottom: 12,
        fontSize: 14,
    },
    modalPickerContainer: {
        borderWidth: 1,
        borderColor: colors.grayLight,
        borderRadius: 8,
        marginBottom: 12,
        overflow: 'hidden',
    },
    modalPicker: { height: Platform.OS === 'ios' ? 150 : 50 },
    modalButtons: { flexDirection: 'row', marginTop: 8 },
    cancelButton: {
        flex: 1,
        backgroundColor: colors.gray,
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: 'center',
        marginRight: 6,
    },
    saveButton: {
        flex: 1,
        backgroundColor: colors.primary,
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: 'center',
        marginLeft: 6,
    },
    cancelButtonText: { color: colors.white, fontWeight: '600' },
    saveButtonText: { color: colors.white, fontWeight: '600' },
});

export default DistributionForm;