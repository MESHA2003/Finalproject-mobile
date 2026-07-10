import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import { colors } from '../utils/colors';
import Icon from '@expo/vector-icons/MaterialIcons';
import { distributionService } from '../services/api';

const AssignmentDetailScreen = ({ route, navigation }) => {
    const { assignment } = route.params;

    const getStatusColor = (status) => {
        switch (status) {
            case 'Completed': return colors.success;
            case 'InProgress': return colors.warning;
            default: return colors.info;
        }
    };

    const getStatusLabel = (status) => {
        switch (status) {
            case 'InProgress': return 'In Progress';
            case 'Completed': return 'Completed';
            default: return 'Pending';
        }
    };

    const handleStart = async () => {
        try {
            await distributionService.startAssignment(assignment.id);
            Alert.alert('Success', 'Assignment started successfully', [
                { text: 'OK', onPress: () => navigation.goBack() }
            ]);
        } catch (error) {
            Alert.alert('Error', error.response?.data?.error || 'Failed to start assignment');
        }
    };

    const handleComplete = async () => {
        Alert.alert('Complete Assignment', 'Are you sure?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Complete',
                onPress: async () => {
                    try {
                        await distributionService.completeAssignment(assignment.id);
                        Alert.alert('Success', 'Assignment completed', [
                            { text: 'OK', onPress: () => navigation.goBack() }
                        ]);
                    } catch (error) {
                        Alert.alert('Error', error.response?.data?.error || 'Failed to complete');
                    }
                }
            }
        ]);
    };

    const DetailRow = ({ icon, label, value }) => (
        <View style={styles.detailRow}>
            <Icon name={icon} size={18} color={colors.gray} style={styles.detailIcon} />
            <View>
                <Text style={styles.detailLabel}>{label}</Text>
                <Text style={styles.detailValue}>{value || 'N/A'}</Text>
            </View>
        </View>
    );

    return (
        <ScrollView style={styles.container}>
            <View style={styles.headerCard}>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(assignment.status) }]}>
                    <Text style={styles.statusText}>{getStatusLabel(assignment.status)}</Text>
                </View>
                <Text style={styles.campaignName}>{assignment.campaign_name}</Text>
                <Text style={styles.villageName}>{assignment.village_name}</Text>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Assignment Details</Text>
                <DetailRow icon="campaign" label="Campaign" value={assignment.campaign_name} />
                <DetailRow icon="location-on" label="Village" value={assignment.village_name} />
                <DetailRow icon="people" label="Target Beneficiaries" value={`${assignment.target_beneficiaries} people`} />
                <DetailRow icon="event" label="Start Date" value={new Date(assignment.start_date).toLocaleDateString()} />
                <DetailRow icon="event" label="End Date" value={new Date(assignment.end_date).toLocaleDateString()} />
                <DetailRow icon="person" label="Field Officer" value={assignment.field_officer_name} />
                {assignment.notes && <DetailRow icon="notes" label="Notes" value={assignment.notes} />}
            </View>

            {assignment.status === 'Pending' && (
                <TouchableOpacity style={styles.startButton} onPress={handleStart}>
                    <Icon name="play-arrow" size={20} color={colors.white} />
                    <Text style={styles.buttonText}> Start Assignment</Text>
                </TouchableOpacity>
            )}

            {assignment.status === 'InProgress' && (
                <View>
                    <TouchableOpacity
                        style={styles.distributeButton}
                        onPress={() => navigation.navigate('DistributionForm', { assignment })}
                    >
                        <Icon name="local-shipping" size={20} color={colors.white} />
                        <Text style={styles.buttonText}> Record Distribution</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.completeButton} onPress={handleComplete}>
                        <Icon name="check-circle" size={20} color={colors.white} />
                        <Text style={styles.buttonText}> Complete Assignment</Text>
                    </TouchableOpacity>
                </View>
            )}
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    headerCard: {
        backgroundColor: colors.primary,
        padding: 24,
        alignItems: 'center',
    },
    statusBadge: {
        paddingHorizontal: 16,
        paddingVertical: 6,
        borderRadius: 20,
        marginBottom: 12,
    },
    statusText: {
        color: colors.white,
        fontWeight: '600',
        fontSize: 12,
    },
    campaignName: {
        fontSize: 24,
        fontWeight: 'bold',
        color: colors.white,
        textAlign: 'center',
    },
    villageName: {
        fontSize: 16,
        color: 'rgba(255,255,255,0.8)',
        marginTop: 4,
    },
    section: {
        backgroundColor: colors.white,
        margin: 16,
        borderRadius: 12,
        padding: 16,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.textPrimary,
        marginBottom: 16,
    },
    detailRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: colors.grayLight,
    },
    detailIcon: {
        marginRight: 12,
        marginTop: 2,
    },
    detailLabel: {
        fontSize: 12,
        color: colors.textSecondary,
    },
    detailValue: {
        fontSize: 16,
        color: colors.textPrimary,
        marginTop: 2,
    },
    startButton: {
        flexDirection: 'row',
        backgroundColor: colors.primary,
        margin: 16,
        padding: 16,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    distributeButton: {
        flexDirection: 'row',
        backgroundColor: colors.secondary,
        margin: 16,
        marginBottom: 8,
        padding: 16,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    completeButton: {
        flexDirection: 'row',
        backgroundColor: colors.warning,
        margin: 16,
        marginTop: 0,
        marginBottom: 16,
        padding: 16,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    buttonText: {
        color: colors.white,
        fontSize: 16,
        fontWeight: '600',
        marginLeft: 4,
    },
});

export default AssignmentDetailScreen;