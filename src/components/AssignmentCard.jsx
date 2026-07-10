import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors } from '../utils/colors';

const AssignmentCard = ({ assignment, onPress, onStart, onComplete, startingId }) => {
    const getStatusStyle = (status) => {
        switch (status) {
            case 'Completed':
                return { bg: colors.success, text: 'Completed' };
            case 'InProgress':
                return { bg: colors.warning, text: 'In Progress' };
            default:
                return { bg: colors.info, text: 'Pending' };
        }
    };

    const statusStyle = getStatusStyle(assignment.status);
    const isStarting = startingId === assignment.id;

    return (
        <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
            <View style={styles.cardHeader}>
                <Text style={styles.campaignName}>{assignment.campaign_name}</Text>
                <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
                    <Text style={styles.statusText}>{statusStyle.text}</Text>
                </View>
            </View>
            <Text style={styles.villageName}>{assignment.village_name}</Text>
            <View style={styles.detailsRow}>
                <Text style={styles.detailText}>
                    Target: {assignment.target_beneficiaries} beneficiaries
                </Text>
            </View>
            <View style={styles.dateRow}>
                <Text style={styles.dateText}>
                    {new Date(assignment.start_date).toLocaleDateString()} - {new Date(assignment.end_date).toLocaleDateString()}
                </Text>
            </View>
            {assignment.status === 'Pending' && onStart && (
                <TouchableOpacity
                    style={styles.startButton}
                    onPress={() => onStart(assignment)}
                    disabled={isStarting}
                >
                    <Text style={styles.buttonText}>{isStarting ? 'Starting...' : 'Start Assignment'}</Text>
                </TouchableOpacity>
            )}
            {assignment.status === 'InProgress' && onComplete && (
                <TouchableOpacity
                    style={styles.completeButton}
                    onPress={() => onComplete(assignment)}
                    disabled={isStarting}
                >
                    <Text style={styles.buttonText}>{isStarting ? 'Completing...' : 'Mark Complete'}</Text>
                </TouchableOpacity>
            )}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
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
    campaignName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.textPrimary,
        flex: 1,
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    statusText: {
        fontSize: 10,
        color: colors.white,
        fontWeight: '600',
    },
    villageName: {
        fontSize: 14,
        color: colors.textSecondary,
        marginBottom: 8,
    },
    detailsRow: { marginBottom: 6 },
    detailText: {
        fontSize: 12,
        color: colors.textSecondary,
    },
    dateRow: { marginBottom: 12 },
    dateText: {
        fontSize: 12,
        color: colors.grayDark,
    },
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
    buttonText: {
        color: colors.white,
        fontWeight: '600',
        fontSize: 14,
    },
});

export default AssignmentCard;