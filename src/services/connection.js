// services/connection.js
// Smart connection manager for the Afyalink mobile app.
//
// The app can reach the backend in several ways:
//   1. USB cable  - run `adb reverse tcp:8000 tcp:8000` on the PC, then the
//      phone reaches the backend at http://127.0.0.1:8000 - works with NO WiFi.
//   2. WiFi / LAN - phone and PC on the same network.
//   3. Android emulator - 10.0.2.2 loopback.
//
// The manager probes the candidates, remembers the last working one, and the
// API service retries failed requests on the next working connection.
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
    CONNECTION_MODES,
    STORAGE_KEYS,
} from '../utils/constants';

const PROBE_TIMEOUT = 4000;

let activeConnection = {
    id: 'wifi',
    label: CONNECTION_MODES[1].label,
    description: CONNECTION_MODES[1].description,
    url: CONNECTION_MODES[1].url,
};

const listeners = new Set();

const notify = () => {
    listeners.forEach((cb) => {
        try { cb(activeConnection); } catch (e) { /* ignore listener errors */ }
    });
};

/**
 * A URL is "reachable" if the server answers with ANY http response
 * (even 404/403) - only DNS/connection failures count as unreachable.
 */
async function isReachable(url) {
    try {
        await axios.get(url, { timeout: PROBE_TIMEOUT });
        return true;
    } catch (error) {
        return !!error.response;
    }
}

/**
 * Probes every known connection mode (starting with the last one that worked)
 * and switches the app to the first reachable one.
 * Concurrent callers share a single probe cycle.
 * Returns the active connection object, or null if the backend is unreachable
 * through every known mode.
 */
let probeInFlight = null;

export function findWorkingConnection() {
    if (probeInFlight) return probeInFlight;
    probeInFlight = findWorkingConnectionInternal().finally(() => {
        probeInFlight = null;
    });
    return probeInFlight;
}

async function findWorkingConnectionInternal() {
    let storedId = null;
    try {
        storedId = await AsyncStorage.getItem(STORAGE_KEYS.ACTIVE_CONNECTION);
    } catch (e) { /* ignore storage errors */ }

    // Try the previously-working connection first, then the rest in order
    const ordered = [
        ...CONNECTION_MODES.filter((c) => c.id === storedId),
        ...CONNECTION_MODES.filter((c) => c.id !== storedId),
    ];

    for (const mode of ordered) {
        if (await isReachable(mode.url)) {
            activeConnection = { ...mode };
            try {
                await AsyncStorage.setItem(STORAGE_KEYS.ACTIVE_CONNECTION, mode.id);
            } catch (e) { /* ignore */ }
            notify();
            return activeConnection;
        }
    }

    activeConnection = {
        id: 'none',
        label: 'Not Connected',
        description: 'Backend unreachable - check WiFi or USB (adb reverse)',
        url: CONNECTION_MODES[0].url,
    };
    notify();
    return null;
}

/**
 * Restores the last known working connection from storage (fast, no probing).
 * Called once at app startup.
 */
export async function restoreSavedConnection() {
    try {
        const storedId = await AsyncStorage.getItem(STORAGE_KEYS.ACTIVE_CONNECTION);
        const mode = CONNECTION_MODES.find((c) => c.id === storedId);
        if (mode) {
            activeConnection = { ...mode };
            notify();
        }
    } catch (e) { /* ignore */ }
    return activeConnection;
}

export function getActiveConnection() {
    return activeConnection;
}

export function getActiveBaseUrl() {
    return activeConnection.url;
}

export function onConnectionChange(callback) {
    listeners.add(callback);
    return () => listeners.delete(callback);
}
