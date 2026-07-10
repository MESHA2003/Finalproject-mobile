import { Platform } from 'react-native';

// Use your computer's IP address for mobile emulator/device
export const API_BASE_URL = Platform.select({
    android: 'http://10.4.2.198:8000/api',
    ios: 'http://10.4.2.198:8000/api',
    default: 'http://localhost:8000/api',
});

export const STORAGE_KEYS = {
    USER_DATA: '@afyalink_user',
    AUTH_TOKEN: '@afyalink_token',
    REFRESH_TOKEN: '@afyalink_refresh',
    OFFLINE_ASSIGNMENTS: '@afyalink_offline_assignments',
    OFFLINE_DISTRIBUTIONS: '@afyalink_offline_distributions',
};

export const ASSIGNMENT_STATUS = {
    PENDING: 'Pending',
    IN_PROGRESS: 'InProgress',
    COMPLETED: 'Completed',
} as const;

export const ASSIGNMENT_PRIORITY = {
    HIGH: 'high',
    MEDIUM: 'medium',
    LOW: 'low',
} as const;

export const DATE_FORMAT = 'DD/MM/YYYY';
export const TIME_FORMAT = 'HH:mm';
export const DATETIME_FORMAT = 'DD/MM/YYYY HH:mm';