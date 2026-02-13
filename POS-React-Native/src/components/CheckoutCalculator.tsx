import React, { useState, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, TextInput, Button, Card, Modal, IconButton, Divider, List } from 'react-native-paper';
import { ScrollView } from 'react-native';
import { Theme } from '../constants/theme';

interface CheckoutCalculatorProps {
    visible: boolean;
    total: number;
    items: any[];
    onDismiss: () => void;
    onConfirm: (amountPaid: number) => void;
    onUpdateQuantity: (id: number, quantity: number) => void;
    onRemoveItem: (id: number) => void;
    onScanMore: () => void;
}

export default function CheckoutCalculator({
    visible,
    total,
    items,
    onDismiss,
    onConfirm,
    onUpdateQuantity,
    onRemoveItem,
    onScanMore
}: CheckoutCalculatorProps) {
    const [amountPaid, setAmountPaid] = useState('');
    const [change, setChange] = useState(0);

    useEffect(() => {
        if (visible) {
            setAmountPaid('');
            setChange(0);
        }
    }, [visible]);

    const handleAmountChange = (text: string) => {
        setAmountPaid(text);
        const paid = parseFloat(text);
        if (!isNaN(paid)) {
            setChange(paid - total);
        } else {
            setChange(-total);
        }
    };

    return (
        <Modal visible={visible} onDismiss={onDismiss} contentContainerStyle={styles.modal}>
            <Card style={styles.card}>
                <Card.Title title="Current Sale" titleStyle={styles.cardTitle} />
                <Card.Content>
                    <View style={styles.itemsContainer}>
                        <ScrollView style={{ maxHeight: 250 }}>
                            {items.map((item) => (
                                <View key={item.id} style={styles.cartItem}>
                                    <View style={{ flex: 1 }}>
                                        <Text variant="bodyLarge" numberOfLines={1}>{item.name}</Text>
                                        <Text variant="bodySmall" style={{ color: Theme.colors.textSecondary }}>
                                            ${(item.price || 0).toFixed(2)} x {item.quantity}
                                        </Text>
                                    </View>
                                    <View style={styles.cartActions}>
                                        <IconButton icon="minus-circle-outline" size={24} onPress={() => onUpdateQuantity(item.id, item.quantity - 1)} />
                                        <Text style={styles.qtyText}>{item.quantity}</Text>
                                        <IconButton icon="plus-circle-outline" size={24} onPress={() => onUpdateQuantity(item.id, item.quantity + 1)} />
                                        <IconButton icon="trash-can-outline" iconColor={Theme.colors.error} size={24} onPress={() => onRemoveItem(item.id)} />
                                    </View>
                                </View>
                            ))}
                            {items.length === 0 && (
                                <Text style={styles.emptyText}>Empty cart</Text>
                            )}
                        </ScrollView>
                    </View>

                    <Divider style={styles.divider} />

                    <View style={styles.row}>
                        <Text variant="titleSmall">Total Amount:</Text>
                        <Text variant="titleLarge" style={styles.totalText}>${total.toFixed(2)}</Text>
                    </View>

                    <TextInput
                        label="Amount Paid"
                        value={amountPaid}
                        onChangeText={handleAmountChange}
                        keyboardType="numeric"
                        mode="outlined"
                        style={styles.input}
                        placeholder="0.00"
                        left={<TextInput.Affix text="$" />}
                    />

                    <View style={[styles.row, { marginTop: 15 }]}>
                        <Text variant="titleSmall">Change Due:</Text>
                        <Text variant="headlineSmall" style={[styles.changeText, { color: change >= 0 ? '#10b981' : '#ef4444' }]}>
                            ${Math.max(0, change).toFixed(2)}
                        </Text>
                    </View>

                    {change < 0 && amountPaid !== '' && (
                        <Text style={styles.errorText}>Missing: ${Math.abs(change).toFixed(2)}</Text>
                    )}
                </Card.Content>
                <Card.Actions style={styles.actions}>
                    <Button mode="outlined" onPress={onDismiss}>Close</Button>
                    <Button mode="contained-tonal" onPress={onScanMore} icon="barcode-scan">Scan More</Button>
                    <Button
                        mode="contained"
                        onPress={() => onConfirm(parseFloat(amountPaid))}
                        disabled={parseFloat(amountPaid) < total || isNaN(parseFloat(amountPaid))}
                    >
                        Finish
                    </Button>
                </Card.Actions>
            </Card>
        </Modal>
    );
}

const styles = StyleSheet.create({
    modal: {
        padding: 10,
        backgroundColor: 'rgba(0,0,0,0.5)',
        flex: 1,
        justifyContent: 'center',
    },
    card: {
        margin: 10,
        borderRadius: 16,
        backgroundColor: 'white',
        overflow: 'hidden',
    },
    cardTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    itemsContainer: {
        marginBottom: 10,
    },
    cartItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 8,
        borderBottomWidth: 0.5,
        borderBottomColor: '#eee',
    },
    cartActions: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    qtyText: {
        fontSize: 16,
        fontWeight: 'bold',
        minWidth: 24,
        textAlign: 'center',
    },
    emptyText: {
        textAlign: 'center',
        padding: 20,
        color: '#999',
    },
    divider: {
        marginVertical: 12,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    totalText: {
        fontWeight: 'bold',
        color: Theme.colors.primary,
    },
    input: {
        marginTop: 12,
        backgroundColor: '#f8f9fa',
    },
    changeText: {
        fontWeight: 'bold',
    },
    errorText: {
        color: '#ef4444',
        textAlign: 'right',
        marginTop: 4,
        fontSize: 14,
    },
    actions: {
        justifyContent: 'space-between',
        padding: 16,
    },
});
