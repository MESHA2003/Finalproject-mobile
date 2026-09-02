import { useState, useEffect } from 'react';
import NetInfo from '@react-native-community/netinfo';

const useNetwork = () => {
    const [isConnected, setIsConnected] = useState(true);

    useEffect(() => {
        let unsubscribe = () => {};
        try {
            unsubscribe = NetInfo.addEventListener(state => {
                setIsConnected(state.isConnected !== false);
            });
        } catch (error) {
            console.error('NetInfo not available:', error);
        }
        return () => unsubscribe();
    }, []);

    return { isConnected };
};

export default useNetwork;
