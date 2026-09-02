// Server connection candidates.
// The app automatically probes these in order (remembering the last one that
// worked) so it stays connected over WiFi, a USB cable (adb reverse), or the
// Android emulator - no code change needed when switching environments.
export const API_PORT = 8000;

// Your computer's LAN IP (run `ipconfig` on Windows -> "IPv4 Address").
// Used when the phone and PC are on the same WiFi network.
// Update this if your PC's WiFi IP changes.
export const LAN_IP = '192.168.100.7';

export const CONNECTION_MODES = [
    {
        id: 'usb',
        label: 'USB Cable',
        description: 'Connected through the USB cable (adb reverse)',
        url: `http://127.0.0.1:${API_PORT}/api`,
    },
    {
        id: 'wifi',
        label: 'WiFi / LAN',
        description: `Same WiFi network as PC (${LAN_IP})`,
        url: `http://${LAN_IP}:${API_PORT}/api`,
    },
    {
        id: 'emulator',
        label: 'Android Emulator',
        description: 'Emulator loopback (10.0.2.2)',
        url: `http://10.0.2.2:${API_PORT}/api`,
    },
] as const;

// Kept for backwards compatibility - the active URL is now managed
// dynamically by services/connection.js
export const API_BASE_URL = CONNECTION_MODES[1].url;

export const STORAGE_KEYS = {
    USER_DATA: '@afyalink_user',
    AUTH_TOKEN: '@afyalink_token',
    REFRESH_TOKEN: '@afyalink_refresh',
    OFFLINE_ASSIGNMENTS: '@afyalink_offline_assignments',
    OFFLINE_DISTRIBUTIONS: '@afyalink_offline_distributions',
    ACTIVE_CONNECTION: '@afyalink_active_connection',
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