import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    RefreshControl,
    ActivityIndicator,
    Alert,
} from 'react-native';
import { colors } from '../utils/colors';
import { distributionService } from '../services/api';

const AssignmentsScreen = ({ navigation }) => {
    const [assignments, setAssignments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [startingId, setStartingId] = useState(null);

    useEffect(() => {
        fetchAssignments();
    }, []);

    const fetchAssignments = async () => {
        try {
            const response = await distributionService.getMyAssignments();
            setAssignments(response.results || []);
        } catch (error) {
            console.error('Fetch assignments error:', error);
            Alert.alert('Error', 'Failed to load assignments');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        fetchAssignments();
    };

    const handleStartAssignment = async (assignment) => {
        if (assignment.status !== 'Pending') {
            Alert.alert('Info', 'This assignment cannot be started');
            return;
        }
        setStartingId(assignment.id);
        try {
            await distributionService.startAssignment(assignment.id);
            Alert.alert('Success', 'Assignment started successfully');
            fetchAssignments();
            navigation.navigate('Distribution', { assignmentId: assignment.id });
        } catch (error) {
            Alert.alert('Error', error.response?.data?.error || 'Failed to start assignment');
        } finally {
            setStartingId(null);
        }
    };

    const handleCompleteAssignment = (assignment) => {
        Alert.alert('Complete Assignment', 'Are you sure you want to mark this assignment as completed?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Complete',
                onPress: async () => {
                    setStartingId(assignment.id);
                    try {
                        await distributionService.completeAssignment(assignment.id);
                        Alert.alert('Success', 'Assignment completed');
                        fetchAssignments();
                    } catch (error) {
                        Alert.alert('Error', error.response?.data?.error || 'Failed to complete');
                    } finally {
                        setStartingId(null);
                    }
                }
            }
        ]);
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case 'Completed': return { bg: colors.success, text: 'Completed' };
            case 'InProgress': return { bg: colors.warning, text: 'In Progress' };
            default: return { bg: colors.info, text: 'Pending' };
        }
    };

    if (loading) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    return (
        <ScrollView
            style={styles.container}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
            {assignments.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>No assignments found</Text>
                </View>
            ) : (
                assignments.map((assignment) => {
                    const statusStyle = getStatusStyle(assignment.status);
                    const isStarting = startingId === assignment.id;

                    return (
                        <TouchableOpacity
                            key={assignment.id}
                            style={styles.card}
                            onPress={() => navigation.navigate('AssignmentDetail', { assignment })}
                            activeOpacity={0.7}
                        >
                            <View style={styles.cardHeader}>
                                <Text style={styles.campaignName}>{assignment.campaign_name}</Text>
                                <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
                                    <Text style={styles.statusText}>{statusStyle.text}</Text>
                                </View>
                            </View>
                            <Text style={styles.villageName}>{assignment.village_name}</Text>
                            <View style={styles.detailsRow}>
                                <Text style={styles.detailText}>Target: {assignment.target_beneficiaries} beneficiaries</Text>
                            </View>
                            <View style={styles.dateRow}>
                                <Text style={styles.dateText}>
                                    {new Date(assignment.start_date).toLocaleDateString()} - {new Date(assignment.end_date).toLocaleDateString()}
                                </Text>
                            </View>
                            {assignment.status === 'Pending' && (
                                <TouchableOpacity
                                    style={styles.startButton}
                                    onPress={() => handleStartAssignment(assignment)}
                                    disabled={isStarting}
                                >
                                    {isStarting ? (
                                        <ActivityIndicator color={colors.white} size="small" />
                                    ) : (
                                        <Text style={styles.buttonText}>Start Assignment</Text>
                                    )}
                                </TouchableOpacity>
                            )}
                            {assignment.status === 'InProgress' && (
                                <TouchableOpacity
                                    style={styles.completeButton}
                                    onPress={() => handleCompleteAssignment(assignment)}
                                    disabled={isStarting}
                                >
                                    {isStarting ? (
                                        <ActivityIndicator color={colors.white} size="small" />
                                    ) : (
                                        <Text style={styles.buttonText}>Mark Complete</Text>
                                    )}
                                </TouchableOpacity>
                            )}
                        </TouchableOpacity>
                    );
                })
            )}
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 100 },
    emptyText: { fontSize: 16, color: colors.textSecondary },
    card: {
        backgroundColor: colors.white,
        margin: 12,
        padding: 16,
        borderRadius: 12,
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    campaignName: { fontSize: 18, fontWeight: 'bold', color: colors.textPrimary, flex: 1 },
    statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
    statusText: { fontSize: 10, color: colors.white, fontWeight: '600' },
    villageName: { fontSize: 14, color: colors.textSecondary, marginBottom: 8 },
    detailsRow: { marginBottom: 6 },
    detailText: { fontSize: 12, color: colors.textSecondary },
    dateRow: { marginBottom: 12 },
    dateText: { fontSize: 12, color: colors.grayDark },
    startButton: {
        backgroundColor: colors.primary,
        paddingVertical: 10,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 8,
    },
    completeButton: {
        backgroundColor: colors.success,
        paddingVertical: 10,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 8,
    },
    buttonText: { color: colors.white, fontWeight: '600', fontSize: 14 },
});

export default AssignmentsScreen;