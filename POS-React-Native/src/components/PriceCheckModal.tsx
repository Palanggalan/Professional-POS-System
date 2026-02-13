import React from 'react';
import { StyleSheet } from 'react-native';
import { Text, Button, Card, Modal } from 'react-native-paper';
import { Product } from '../store/cartStore';

interface PriceCheckModalProps {
    visible: boolean;
    product: Product | null;
    onDismiss: () => void;
    onAddToCart: () => void;
}

export default function PriceCheckModal({ visible, product, onDismiss, onAddToCart }: PriceCheckModalProps) {
    if (!product) return null;

    return (
        <Modal visible={visible} onDismiss={onDismiss} contentContainerStyle={styles.modal}>
            <Card style={styles.card}>
                <Card.Title title="Price Checker" subtitle={`Barcode: ${product.barcode || 'N/A'}`} />
                <Card.Content>
                    <Text variant="headlineMedium" style={styles.name}>{product.name}</Text>
                    <Text variant="displaySmall" style={styles.price}>${product.price.toFixed(2)}</Text>
                    <Text variant="titleMedium" style={{ color: product.stock <= 5 ? 'red' : 'green' }}>
                        Stock: {product.stock}
                    </Text>
                </Card.Content>
                <Card.Actions style={styles.actions}>
                    <Button mode="outlined" onPress={onDismiss}>Close</Button>
                    <Button
                        mode="contained"
                        onPress={onAddToCart}
                        disabled={product.stock <= 0}
                    >
                        Add to Cart
                    </Button>
                </Card.Actions>
            </Card>
        </Modal>
    );
}

const styles = StyleSheet.create({
    modal: {
        padding: 20,
        backgroundColor: 'white',
        margin: 20,
        borderRadius: 12,
    },
    card: {
        elevation: 0,
        backgroundColor: 'white',
    },
    name: {
        marginBottom: 8,
    },
    price: {
        color: '#6200ee',
        fontWeight: 'bold',
        marginBottom: 16,
    },
    actions: {
        justifyContent: 'space-between',
        marginTop: 16,
    },
});
