import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../utils/constants';
import {
    restoreSavedConnection,
    findWorkingConnection,
    getActiveBaseUrl,
} from './connection';

class ApiService {
    constructor() {
        this.api = axios.create({
            baseURL: getActiveBaseUrl(),
            timeout: 30000,
            headers: {
                'Content-Type': 'application/json',
            },
        });

        // Restore the last known working connection (USB / WiFi / emulator)
        // as early as possible, without blocking the first requests.
        restoreSavedConnection().then((conn) => {
            this.api.defaults.baseURL = conn.url;
        });

        this.api.interceptors.request.use(
            async (config) => {
                try {
                    const token = await AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
                    if (token && config.headers) {
                        config.headers.Authorization = `Bearer ${JSON.parse(token)}`;
                    }
                } catch (e) {
                    console.error('Auth interceptor error:', e);
                }
                return config;
            },
            (error) => Promise.reject(error)
        );

        this.api.interceptors.response.use(
            (response) => response,
            async (error) => {
                const originalRequest = error.config;

                // ---- Connection failover ---------------------------------
                // A network-level error (no HTTP response at all) means the
                // current connection (WiFi, USB, ...) is down. Probe the other
                // connection modes (e.g. switch from WiFi to USB) and retry
                // the original request once on the new base URL.
                // NOTE: error.config carries the OLD baseURL captured at
                // request time - it must be overridden explicitly, otherwise
                // axios reuses the dead URL even after switching.
                if (!error.response && !originalRequest._failoverRetry) {
                    originalRequest._failoverRetry = true;
                    console.warn('Connection failed on:', this.api.defaults.baseURL, '- probing other connections...');
                    const working = await findWorkingConnection();
                    if (working) {
                        console.warn('Switched connection to:', working.label, working.url);
                        this.api.defaults.baseURL = working.url;
                        originalRequest.baseURL = working.url;
                        return this.api(originalRequest);
                    }
                }

                if (error.response?.status === 401 && !originalRequest._retry) {
                    originalRequest._retry = true;
                    // Make sure the retry uses the CURRENT connection, not the
                    // one captured when the request was first made
                    originalRequest.baseURL = this.api.defaults.baseURL;
                    try {
                        const refreshTokenStr = await AsyncStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
                        if (refreshTokenStr) {
                            const refreshToken = JSON.parse(refreshTokenStr);
                            const response = await axios.post(
                                `${getActiveBaseUrl()}/core/token/refresh/`,
                                { refresh: refreshToken }
                            );
                            if (response.data.access) {
                                await AsyncStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, JSON.stringify(response.data.access));
                                originalRequest.headers.Authorization = `Bearer ${response.data.access}`;
                                return this.api(originalRequest);
                            }
                        }
                    } catch (refreshError) {
                        try {
                            await AsyncStorage.multiRemove([
                                STORAGE_KEYS.AUTH_TOKEN,
                                STORAGE_KEYS.REFRESH_TOKEN,
                                STORAGE_KEYS.USER_DATA,
                            ]);
                        } catch (e) {
                            console.error('Error clearing storage after refresh failure:', e);
                        }
                        // Ensure the app auth state is updated so navigation returns to Login reliably
                        // Lazy require to break the circular dependency: authStore -> api -> authStore
                        try {
                            const { useAuthStore } = require('../store/authStore');
                            const { logout } = useAuthStore.getState();
                            if (typeof logout === 'function') await logout();
                        } catch (e) {
                            console.error('Error invoking logout after token refresh failure:', e);
                        }
                    }
                }
                return Promise.reject(error);
            }
        );
    }

    getBaseUrl() {
        return this.api.defaults.baseURL;
    }

    async get(url, config) {
        const response = await this.api.get(url, config);
        return response.data;
    }

    async post(url, data, config) {
        const response = await this.api.post(url, data, config);
        return response.data;
    }

    async put(url, data, config) {
        const response = await this.api.put(url, data, config);
        return response.data;
    }

    async patch(url, data, config) {
        const response = await this.api.patch(url, data, config);
        return response.data;
    }

    async delete(url, config) {
        const response = await this.api.delete(url, config);
        return response.data;
    }
}

export const apiService = new ApiService();
export const distributionService = {
    recordDistribution: async (data) => {
        return apiService.post('/distribution/distributions/', {
            assignment: data.assignmentId,
            inventory_item: data.itemId,
            quantity: data.quantity,
            notes: data.notes || '',
            distribution_date: new Date().toISOString(),
        });
    },
    addBeneficiary: async (distributionId, data) => {
        return apiService.post(`/distribution/distributions/${distributionId}/add-beneficiary/`, {
            first_name: data.first_name,
            last_name: data.last_name,
            age: data.age || 0,
            quantity: data.quantity || 1,
            gender: data.gender || 'Female',
            phone: data.phone || '',
            notes: '',
        });
    },
    getMyAssignments: async () => {
        return apiService.get('/distribution/my-assignments/');
    },
    getMyInventory: async () => {
        return apiService.get('/distribution/my-inventory/');
    },
    getMyDistributions: async () => {
        return apiService.get('/distribution/my-distributions/');
    },
    getCampaignItems: async (campaignId) => {
        return apiService.get(`/distribution/campaign-items/?campaign=${campaignId}`);
    },
    startAssignment: async (assignmentId) => {
        return apiService.post(`/distribution/assignments/${assignmentId}/start/`);
    },
    completeAssignment: async (assignmentId) => {
        return apiService.post(`/distribution/assignments/${assignmentId}/complete/`);
    },
};

export const authService = {
    changePassword: async (oldPassword, newPassword) => {
        return apiService.post('/core/change-password/', {
            old_password: oldPassword,
            new_password: newPassword
        });
    },
    getPasswordChangeLogs: async () => {
        return apiService.get('/core/password-change-logs/');
    },
};

export default apiService;