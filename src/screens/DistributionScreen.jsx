import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TextInput,
    TouchableOpacity,
    Alert,
    ActivityIndicator,
    Modal,
    Platform,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { colors } from '../utils/colors';
import BeneficiaryCard from '../components/BeneficiaryCard';
import Icon from '@expo/vector-icons/MaterialIcons';
import { distributionService } from '../services/api';

const DistributionScreen = ({ route }) => {
    const [assignments, setAssignments] = useState([]);
    const [selectedAssignment, setSelectedAssignment] = useState(null);
    const [campaignItems, setCampaignItems] = useState([]);
    const [selectedItem, setSelectedItem] = useState(null);
    const [quantity, setQuantity] = useState('');
    const [notes, setNotes] = useState('');
    const [beneficiaries, setBeneficiaries] = useState([]);
    const [beneficiaryForm, setBeneficiaryForm] = useState({
        first_name: '', last_name: '', age: '', quantity: '', gender: 'Female', phone: '',
    });
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [showBeneficiaryModal, setShowBeneficiaryModal] = useState(false);
    const [recentDistributions, setRecentDistributions] = useState([]);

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

            if (route.params?.assignmentId && activeAssignments.some(a => a.id === route.params.assignmentId)) {
                setSelectedAssignment(route.params.assignmentId);
            } else if (activeAssignments.length > 0) {
                setSelectedAssignment(activeAssignments[0].id);
            }

            const distributionsRes = await distributionService.getMyDistributions();
            setRecentDistributions((distributionsRes.results || []).slice(0, 10));
        } catch (error) {
            console.error('Fetch error:', error);
            Alert.alert('Error', 'Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    const fetchCampaignItems = async (assignmentId) => {
        try {
            const assignment = assignments.find(a => a.id === assignmentId);
            if (!assignment) return;

            const response = await distributionService.getCampaignItems(assignment.campaign);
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

    const submitDistribution = async () => {
        if (!selectedAssignment || !selectedItem || !quantity) {
            Alert.alert('Error', 'Please fill all required fields');
            return;
        }

        if (parseInt(quantity) <= 0) {
            Alert.alert('Error', 'Quantity must be greater than 0');
            return;
        }

        setSubmitting(true);
        try {
            const distributionRes = await distributionService.recordDistribution({
                assignmentId: selectedAssignment,
                itemId: selectedItem,
                quantity: parseInt(quantity),
                notes: notes,
            });

            const distribution = distributionRes.data || distributionRes;

            for (const beneficiary of beneficiaries) {
                try {
                    await distributionService.addBeneficiary(distribution.id || distributionRes.id, beneficiary);
                } catch (benError) {
                    console.error('Error adding beneficiary:', benError);
                }
            }

            Alert.alert('Success', `Distribution recorded with ${beneficiaries.length} beneficiaries`, [
                { text: 'OK', onPress: () => {
                    setSelectedItem(null);
                    setQuantity('');
                    setNotes('');
                    setBeneficiaries([]);
                    fetchData();
                }}
            ]);
        } catch (error) {
            const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Failed to record distribution';
            Alert.alert('Error', errorMessage);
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

    const selectedAssignmentObj = assignments.find(a => a.id === selectedAssignment);
    const selectedItemObj = campaignItems.find(i => (i.inventory_item === selectedItem || i.id === selectedItem));

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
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

            {selectedAssignmentObj && (
                <View style={styles.infoCard}>
                    <Text style={styles.infoTitle}>Campaign: {selectedAssignmentObj.campaign_name}</Text>
                    <Text style={styles.infoText}>Village: {selectedAssignmentObj.village_name}</Text>
                    <Text style={styles.infoText}>Target: {selectedAssignmentObj.target_beneficiaries} beneficiaries</Text>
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
                                label={`${i.inventory_item_name} (${i.quantity} units left)`}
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
                {selectedItemObj && (
                    <Text style={styles.hint}>Available: {selectedItemObj.quantity} units</Text>
                )}
            </View>

            <View style={styles.section}>
                <Text style={styles.label}>Notes</Text>
                <TextInput
                    style={[styles.input, styles.textArea]}
                    placeholder="Add any notes..."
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
            </View>

            <TouchableOpacity
                style={[styles.submitButton, submitting && styles.disabledButton]}
                onPress={submitDistribution}
                disabled={submitting}
            >
                {submitting ? (
                    <ActivityIndicator color={colors.white} />
                ) : (
                    <Text style={styles.submitButtonText}>Submit Distribution</Text>
                )}
            </TouchableOpacity>

            <View style={styles.section}>
                <Text style={styles.label}>Recent Distributions</Text>
                {recentDistributions.length === 0 ? (
                    <Text style={styles.emptyText}>No distributions recorded yet</Text>
                ) : (
                    recentDistributions.map(d => (
                        <View key={d.id} style={styles.recentCard}>
                            <Text style={styles.recentItem}>{d.inventory_item_name}</Text>
                            <Text style={styles.recentQty}>Qty: {d.quantity}</Text>
                            <Text style={styles.recentDate}>{new Date(d.distribution_date).toLocaleDateString()}</Text>
                        </View>
                    ))
                )}
            </View>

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
                            <Picker selectedValue={beneficiaryForm.gender} onValueChange={(value) => setBeneficiaryForm({ ...beneficiaryForm, gender: value })} style={styles.modalPicker}>
                                <Picker.Item label="Female" value="Female" />
                                <Picker.Item label="Male" value="Male" />
                                <Picker.Item label="Other" value="Other" />
                            </Picker>
                        </View>
                        <TextInput style={styles.modalInput} placeholder="Phone (Optional)" keyboardType="phone-pad" value={beneficiaryForm.phone} onChangeText={(text) => setBeneficiaryForm({ ...beneficiaryForm, phone: text })} />
                        <View style={styles.modalButtons}>
                            <TouchableOpacity style={styles.cancelModalButton} onPress={() => setShowBeneficiaryModal(false)}>
                                <Text style={styles.cancelButtonText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.saveModalButton} onPress={addBeneficiary}>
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
    section: { backgroundColor: colors.white, borderRadius: 12, padding: 16, marginBottom: 16, shadowColor: colors.black, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
    label: { fontSize: 14, fontWeight: '600', color: colors.textPrimary, marginBottom: 8 },
    pickerContainer: { borderWidth: 1, borderColor: colors.grayLight, borderRadius: 8, overflow: 'hidden' },
    picker: { height: Platform.OS === 'ios' ? 150 : 50 },
    input: { borderWidth: 1, borderColor: colors.grayLight, borderRadius: 8, paddingHorizontal: 12, paddingVertical: Platform.OS === 'ios' ? 12 : 10, fontSize: 16, backgroundColor: colors.white },
    textArea: { height: 80, textAlignVertical: 'top' },
    hint: { fontSize: 12, color: colors.textSecondary, marginTop: 4 },
    infoCard: { backgroundColor: colors.primary, borderRadius: 12, padding: 16, marginBottom: 16 },
    infoTitle: { fontSize: 16, fontWeight: 'bold', color: colors.white, marginBottom: 4 },
    infoText: { fontSize: 14, color: colors.white, marginTop: 2, opacity: 0.95 },
    beneficiaryHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
    addButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.secondary, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
    addButtonText: { color: colors.white, fontWeight: '600', fontSize: 13 },
    submitButton: { backgroundColor: colors.success, paddingVertical: 14, borderRadius: 8, alignItems: 'center', marginBottom: 16 },
    disabledButton: { opacity: 0.6 },
    submitButtonText: { color: colors.white, fontSize: 16, fontWeight: 'bold' },
    recentCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.grayLight },
    recentItem: { fontSize: 14, fontWeight: '500', color: colors.textPrimary, flex: 2 },
    recentQty: { fontSize: 12, color: colors.textSecondary, flex: 1, textAlign: 'center' },
    recentDate: { fontSize: 12, color: colors.textSecondary, flex: 1, textAlign: 'right' },
    emptyText: { textAlign: 'center', color: colors.textSecondary, paddingVertical: 20 },
    modalContainer: { flex: 1, justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.5)', padding: 20 },
    modalContent: { backgroundColor: colors.white, borderRadius: 12, padding: 20, maxHeight: '80%' },
    modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 16, textAlign: 'center', color: colors.textPrimary },
    modalLabel: { fontSize: 14, fontWeight: '500', color: colors.textPrimary, marginBottom: 8, marginTop: 4 },
    modalInput: { borderWidth: 1, borderColor: colors.grayLight, borderRadius: 8, paddingHorizontal: 12, paddingVertical: Platform.OS === 'ios' ? 12 : 10, marginBottom: 12, fontSize: 14 },
    modalPickerContainer: { borderWidth: 1, borderColor: colors.grayLight, borderRadius: 8, marginBottom: 12, overflow: 'hidden' },
    modalPicker: { height: Platform.OS === 'ios' ? 150 : 50 },
    modalButtons: { flexDirection: 'row', marginTop: 8 },
    cancelModalButton: { flex: 1, backgroundColor: colors.gray, paddingVertical: 12, borderRadius: 8, alignItems: 'center', marginRight: 6 },
    saveModalButton: { flex: 1, backgroundColor: colors.primary, paddingVertical: 12, borderRadius: 8, alignItems: 'center', marginLeft: 6 },
    cancelButtonText: { color: colors.white, fontWeight: '600' },
    saveButtonText: { color: colors.white, fontWeight: '600' },
});

export default DistributionScreen;