import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { useAuthStore } from '../store/authStore';
import { authService } from '../services/api';
import { colors } from '../utils/colors';
import Icon from '@expo/vector-icons/MaterialIcons';

const ChangePasswordScreen = ({ navigation }) => {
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
            const result = await authService.changePassword(currentPassword, newPassword);
            Alert.alert(
                'Success',
                'Password changed successfully! You will need to login again.',
                [
                    {
                        text: 'OK',
                        onPress: async () => {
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

    return (
        <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
            <View style={styles.header}>
                <Icon name="lock-outline" size={50} color={colors.primary} />
                <Text style={styles.title}>Change Password</Text>
                <Text style={styles.subtitle}>Update your account password</Text>
            </View>

            <View style={styles.form}>
                <View style={styles.inputContainer}>
                    <Text style={styles.label}>Current Password</Text>
                    <View style={styles.inputWrapper}>
                        <Icon name="lock" size={20} color={colors.gray} style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="Enter current password"
                            value={currentPassword}
                            onChangeText={setCurrentPassword}
                            secureTextEntry={!showCurrent}
                            editable={!loading}
                        />
                        <TouchableOpacity onPress={() => setShowCurrent(!showCurrent)}>
                            <Icon name={showCurrent ? 'visibility-off' : 'visibility'} size={20} color={colors.gray} />
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={styles.inputContainer}>
                    <Text style={styles.label}>New Password</Text>
                    <View style={styles.inputWrapper}>
                        <Icon name="lock-outline" size={20} color={colors.gray} style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="Enter new password"
                            value={newPassword}
                            onChangeText={setNewPassword}
                            secureTextEntry={!showNew}
                            editable={!loading}
                        />
                        <TouchableOpacity onPress={() => setShowNew(!showNew)}>
                            <Icon name={showNew ? 'visibility-off' : 'visibility'} size={20} color={colors.gray} />
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={styles.inputContainer}>
                    <Text style={styles.label}>Confirm New Password</Text>
                    <View style={styles.inputWrapper}>
                        <Icon name="lock-outline" size={20} color={colors.gray} style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="Confirm new password"
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                            secureTextEntry={!showConfirm}
                            editable={!loading}
                        />
                        <TouchableOpacity onPress={() => setShowConfirm(!showConfirm)}>
                            <Icon name={showConfirm ? 'visibility-off' : 'visibility'} size={20} color={colors.gray} />
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={styles.rules}>
                    <Text style={styles.rulesTitle}>Password Requirements:</Text>
                    <Text style={styles.ruleItem}>• At least 8 characters long</Text>
                    <Text style={styles.ruleItem}>• At least one uppercase letter</Text>
                    <Text style={styles.ruleItem}>• At least one lowercase letter</Text>
                    <Text style={styles.ruleItem}>• At least one number</Text>
                    <Text style={styles.ruleItem}>• At least one special character</Text>
                </View>

                <TouchableOpacity
                    style={[styles.button, loading && styles.buttonDisabled]}
                    onPress={handleChangePassword}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color={colors.white} />
                    ) : (
                        <>
                            <Icon name="save" size={20} color={colors.white} />
                            <Text style={styles.buttonText}>Update Password</Text>
                        </>
                    )}
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.cancelButton}
                    onPress={() => navigation.goBack()}
                >
                    <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    header: {
        alignItems: 'center',
        paddingTop: 30,
        paddingBottom: 20,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: colors.textPrimary,
        marginTop: 10,
    },
    subtitle: {
        fontSize: 14,
        color: colors.textSecondary,
        marginTop: 4,
    },
    form: {
        padding: 20,
    },
    inputContainer: {
        marginBottom: 16,
    },
    label: {
        fontSize: 14,
        fontWeight: '500',
        color: colors.textPrimary,
        marginBottom: 8,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.grayLight,
        borderRadius: 8,
        paddingHorizontal: 12,
        backgroundColor: colors.white,
    },
    inputIcon: {
        marginRight: 8,
    },
    input: {
        flex: 1,
        paddingVertical: 12,
        fontSize: 16,
    },
    rules: {
        backgroundColor: colors.white,
        padding: 16,
        borderRadius: 8,
        marginBottom: 20,
        borderLeftWidth: 3,
        borderLeftColor: colors.primary,
    },
    rulesTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.textPrimary,
        marginBottom: 8,
    },
    ruleItem: {
        fontSize: 12,
        color: colors.textSecondary,
        marginBottom: 4,
    },
    button: {
        flexDirection: 'row',
        backgroundColor: colors.primary,
        padding: 16,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
    },
    buttonDisabled: {
        backgroundColor: colors.gray,
    },
    buttonText: {
        color: colors.white,
        fontSize: 16,
        fontWeight: '600',
    },
    cancelButton: {
        padding: 16,
        alignItems: 'center',
        marginTop: 8,
    },
    cancelText: {
        color: colors.textSecondary,
        fontSize: 14,
    },
});

export default ChangePasswordScreen;