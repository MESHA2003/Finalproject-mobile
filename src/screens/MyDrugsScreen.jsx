// screens/MyDrugsScreen.jsx
import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    RefreshControl,
    ActivityIndicator,
    Alert,
} from 'react-native';
import Icon from '@expo/vector-icons/MaterialIcons';
import { colors } from '../utils/colors';
import { distributionService } from '../services/api';

const MyDrugsScreen = () => {
    const [drugs, setDrugs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        fetchDrugs();
    }, []);

    const fetchDrugs = async () => {
        try {
            const response = await distributionService.getMyInventory();
            setDrugs(response.results || []);
        } catch (error) {
            console.error('Fetch my drugs error:', error);
            Alert.alert('Error', 'Failed to load your assigned drugs');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        fetchDrugs();
    };

    if (loading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    return (
        <ScrollView
            style={styles.container}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
            <View style={styles.notice}>
                <Icon name="lock" size={16} color={colors.gray} />
                <Text style={styles.noticeText}>
                    Read-only — quantities decrease automatically as you record distributions.
                </Text>
            </View>

            {drugs.length === 0 ? (
                <View style={styles.empty}>
                    <Icon name="medication" size={56} color="#ccc" />
                    <Text style={styles.emptyTitle}>No drugs assigned yet</Text>
                    <Text style={styles.emptyText}>
                        Your supervisor has not assigned any drugs to you. Once they do, they will appear here.
                    </Text>
                </View>
            ) : (
                drugs.map((drug) => (
                    <View key={drug.id} style={styles.card}>
                        <View style={styles.cardHeader}>
                            <Icon name="medication" size={22} color={colors.primary} />
                            <Text style={styles.drugName}>{drug.item_name}</Text>
                            <View style={styles.qtyBadge}>
                                <Text style={styles.qtyText}>
                                    {drug.quantity_on_hand} {drug.unit || ''}
                                </Text>
                            </View>
                        </View>
                        {drug.batch_number ? (
                            <Text style={styles.detail}>Batch: {drug.batch_number}</Text>
                        ) : null}
                        {drug.manufacturer ? (
                            <Text style={styles.detail}>Manufacturer: {drug.manufacturer}</Text>
                        ) : null}
                        {drug.expiry_date ? (
                            <Text
                                style={[
                                    styles.detail,
                                    new Date(drug.expiry_date) <= new Date() && styles.expired,
                                ]}
                            >
                                Expires: {drug.expiry_date}
                                {new Date(drug.expiry_date) <= new Date() ? ' (EXPIRED)' : ''}
                            </Text>
                        ) : null}
                    </View>
                ))
            )}
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    notice: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#e3f2fd',
        margin: 12,
        padding: 10,
        borderRadius: 8,
        gap: 8,
    },
    noticeText: {
        flex: 1,
        fontSize: 12,
        color: colors.gray,
    },
    empty: {
        alignItems: 'center',
        padding: 40,
    },
    emptyTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.gray,
        marginTop: 12,
    },
    emptyText: {
        fontSize: 13,
        color: colors.gray,
        textAlign: 'center',
        marginTop: 6,
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 14,
        marginHorizontal: 12,
        marginBottom: 10,
        elevation: 2,
        shadowColor: '#000',
        shadowOpacity: 0.06,
        shadowRadius: 4,
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 6,
        gap: 8,
    },
    drugName: {
        flex: 1,
        fontSize: 15,
        fontWeight: 'bold',
        color: '#1a1a2e',
    },
    qtyBadge: {
        backgroundColor: '#e8f5e9',
        borderRadius: 12,
        paddingHorizontal: 10,
        paddingVertical: 4,
    },
    qtyText: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#2e7d32',
    },
    detail: {
        fontSize: 12,
        color: colors.gray,
        marginLeft: 30,
    },
    expired: {
        color: '#d32f2f',
        fontWeight: 'bold',
    },
});

export default MyDrugsScreen;
