import React from 'react';
import { View, Text, Modal, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { colors } from '../utils/colors';

const BottomSheet = ({ visible, onClose, title, children }) => (
    <Modal
        visible={visible}
        animationType="slide"
        transparent={true}
        onRequestClose={onClose}
    >
        <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
            <View />
        </TouchableOpacity>
        <View style={styles.container}>
            <View style={styles.handle} />
            {title && <Text style={styles.title}>{title}</Text>}
            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {children}
            </ScrollView>
        </View>
    </Modal>
);

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    container: {
        backgroundColor: colors.white,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 20,
        maxHeight: '80%',
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
    },
    handle: {
        width: 40,
        height: 4,
        backgroundColor: colors.grayLight,
        borderRadius: 2,
        alignSelf: 'center',
        marginBottom: 16,
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        color: colors.textPrimary,
        marginBottom: 16,
        textAlign: 'center',
    },
    content: {
        flexGrow: 0,
    },
});

export default BottomSheet;