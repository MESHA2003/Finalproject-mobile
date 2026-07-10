import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Modal,
    Alert,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
} from 'react-native';
import { authService } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { colors } from '../utils/colors';
import Icon from '@expo/vector-icons/MaterialIcons';

const ChangePasswordModal = ({ visible, onClose }) => {
    const { logout } = useAuthStore();
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const validatePassword = (password) => {
        if (password.length < 8) return 'Password must be at least 8 characters';
        if (!/[A-Z]/.test(password)) return 'Must contain at least one uppercase letter';
        if (!/[a-z]/.test(password)) return 'Must contain at least one lowercase letter';
        if (!/\d/.test(password)) return 'Must contain at least one number';
        if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) return 'Must contain at least one special character';
        return null;
    };

    const handleChangePassword = async () => {
        if (!currentPassword || !newPassword || !confirmPassword) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        if (newPassword !== confirmPassword) {
            Alert.alert('Error', 'New passwords do not match');
            return;
        }

        if (currentPassword === newPassword) {
            Alert.alert('Error', 'New password must be different from current password');
            return;
        }

        const validationError = validatePassword(newPassword);
        if (validationError) {
            Alert.alert('Weak Password', validationError);
            return;
        }

        setLoading(true);
        try {
            await authService.changePassword(currentPassword, newPassword);
            Alert.alert(
                'Success',
                'Password changed successfully! You will need to login again.',
                [
                    {
                        text: 'OK',
                        onPress: async () => {
                            resetFields();
                            onClose();
                            await logout();
                        }
                    }
                ]
            );
        } catch (error) {
            const message = error.response?.data?.error || error.message || 'Failed to change password';
            Alert.alert('Error', message);
        } finally {
            setLoading(false);
        }
    };

    const resetFields = () => {
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
    };

    const handleClose = () => {
        resetFields();
        onClose();
    };

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent={true}
            onRequestClose={handleClose}
        >
            <TouchableOpacity
                style={styles.overlay}
                activeOpacity={1}
                onPress={handleClose}
            >
                <View />
            </TouchableOpacity>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.modalContainer}
            >
                <View style={styles.handle} />
                <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                    {/* Header */}
                    <View style={styles.header}>
                        <View style={styles.iconCircle}>
                            <Icon name="lock-outline" size={28} color={colors.white} />
                        </View>
                        <Text style={styles.modalTitle}>Change Password</Text>
                        <Text style={styles.modalSubtitle}>Update your account password</Text>
                    </View>

                    {/* Current Password */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Current Password</Text>
                        <View style={styles.inputWrapper}>
                            <View style={styles.inputIconContainer}>
                                <Icon name="lock" size={20} color={colors.primary} />
                            </View>
                            <TextInput
                                style={styles.input}
                                placeholder="Enter current password"
                                placeholderTextColor={colors.gray}
                                value={currentPassword}
                                onChangeText={setCurrentPassword}
                                secureTextEntry={!showCurrent}
                                editable={!loading}
                            />
                            <TouchableOpacity
                                style={styles.eyeButton}
                                onPress={() => setShowCurrent(!showCurrent)}
                            >
                                <Icon
                                    name={showCurrent ? 'visibility' : 'visibility-off'}
                                    size={22}
                                    color={colors.gray}
                                />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* New Password */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>New Password</Text>
                        <View style={styles.inputWrapper}>
                            <View style={styles.inputIconContainer}>
                                <Icon name="lock-outline" size={20} color={colors.primary} />
                            </View>
                            <TextInput
                                style={styles.input}
                                placeholder="Enter new password"
                                placeholderTextColor={colors.gray}
                                value={newPassword}
                                onChangeText={setNewPassword}
                                secureTextEntry={!showNew}
                                editable={!loading}
                            />
                            <TouchableOpacity
                                style={styles.eyeButton}
                                onPress={() => setShowNew(!showNew)}
                            >
                                <Icon
                                    name={showNew ? 'visibility' : 'visibility-off'}
                                    size={22}
                                    color={colors.gray}
                                />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Confirm Password */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Confirm New Password</Text>
                        <View style={styles.inputWrapper}>
                            <View style={styles.inputIconContainer}>
                                <Icon name="lock-outline" size={20} color={colors.primary} />
                            </View>
                            <TextInput
                                style={styles.input}
                                placeholder="Confirm new password"
                                placeholderTextColor={colors.gray}
                                value={confirmPassword}
                                onChangeText={setConfirmPassword}
                                secureTextEntry={!showConfirm}
                                editable={!loading}
                            />
                            <TouchableOpacity
                                style={styles.eyeButton}
                                onPress={() => setShowConfirm(!showConfirm)}
                            >
                                <Icon
                                    name={showConfirm ? 'visibility' : 'visibility-off'}
                                    size={22}
                                    color={colors.gray}
                                />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Password Requirements */}
                    <View style={styles.rulesContainer}>
                        <Icon name="info-outline" size={16} color={colors.primary} />
                        <Text style={styles.rulesText}>
                            Password must be at least 8 characters with uppercase, lowercase, number & special character
                        </Text>
                    </View>

                    {/* Buttons */}
                    <View style={styles.buttonRow}>
                        <TouchableOpacity
                            style={styles.cancelBtn}
                            onPress={handleClose}
                            disabled={loading}
                        >
                            <Icon name="close" size={20} color={colors.textSecondary} />
                            <Text style={styles.cancelText}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
                            onPress={handleChangePassword}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator color={colors.white} size="small" />
                            ) : (
                                <>
                                    <Icon name="save" size={20} color={colors.white} />
                                    <Text style={styles.submitText}>Update Password</Text>
                                </>
                            )}
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.55)',
    },
    modalContainer: {
        backgroundColor: colors.white,
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        paddingHorizontal: 24,
        paddingTop: 12,
        paddingBottom: 30,
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        maxHeight: '80%',
    },
    handle: {
        width: 44,
        height: 5,
        backgroundColor: colors.grayLight,
        borderRadius: 3,
        alignSelf: 'center',
        marginBottom: 8,
    },
    header: {
        alignItems: 'center',
        marginBottom: 24,
        marginTop: 8,
    },
    iconCircle: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
        elevation: 6,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: colors.textPrimary,
        marginBottom: 4,
    },
    modalSubtitle: {
        fontSize: 13,
        color: colors.textSecondary,
    },
    inputGroup: {
        marginBottom: 14,
    },
    label: {
        fontSize: 13,
        fontWeight: '600',
        color: colors.textPrimary,
        marginBottom: 6,
        marginLeft: 2,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1.5,
        borderColor: colors.grayLight,
        borderRadius: 12,
        backgroundColor: colors.background,
        overflow: 'hidden',
    },
    inputIconContainer: {
        width: 44,
        height: 48,
        justifyContent: 'center',
        alignItems: 'center',
        borderRightWidth: 1,
        borderRightColor: colors.grayLight,
        backgroundColor: colors.white,
    },
    input: {
        flex: 1,
        height: 48,
        paddingHorizontal: 12,
        fontSize: 15,
        color: colors.textPrimary,
    },
    eyeButton: {
        paddingHorizontal: 12,
        height: 48,
        justifyContent: 'center',
    },
    rulesContainer: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 8,
        backgroundColor: '#E8F4FD',
        padding: 14,
        borderRadius: 10,
        marginTop: 4,
        marginBottom: 20,
        borderLeftWidth: 3,
        borderLeftColor: colors.primary,
    },
    rulesText: {
        fontSize: 12,
        color: colors.primary,
        flex: 1,
        lineHeight: 18,
    },
    buttonRow: {
        flexDirection: 'row',
        gap: 12,
    },
    cancelBtn: {
        flex: 1,
        flexDirection: 'row',
        height: 50,
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: colors.grayLight,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 6,
        backgroundColor: colors.white,
    },
    cancelText: {
        fontSize: 15,
        fontWeight: '600',
        color: colors.textSecondary,
    },
    submitBtn: {
        flex: 1.5,
        flexDirection: 'row',
        height: 50,
        borderRadius: 12,
        backgroundColor: colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 4,
    },
    submitBtnDisabled: {
        backgroundColor: colors.gray,
        shadowOpacity: 0,
        elevation: 0,
    },
    submitText: {
        fontSize: 15,
        fontWeight: '700',
        color: colors.white,
    },
});

export default ChangePasswordModal;