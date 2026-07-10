import { create } from 'zustand';
import apiService from '../services/api';
import { getItem, setItem, removeItem } from '../utils/storage';
import { STORAGE_KEYS } from '../utils/constants';
import { User } from '../types';

interface AuthState {
    user: User | null;
    token: string | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    login: (username: string, password: string) => Promise<{ success: boolean; message?: string }>;
    logout: () => Promise<void>;
    checkAuthStatus: () => Promise<void>;
    updateProfile: (data: Partial<User>) => Promise<void>;
    refreshAuthState: () => Promise<boolean>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
    user: null,
    token: null,
    isLoading: true,
    isAuthenticated: false,

    login: async (username: string, password: string) => {
        try {
            const response = await apiService.post('/core/token/', { username, password }) as {
                access: string;
                refresh: string;
                user_id: number;
                full_name: string;
                email: string;
                phone: string;
                role: string;
            };

            if (response.access) {
                const user: User = {
                    id: response.user_id,
                    username: username,
                    full_name: response.full_name,
                    email: response.email,
                    phone: response.phone || '',
                    role: response.role,
                    status: 'Active',
                };

                await setItem(STORAGE_KEYS.AUTH_TOKEN, response.access);
                await setItem(STORAGE_KEYS.REFRESH_TOKEN, response.refresh);
                await setItem(STORAGE_KEYS.USER_DATA, user);

                set({
                    user,
                    token: response.access,
                    isAuthenticated: true,
                    isLoading: false,
                });

                return { success: true };
            }

            return { success: false, message: 'Login failed' };
        } catch (error: any) {
            console.error('Login error:', error);
            const message = error.response?.data?.detail || error.response?.data?.message || 'Invalid credentials';
            return { success: false, message };
        }
    },

    logout: async () => {
        await removeItem(STORAGE_KEYS.AUTH_TOKEN);
        await removeItem(STORAGE_KEYS.REFRESH_TOKEN);
        await removeItem(STORAGE_KEYS.USER_DATA);

        set({
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: false,
        });
    },

    checkAuthStatus: async () => {
        try {
            const token = await getItem<string>(STORAGE_KEYS.AUTH_TOKEN);
            const user = await getItem<User>(STORAGE_KEYS.USER_DATA);

            if (token && user) {
                set({
                    user,
                    token,
                    isAuthenticated: true,
                    isLoading: false,
                });
                return;
            }
            
            // No auth data found - user is not logged in
            set({
                user: null,
                token: null,
                isAuthenticated: false,
                isLoading: false,
            });
        } catch (error) {
            console.error('Check auth error:', error);
            // If we already have user/token state, don't clear on error
            const currentState = get();
            if (currentState.user && currentState.token) {
                set({ isLoading: false });
            } else {
                set({
                    user: null,
                    token: null,
                    isAuthenticated: false,
                    isLoading: false,
                });
            }
        }
    },

    refreshAuthState: async () => {
        // Re-check storage to refresh auth state (e.g., after token refresh)
        try {
            const token = await getItem<string>(STORAGE_KEYS.AUTH_TOKEN);
            const user = await getItem<User>(STORAGE_KEYS.USER_DATA);

            if (token && user) {
                set({
                    user,
                    token,
                    isAuthenticated: true,
                    isLoading: false,
                });
                return true;
            }
            return false;
        } catch {
            return false;
        }
    },

    updateProfile: async (data: Partial<User>) => {
        const { user } = get();
        if (!user) return;

        try {
            const updated = await apiService.patch('/core/profile/', data) as User;
            const updatedUser = { ...user, ...updated };
            await setItem(STORAGE_KEYS.USER_DATA, updatedUser);
            set({ user: updatedUser });
        } catch (error) {
            console.error('Update profile error:', error);
            throw error;
        }
    },
}));
