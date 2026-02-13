import React, { useState } from 'react';
import { View, StyleSheet, Alert, FlatList } from 'react-native';
import { Text, TextInput, Button, Card, Searchbar, FAB, IconButton, Portal, Modal, Dialog, Surface } from 'react-native-paper';
import { DatabaseService } from '../../services/databaseService';
import { Product } from '../../store/cartStore';
import { useRouter, useFocusEffect } from 'expo-router';
import BarcodeScanner from '../../components/BarcodeScanner';
import { Theme } from '../../constants/theme';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function InventoryScreen() {
    const [products, setProducts] = useState<Product[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [modalVisible, setModalVisible] = useState(false);
    const [name, setName] = useState('');
    const [price, setPrice] = useState('');
    const [stock, setStock] = useState('');
    const [barcode, setBarcode] = useState('');
    const [category, setCategory] = useState('');
    const [editingId, setEditingId] = useState<number | null>(null);
    const [scanning, setScanning] = useState(false);
    const router = useRouter();

    useFocusEffect(
        React.useCallback(() => {
            loadProducts();
        }, [])
    );

    const loadProducts = async () => {
        try {
            const result = await DatabaseService.getAllProducts();
            setProducts(result);
        } catch (error) {
            console.error(error);
        }
    };

    const hideDialog = () => {
        setModalVisible(false);
        resetForm();
    };

    const resetForm = () => {
        setName('');
        setPrice('');
        setStock('');
        setBarcode('');
        setCategory('');
        setEditingId(null);
    };

    const handleSave = async () => {
        if (!name || !price || !stock) {
            Alert.alert('Error', 'Please fill all fields');
            return;
        }

        try {
            const productData = {
                id: editingId || undefined,
                name: name || 'Unnamed Product',
                price: parseFloat(price) || 0,
                stock: parseInt(stock) || 0,
                barcode: barcode || undefined,
                category: category || 'Default'
            };

            await DatabaseService.saveProduct(productData as Product);

            setModalVisible(false);
            resetForm();
            loadProducts();
            Alert.alert('Success', 'Product saved');
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to save product');
        }
    };

    const handleEdit = (item: Product) => {
        setEditingId(item.id);
        setName(item.name);
        setPrice(item.price.toString());
        setStock(item.stock.toString());
        setBarcode(item.barcode || '');
        setCategory(item.category || '');
        setModalVisible(true);
    };

    const handleDelete = async (id: number) => {
        Alert.alert('Delete', 'Are you sure?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: async () => {
                    try {
                        await DatabaseService.deleteProduct(id);
                        loadProducts();
                    } catch (error) {
                        console.error(error);
                    }
                },
            },
        ]);
    };

    const filteredProducts = products.filter(product =>
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (product.barcode && product.barcode.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (product.category && product.category.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text variant="headlineSmall" style={styles.title}>Inventory</Text>
                <Searchbar
                    placeholder="Search catalog..."
                    onChangeText={setSearchQuery}
                    value={searchQuery}
                    style={styles.searchBar}
                    elevation={0}
                />
            </View>

            <FlatList
                data={filteredProducts}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.listContent}
                renderItem={({ item }) => (
                    <Card style={styles.card}>
                        <Card.Content style={styles.itemRow}>
                            <Surface style={styles.iconBox} elevation={0}>
                                <MaterialCommunityIcons name="package-variant" size={24} color={Theme.colors.primary} />
                            </Surface>
                            <View style={styles.infoCol}>
                                <Text variant="titleMedium" style={styles.productName}>{item.name}</Text>
                                <View style={styles.metaRow}>
                                    <View style={styles.tag}>
                                        <Text style={styles.tagText}>{item.category || 'General'}</Text>
                                    </View>
                                    <Text variant="bodySmall" style={styles.barcodeText}>
                                        #{item.barcode || 'No Barcode'}
                                    </Text>
                                </View>
                            </View>
                            <View style={styles.priceCol}>
                                <Text variant="titleMedium" style={styles.priceText}>${item.price.toFixed(2)}</Text>
                                <Text style={[
                                    styles.stockText,
                                    { color: item.stock <= 5 ? Theme.colors.error : Theme.colors.textSecondary }
                                ]}>
                                    {item.stock} in stock
                                </Text>
                            </View>
                            <View style={styles.actionCol}>
                                <IconButton icon="pencil-outline" size={20} onPress={() => handleEdit(item)} />
                                <IconButton icon="trash-can-outline" size={20} iconColor={Theme.colors.error} onPress={() => handleDelete(item.id)} />
                            </View>
                        </Card.Content>
                    </Card>
                )}
            />

            <Portal>
                <Modal visible={scanning} onDismiss={() => setScanning(false)} contentContainerStyle={{ flex: 1 }}>
                    <BarcodeScanner onScanned={(data) => {
                        const scannedData = data.trim();
                        setBarcode(scannedData);
                        setScanning(false);
                    }} onClose={() => setScanning(false)} />
                </Modal>
            </Portal>

            <Portal>
                <Dialog visible={modalVisible} onDismiss={hideDialog} style={styles.dialog}>
                    <Dialog.Title>{editingId ? 'Edit Product' : 'New Product'}</Dialog.Title>
                    <Dialog.Content>
                        <TextInput label="Product Name" value={name} onChangeText={setName} mode="outlined" style={styles.input} />
                        <View style={styles.inputRow}>
                            <TextInput label="Price" value={price} onChangeText={setPrice} keyboardType="numeric" mode="outlined" style={[styles.input, { flex: 1, marginRight: 8 }]} />
                            <TextInput label="Stock" value={stock} onChangeText={setStock} keyboardType="numeric" mode="outlined" style={[styles.input, { flex: 1 }]} />
                        </View>
                        <TextInput label="Category" value={category} onChangeText={setCategory} mode="outlined" style={styles.input} placeholder="e.g. Drinks, Snacks" />
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <TextInput label="Barcode" value={barcode} onChangeText={setBarcode} mode="outlined" style={[styles.input, { flex: 1 }]} />
                            <IconButton icon="barcode-scan" mode="contained-tonal" style={{ marginLeft: 8 }} onPress={() => setScanning(true)} />
                        </View>
                    </Dialog.Content>
                    <Dialog.Actions>
                        <Button onPress={hideDialog}>Cancel</Button>
                        <Button mode="contained" onPress={handleSave} style={{ borderRadius: 8 }}>Save Product</Button>
                    </Dialog.Actions>
                </Dialog>
            </Portal>

            <FAB
                icon="plus"
                style={styles.fab}
                onPress={() => setModalVisible(true)}
                color="#fff"
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    header: {
        padding: 16,
        paddingTop: 60,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f9',
    },
    title: {
        fontWeight: 'bold',
        marginBottom: 16,
        color: '#1e293b',
    },
    searchBar: {
        backgroundColor: '#f1f5f9',
        borderRadius: 12,
        height: 48,
    },
    listContent: {
        padding: 16,
        paddingBottom: 100,
    },
    card: {
        marginBottom: 12,
        borderRadius: 12,
        backgroundColor: '#fff',
        elevation: 1,
    },
    itemRow: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 0,
    },
    iconBox: {
        width: 48,
        height: 48,
        borderRadius: 12,
        backgroundColor: '#f1f5f9',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    infoCol: {
        flex: 1,
    },
    productName: {
        fontWeight: '700',
        color: '#1e293b',
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 4,
        gap: 8,
    },
    tag: {
        backgroundColor: Theme.colors.primary + '15',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
    },
    tagText: {
        fontSize: 10,
        color: Theme.colors.primary,
        fontWeight: 'bold',
    },
    barcodeText: {
        color: '#94a3b8',
    },
    priceCol: {
        alignItems: 'flex-end',
        marginRight: 8,
    },
    priceText: {
        fontWeight: '800',
        color: Theme.colors.primary,
    },
    stockText: {
        fontSize: 11,
        fontWeight: '600',
    },
    actionCol: {
        flexDirection: 'row',
    },
    fab: {
        position: 'absolute',
        margin: 16,
        right: 0,
        bottom: 16,
        backgroundColor: Theme.colors.primary,
        borderRadius: 16,
    },
    dialog: {
        borderRadius: 20,
        backgroundColor: '#fff',
    },
    input: {
        marginBottom: 12,
        backgroundColor: '#fff',
    },
    inputRow: {
        flexDirection: 'row',
    }
});
