import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { useAuthStore } from '../store/authStore';
import { authService } from '../services/api';
import { getActiveConnection, findWorkingConnection, onConnectionChange } from '../services/connection';
import { colors } from '../utils/colors';
import Icon from '@expo/vector-icons/MaterialIcons';
import { formatDateTime } from '../utils/helpers';
import ChangePasswordModal from '../components/ChangePasswordModal';

const ProfileScreen = ({ navigation }) => {
    const { user, logout } = useAuthStore();
    const [passwordChangeLogs, setPasswordChangeLogs] = useState([]);
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [connection, setConnection] = useState(getActiveConnection());
    const [reconnecting, setReconnecting] = useState(false);

    useEffect(() => {
        loadPasswordChangeLogs();
        const unsubscribe = onConnectionChange((conn) => setConnection(conn));
        return unsubscribe;
    }, []);

    const handleReconnect = async () => {
        setReconnecting(true);
        try {
            const found = await findWorkingConnection();
            if (found) {
                Alert.alert('Connected', `Connected via ${found.label}`);
            } else {
                Alert.alert(
                    'Not Connected',
                    'Could not reach the backend.\n\n• Connect the USB cable and run usb_connect.bat on the PC, or\n• Join the same WiFi network as the PC.'
                );
            }
        } finally {
            setReconnecting(false);
        }
    };

    const loadPasswordChangeLogs = async () => {
        try {
            const result = await authService.getPasswordChangeLogs();
            setPasswordChangeLogs(result.results || []);
        } catch (error) {
            console.error('Error loading password change logs:', error);
        }
    };

    const handleLogout = () => {
        Alert.alert('Logout', 'Are you sure you want to logout?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Logout',
                style: 'destructive',
                onPress: async () => { await logout(); }
            }
        ]);
    };

    const ProfileItem = ({ icon, label, value }) => (
        <View style={styles.profileItem}>
            <Icon name={icon} size={20} color={colors.primary} style={styles.profileIcon} />
            <View style={styles.profileItemContent}>
                <Text style={styles.profileItemLabel}>{label}</Text>
                <Text style={styles.profileItemValue}>{value || 'N/A'}</Text>
            </View>
        </View>
    );

    const lastPasswordChange = passwordChangeLogs.length > 0 ? passwordChangeLogs[0] : null;

    return (
        <View style={styles.container}>
            <ScrollView>
                <View style={styles.headerCard}>
                    <View style={styles.avatar}>
                        <Icon name="person" size={50} color={colors.white} />
                    </View>
                    <Text style={styles.name}>{user?.full_name || user?.username || 'Field Officer'}</Text>
                    <Text style={styles.role}>{user?.role === 'FieldOfficer' ? 'Field Officer' : user?.role}</Text>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Account Information</Text>
                    <ProfileItem icon="person" label="Full Name" value={user?.full_name} />
                    <ProfileItem icon="email" label="Email" value={user?.email} />
                    <ProfileItem icon="phone" label="Phone" value={user?.phone} />
                    <ProfileItem icon="badge" label="Username" value={user?.username} />
                    <ProfileItem icon="verified-user" label="Role" value={user?.role === 'FieldOfficer' ? 'Field Officer' : user?.role} />
                    <ProfileItem icon="check-circle" label="Status" value={user?.status} />
                </View>

                {/* Connection Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Connection</Text>
                    <View style={styles.connectionRow}>
                        <Icon
                            name={connection.id === 'none' ? 'cloud-off' : 'sync'}
                            size={20}
                            color={connection.id === 'none' ? colors.danger : '#2e7d32'}
                            style={styles.profileIcon}
                        />
                        <View style={styles.profileItemContent}>
                            <Text style={styles.profileItemLabel}>Active Connection</Text>
                            <Text style={styles.profileItemValue}>{connection.label}</Text>
                            <Text style={styles.connectionDesc}>{connection.description}</Text>
                        </View>
                        <TouchableOpacity
                            style={styles.reconnectButton}
                            onPress={handleReconnect}
                            disabled={reconnecting}
                        >
                            {reconnecting ? (
                                <ActivityIndicator size="small" color={colors.primary} />
                            ) : (
                                <Icon name="refresh" size={20} color={colors.primary} />
                            )}
                        </TouchableOpacity>
                    </View>
                    <Text style={styles.connectionHint}>
                        No WiFi? Connect the phone by USB cable and run usb_connect.bat on the PC — the app switches to USB automatically.
                    </Text>
                </View>

                {/* Password Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Password</Text>

                    <TouchableOpacity
                        style={styles.menuItem}
                        onPress={() => setShowPasswordModal(true)}
                    >
                        <View style={styles.menuItemLeft}>
                            <Icon name="lock-outline" size={22} color={colors.primary} />
                            <View style={styles.menuItemText}>
                                <Text style={styles.menuItemLabel}>Change Password</Text>
                                <Text style={styles.menuItemDescription}>
                                    Update your account password
                                </Text>
                            </View>
                        </View>
                        <Icon name="chevron-right" size={24} color={colors.gray} />
                    </TouchableOpacity>

                    {lastPasswordChange && (
                        <View style={styles.lastChangeContainer}>
                            <Icon name="history" size={16} color={colors.textSecondary} />
                            <Text style={styles.lastChangeText}>
                                Last changed: {formatDateTime(lastPasswordChange.changed_at)}
                            </Text>
                        </View>
                    )}

                    {passwordChangeLogs.length > 0 && (
                        <>
                            <Text style={styles.recentChangesTitle}>Recent Password Changes</Text>
                            {passwordChangeLogs.slice(0, 3).map((log, index) => (
                                <View key={log.id || index} style={styles.changeLogItem}>
                                    <Icon name="check-circle" size={14} color={colors.success} />
                                    <View style={styles.changeLogContent}>
                                        <Text style={styles.changeLogText}>
                                            Changed by {log.changed_by_name || log.changed_by_full_name || log.changed_by_name}
                                        </Text>
                                        <Text style={styles.changeLogDate}>
                                            {formatDateTime(log.changed_at)}
                                        </Text>
                                    </View>
                                </View>
                            ))}
                        </>
                    )}
                </View>

                <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                    <Icon name="logout" size={20} color={colors.white} />
                    <Text style={styles.logoutText}>Logout</Text>
                </TouchableOpacity>

                <Text style={styles.version}>AfyaLink Field Officer v1.0.0</Text>
            </ScrollView>

            {/* Password Change Modal */}
            <ChangePasswordModal
                visible={showPasswordModal}
                onClose={() => setShowPasswordModal(false)}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    headerCard: {
        backgroundColor: colors.primary,
        padding: 30,
        alignItems: 'center',
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    avatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    name: {
        fontSize: 22,
        fontWeight: 'bold',
        color: colors.white,
    },
    role: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.8)',
        marginTop: 4,
    },
    section: {
        backgroundColor: colors.white,
        margin: 16,
        marginBottom: 0,
        borderRadius: 12,
        padding: 16,
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.textPrimary,
        marginBottom: 16,
    },
    profileItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: colors.grayLight,
    },
    profileIcon: {
        marginRight: 12,
    },
    profileItemContent: {
        flex: 1,
    },
    profileItemLabel: {
        fontSize: 12,
        color: colors.textSecondary,
    },
    profileItemValue: {
        fontSize: 16,
        color: colors.textPrimary,
        marginTop: 2,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 14,
        paddingHorizontal: 12,
        backgroundColor: colors.background,
        borderRadius: 10,
        marginBottom: 12,
    },
    menuItemLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    menuItemText: {
        marginLeft: 12,
        flex: 1,
    },
    menuItemLabel: {
        fontSize: 16,
        fontWeight: '500',
        color: colors.textPrimary,
    },
    menuItemDescription: {
        fontSize: 12,
        color: colors.textSecondary,
        marginTop: 2,
    },
    lastChangeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingVertical: 8,
        paddingHorizontal: 12,
        backgroundColor: colors.background,
        borderRadius: 8,
        marginTop: 4,
    },
    lastChangeText: {
        fontSize: 12,
        color: colors.textSecondary,
        flex: 1,
    },
    recentChangesTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.textPrimary,
        marginTop: 16,
        marginBottom: 8,
    },
    changeLogItem: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 8,
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: colors.grayLight,
    },
    changeLogContent: {
        flex: 1,
    },
    changeLogText: {
        fontSize: 13,
        color: colors.textPrimary,
    },
    changeLogDate: {
        fontSize: 11,
        color: colors.textSecondary,
        marginTop: 2,
    },
    logoutButton: {
        flexDirection: 'row',
        backgroundColor: colors.danger,
        margin: 16,
        padding: 16,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    logoutText: {
        color: colors.white,
        fontSize: 16,
        fontWeight: '600',
        marginLeft: 8,
    },
    version: {
        textAlign: 'center',
        color: colors.gray,
        marginBottom: 30,
        fontSize: 12,
    },
    connectionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 8,
    },
    connectionDesc: {
        fontSize: 11,
        color: colors.gray,
        marginTop: 2,
    },
    reconnectButton: {
        padding: 10,
        borderRadius: 20,
        backgroundColor: colors.background,
    },
    connectionHint: {
        fontSize: 11,
        color: colors.gray,
        marginTop: 10,
        fontStyle: 'italic',
    },
});

export default ProfileScreen;
