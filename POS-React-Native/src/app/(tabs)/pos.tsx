import React, { useCallback, useEffect, useState } from 'react';
import { View, StyleSheet, FlatList, Alert, ScrollView, TouchableOpacity } from 'react-native';
import { Text, TextInput, Button, Card, Searchbar, IconButton, Portal, Modal, Badge, Surface, Avatar } from 'react-native-paper';
import { useCartStore, Product } from '../../store/cartStore';
import { useRouter, useFocusEffect } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import BarcodeScanner from '../../components/BarcodeScanner';
import PriceCheckModal from '../../components/PriceCheckModal';
import CheckoutCalculator from '../../components/CheckoutCalculator';
import { DatabaseService } from '../../services/databaseService';
import { Theme, Layout } from '../../constants/theme';

export default function POSTerminal() {
    const { items, addToCart, removeFromCart, updateQuantity, clearCart, total } = useCartStore();
    const [searchQuery, setSearchQuery] = useState('');
    const [products, setProducts] = useState<Product[]>([]);
    const router = useRouter();

    // UI State
    const [scanning, setScanning] = useState(false);
    const [scanMode, setScanMode] = useState<'cashier' | 'price_check'>('cashier');
    const [priceCheckVisible, setPriceCheckVisible] = useState(false);
    const [scannedProduct, setScannedProduct] = useState<Product | null>(null);
    const [checkoutVisible, setCheckoutVisible] = useState(false);

    // Categorization
    const [categories, setCategories] = useState<string[]>(['All']);
    const [selectedCategory, setSelectedCategory] = useState('All');

    const cartItemCount = items.reduce((sum, item) => sum + item.quantity, 0);

    useFocusEffect(
        useCallback(() => {
            loadProducts();
        }, [])
    );

    const loadProducts = async () => {
        try {
            const result = await DatabaseService.getAllProducts();
            setProducts(result);

            const cats = await DatabaseService.getAllCategories();
            setCategories(['All', ...cats]);
        } catch (error) {
            console.error(error);
        }
    };

    const finalizeTransaction = async (paidAmount: number) => {
        try {
            const txId = await DatabaseService.createTransaction(total(), items);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            Alert.alert('Success', 'Transaction completed');
            setCheckoutVisible(false);
            clearCart();
            await loadProducts();
        } catch (error: any) {
            console.error('Transaction failed:', error);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            Alert.alert('Error', `Transaction failed: ${error.message || 'Unknown error'}`);
        }
    };

    const filteredProducts = products.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (p.barcode && p.barcode.includes(searchQuery));
        const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    const handleScan = (data: string) => {
        setScanning(false);
        const scannedBarcode = data.trim();
        const product = products.find(p => p.barcode?.trim() === scannedBarcode);

        if (product) {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            if (scanMode === 'cashier') {
                handleAddToCart(product, true);
            } else {
                setScannedProduct(product);
                setPriceCheckVisible(true);
            }
        } else {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            Alert.alert('Not Found', `Product with barcode ${scannedBarcode} not found`);
        }
    };

    const startScan = (mode: 'cashier' | 'price_check') => {
        setScanMode(mode);
        setScanning(true);
    };

    const handleAddToCart = (product: Product, showCheckout = false) => {
        if (product.stock <= 0) {
            Alert.alert('Out of Stock', 'This item is currently unavailable.');
            return;
        }
        addToCart(product);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        if (showCheckout) {
            setCheckoutVisible(true);
        }
    };

    return (
        <View style={styles.container}>
            <Portal>
                <PriceCheckModal
                    visible={priceCheckVisible}
                    product={scannedProduct}
                    onDismiss={() => {
                        setPriceCheckVisible(false);
                        setScannedProduct(null);
                    }}
                    onAddToCart={() => {
                        if (scannedProduct) handleAddToCart(scannedProduct, true);
                        setPriceCheckVisible(false);
                        setScannedProduct(null);
                    }}
                />

                <CheckoutCalculator
                    visible={checkoutVisible}
                    total={total()}
                    items={items}
                    onUpdateQuantity={updateQuantity}
                    onRemoveItem={removeFromCart}
                    onScanMore={() => {
                        setCheckoutVisible(false);
                        startScan('cashier');
                    }}
                    onDismiss={() => setCheckoutVisible(false)}
                    onConfirm={finalizeTransaction}
                />

                <Modal visible={scanning} onDismiss={() => setScanning(false)} contentContainerStyle={styles.scannerModal}>
                    <BarcodeScanner onScanned={handleScan} onClose={() => setScanning(false)} />
                </Modal>
            </Portal>

            <View style={styles.mainContent}>
                <View style={styles.headerContainer}>
                    <View style={styles.searchRow}>
                        <Searchbar
                            placeholder="Find products..."
                            onChangeText={setSearchQuery}
                            value={searchQuery}
                            onIconPress={() => startScan('cashier')}
                            icon="barcode-scan"
                            clearIcon="close"
                            style={styles.searchBar}
                        />
                        <IconButton
                            icon="tag-search"
                            mode="outlined"
                            size={24}
                            onPress={() => startScan('price_check')}
                            style={styles.priceCheckBtn}
                        />
                    </View>
                </View>

                {categories.length > 1 && (
                    <View style={styles.categoryContainer}>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                            {categories.map((item) => (
                                <TouchableOpacity
                                    key={item}
                                    onPress={() => setSelectedCategory(item)}
                                    style={[
                                        styles.categoryPill,
                                        selectedCategory === item && styles.categoryPillActive
                                    ]}
                                >
                                    <Text style={[
                                        styles.categoryText,
                                        selectedCategory === item && styles.categoryTextActive
                                    ]}>
                                        {item}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>
                )}

                <FlatList
                    data={filteredProducts}
                    keyExtractor={(item) => item.id.toString()}
                    numColumns={2}
                    columnWrapperStyle={styles.gridRow}
                    contentContainerStyle={styles.productList}
                    renderItem={({ item }) => (
                        <ProductCard
                            product={item}
                            onPress={() => handleAddToCart(item, false)}
                        />
                    )}
                />

                {/* Floating Cart Button */}
                <TouchableOpacity
                    style={styles.fab}
                    onPress={() => setCheckoutVisible(true)}
                >
                    <Surface style={styles.fabSurface} elevation={4}>
                        <MaterialCommunityIcons name="cart" size={28} color="#fff" />
                        {cartItemCount > 0 && (
                            <Badge style={styles.badge} size={22}>{cartItemCount}</Badge>
                        )}
                    </Surface>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const ProductCard = ({ product, onPress }: { product: Product, onPress: () => void }) => {
    const isLowStock = product.stock <= 5 && product.stock > 0;
    const isOutOfStock = product.stock <= 0;

    return (
        <Card
            style={[styles.card, isOutOfStock && styles.cardDisabled]}
            onPress={isOutOfStock ? undefined : onPress}
        >
            <View style={styles.thumbnailPlaceholder}>
                <Avatar.Icon size={40} icon="package-variant" style={{ backgroundColor: '#f1f5f9' }} color="#94a3b8" />
            </View>
            <Card.Content style={styles.cardInfo}>
                <Text variant="titleSmall" numberOfLines={1} style={styles.productName}>
                    {product.name}
                </Text>
                <Text variant="titleMedium" style={styles.productPrice}>
                    ${product.price.toFixed(2)}
                </Text>
                <View style={styles.stockRow}>
                    <Text
                        style={[
                            styles.stockText,
                            { color: isOutOfStock ? '#94a3b8' : isLowStock ? Theme.colors.error : Theme.colors.success }
                        ]}
                    >
                        {isOutOfStock ? 'No Stock' : `Stock: ${product.stock}`}
                    </Text>
                    {isLowStock && <MaterialCommunityIcons name="alert-circle" size={14} color={Theme.colors.error} />}
                </View>
            </Card.Content>
            {!isOutOfStock && (
                <TouchableOpacity style={styles.quickAdd} onPress={onPress}>
                    <MaterialCommunityIcons name="plus" size={20} color="#fff" />
                </TouchableOpacity>
            )}
        </Card>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    mainContent: {
        flex: 1,
        padding: 16,
        paddingTop: 50,
    },
    headerContainer: {
        marginBottom: 16,
    },
    searchRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    searchBar: {
        flex: 1,
        backgroundColor: '#fff',
        borderRadius: 12,
        elevation: 2,
    },
    priceCheckBtn: {
        margin: 0,
        backgroundColor: '#fff',
        borderColor: Theme.colors.primary,
        borderWidth: 1,
    },
    categoryContainer: {
        marginBottom: 16,
    },
    categoryPill: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#fff',
        marginRight: 8,
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    categoryPillActive: {
        backgroundColor: Theme.colors.primary,
        borderColor: Theme.colors.primary,
    },
    categoryText: {
        color: '#64748b',
        fontWeight: '600',
        fontSize: 14,
    },
    categoryTextActive: {
        color: '#fff',
    },
    productList: {
        paddingBottom: 80,
    },
    gridRow: {
        justifyContent: 'space-between',
    },
    card: {
        width: '48%',
        marginBottom: 12,
        borderRadius: 16,
        backgroundColor: '#fff',
        elevation: 2,
        overflow: 'hidden',
    },
    cardDisabled: {
        opacity: 0.6,
        backgroundColor: '#f1f5f9',
    },
    thumbnailPlaceholder: {
        height: 100,
        backgroundColor: '#f8fafc',
        alignItems: 'center',
        justifyContent: 'center',
    },
    cardInfo: {
        paddingTop: 12,
        paddingBottom: 12,
        paddingHorizontal: 12,
    },
    productName: {
        fontWeight: 'bold',
        color: '#1e293b',
    },
    productPrice: {
        color: Theme.colors.primary,
        fontWeight: '800',
        marginTop: 4,
    },
    stockRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginTop: 4,
    },
    stockText: {
        fontSize: 12,
        fontWeight: '600',
    },
    quickAdd: {
        position: 'absolute',
        bottom: 8,
        right: 8,
        backgroundColor: Theme.colors.primary,
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 3,
    },
    fab: {
        position: 'absolute',
        bottom: 16,
        right: 16,
    },
    fabSurface: {
        backgroundColor: Theme.colors.primary,
        width: 60,
        height: 60,
        borderRadius: 30,
        alignItems: 'center',
        justifyContent: 'center',
    },
    badge: {
        position: 'absolute',
        top: -4,
        right: -4,
        backgroundColor: Theme.colors.accent,
        color: '#fff',
        fontWeight: 'bold',
    },
    scannerModal: {
        flex: 1,
        backgroundColor: 'transparent',
    },
});
