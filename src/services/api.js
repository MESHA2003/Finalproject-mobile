import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = 'https://blue-houses-lead.loca.lt/api';

const STORAGE_KEYS = {
    AUTH_TOKEN: '@afyalink_token',
    REFRESH_TOKEN: '@afyalink_refresh',
    USER_DATA: '@afyalink_user',
};

class ApiService {
    constructor() {
        this.api = axios.create({
            baseURL: API_BASE_URL,
            timeout: 30000,
            headers: {
                'Content-Type': 'application/json',
            },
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
                if (error.response?.status === 401 && !originalRequest._retry) {
                    originalRequest._retry = true;
                    try {
                        const refreshTokenStr = await AsyncStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
                        if (refreshTokenStr) {
                            const refreshToken = JSON.parse(refreshTokenStr);
                            const response = await axios.post(
                                `${API_BASE_URL}/core/token/refresh/`,
                                { refresh: refreshToken }
                            );
                            if (response.data.access) {
                                await AsyncStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, JSON.stringify(response.data.access));
                                originalRequest.headers.Authorization = `Bearer ${response.data.access}`;
                                return this.api(originalRequest);
                            }
                        }
                    } catch (refreshError) {
                        await AsyncStorage.multiRemove([
                            STORAGE_KEYS.AUTH_TOKEN,
                            STORAGE_KEYS.REFRESH_TOKEN,
                            STORAGE_KEYS.USER_DATA,
                        ]);
                        // Force reload app to reset auth state
                        // This triggers the authStore to re-check on next render
                        if (typeof globalThis !== 'undefined') {
                            // This will trigger checkAuthStatus on next app state change
                        }
                    }
                }
                return Promise.reject(error);
            }
        );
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
            latitude: data.latitude,
            longitude: data.longitude,
        });
    },
    addBeneficiary: async (distributionId, data) => {
        return apiService.post(`/distribution/distributions/${distributionId}/add-beneficiary/`, {
            first_name: data.first_name,
            last_name: data.last_name,
            age: data.age || 0,
            gender: data.gender || 'Female',
            phone: data.phone || '',
            notes: '',
        });
    },
    getMyAssignments: async () => {
        return apiService.get('/distribution/my-assignments/');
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
