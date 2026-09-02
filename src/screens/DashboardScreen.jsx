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
import { useAuthStore } from '../store/authStore';
import { colors } from '../utils/colors';
import StatCard from '../components/StatCard';
import { distributionService } from '../services/api';

const DashboardScreen = ({ navigation }) => {
    const { user } = useAuthStore();
    const [stats, setStats] = useState({
        totalAssignments: 0,
        pending: 0,
        inProgress: 0,
        completed: 0,
        completionRate: 0,
        totalDistributions: 0,
        totalBeneficiaries: 0,
        totalItems: 0,
    });
    const [recentAssignments, setRecentAssignments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            setError(null);
            const assignmentsRes = await distributionService.getMyAssignments();
            const userAssignments = assignmentsRes.results || [];

            const pending = userAssignments.filter(a => a.status === 'Pending').length;
            const inProgress = userAssignments.filter(a => a.status === 'InProgress').length;
            const completed = userAssignments.filter(a => a.status === 'Completed').length;
            const totalAssignments = userAssignments.length;
            const completionRate = totalAssignments ? Math.round((completed / totalAssignments) * 100) : 0;

            const distributionsRes = await distributionService.getMyDistributions();
            const userDistributions = distributionsRes.results || [];

            const totalDistributions = userDistributions.length;
            const totalItems = userDistributions.reduce((sum, d) => sum + (d.quantity || 0), 0);
            const totalBeneficiaries = userDistributions.reduce((sum, d) => sum + (d.beneficiary_count || 0), 0);

            setStats({
                totalAssignments, pending, inProgress, completed, completionRate,
                totalDistributions, totalBeneficiaries, totalItems,
            });

            setRecentAssignments(userAssignments.slice(0, 5));
        } catch (error) {
            console.error('Dashboard error:', error);
            const isNetworkError = !error.response || error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND' || error.code === 'ETIMEDOUT';
            const message = isNetworkError
                ? 'Cannot connect to the server. Please check that the backend is running and your network connection.'
                : error.response?.data?.message || error.response?.data?.detail || 'Failed to load dashboard data';
            setError(message);
            if (!refreshing) {
                Alert.alert('Connection Error', message, [{ text: 'OK' }]);
            }
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        fetchDashboardData();
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Completed': return colors.success;
            case 'InProgress': return colors.warning;
            default: return colors.info;
        }
    };

    if (loading) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.centerContainer}>
                <Text style={styles.errorText}>⚠️ {error}</Text>
                <TouchableOpacity style={styles.retryButton} onPress={fetchDashboardData}>
                    <Text style={styles.retryButtonText}>Retry</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <ScrollView
            style={styles.container}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
            <View style={styles.welcomeSection}>
                <Text style={styles.welcomeText}>Welcome back,</Text>
                <Text style={styles.userName}>{user?.full_name?.split(' ')[0] || user?.username}</Text>
                <Text style={styles.userRole}>Field Officer</Text>
            </View>

            <View style={styles.statsGrid}>
                <StatCard title="Completion Rate" value={`${stats.completionRate}%`} color={colors.success} onPress={() => navigation.navigate('Assignments')} />
                <StatCard title="Assignments" value={`${stats.completed}/${stats.totalAssignments}`} color={colors.primary} onPress={() => navigation.navigate('Assignments')} />
                <StatCard title="Beneficiaries" value={stats.totalBeneficiaries} color={colors.secondary} onPress={() => navigation.navigate('Distribution')} />
                <StatCard title="Items Distributed" value={stats.totalItems} color={colors.warning} onPress={() => navigation.navigate('Distribution')} />
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Assignment Progress</Text>
                <View style={styles.progressContainer}>
                    <View style={styles.progressBar}>
                        <View style={[styles.progressFill, { width: `${stats.completionRate}%` }]} />
                    </View>
                    <View style={styles.progressStats}>
                        <Text style={styles.progressText}>Pending: {stats.pending}</Text>
                        <Text style={styles.progressText}>In Progress: {stats.inProgress}</Text>
                        <Text style={styles.progressText}>Completed: {stats.completed}</Text>
                    </View>
                </View>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Recent Assignments</Text>
                {recentAssignments.map((assignment) => (
                    <TouchableOpacity
                        key={assignment.id}
                        style={styles.assignmentCard}
                        onPress={() => navigation.navigate('AssignmentDetail', { assignment })}
                    >
                        <View>
                            <Text style={styles.assignmentTitle}>{assignment.campaign_name}</Text>
                            <Text style={styles.assignmentLocation}>{assignment.village_name}</Text>
                        </View>
                        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(assignment.status) }]}>
                            <Text style={styles.statusText}>{assignment.status}</Text>
                        </View>
                    </TouchableOpacity>
                ))}
                {recentAssignments.length === 0 && (
                    <Text style={styles.emptyText}>No assignments available</Text>
                )}
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
    welcomeSection: {
        backgroundColor: colors.primary,
        padding: 20,
        paddingTop: 40,
        borderBottomLeftRadius: 20,
        borderBottomRightRadius: 20,
    },
    welcomeText: { color: colors.white, fontSize: 14, opacity: 0.9 },
    userName: { color: colors.white, fontSize: 24, fontWeight: 'bold', marginTop: 4 },
    userRole: { color: colors.white, fontSize: 12, opacity: 0.8, marginTop: 4 },
    statsGrid: { flexDirection: 'row', flexWrap: 'wrap', padding: 12, marginTop: -20 },
    section: { backgroundColor: colors.white, margin: 12, padding: 16, borderRadius: 12 },
    sectionTitle: { fontSize: 18, fontWeight: 'bold', color: colors.textPrimary, marginBottom: 12 },
    progressContainer: { marginTop: 8 },
    progressBar: { height: 8, backgroundColor: colors.grayLight, borderRadius: 4, overflow: 'hidden' },
    progressFill: { height: '100%', backgroundColor: colors.success, borderRadius: 4 },
    progressStats: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
    progressText: { fontSize: 12, color: colors.textSecondary },
    assignmentCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: colors.grayLight,
    },
    assignmentTitle: { fontSize: 16, fontWeight: '500', color: colors.textPrimary },
    assignmentLocation: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
    statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
    statusText: { fontSize: 10, color: colors.white, fontWeight: '500' },
    emptyText: { textAlign: 'center', color: colors.textSecondary, paddingVertical: 20 },
    errorText: { color: colors.danger, fontSize: 16, textAlign: 'center', marginBottom: 20 },
    retryButton: { backgroundColor: colors.primary, paddingHorizontal: 30, paddingVertical: 12, borderRadius: 8 },
    retryButtonText: { color: colors.white, fontSize: 16, fontWeight: 'bold' },
});

export default DashboardScreen;
