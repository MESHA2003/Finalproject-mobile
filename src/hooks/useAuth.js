import { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import AsyncStorage from '@react-native-async-storage/async-storage';

const useAuth = () => {
    const { user, token, isAuthenticated, isLoading, login, logout, checkAuthStatus } = useAuthStore();

    useEffect(() => {
        checkAuthStatus();
    }, []);

    return {
        user,
        token,
        isAuthenticated,
        isLoading,
        login,
        logout,
    };
};

export default useAuth;