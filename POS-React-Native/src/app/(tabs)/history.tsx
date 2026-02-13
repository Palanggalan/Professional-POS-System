import React, { useState, useCallback } from 'react';
import { View, StyleSheet, FlatList, RefreshControl, ScrollView } from 'react-native';
import { Text, Card, List, IconButton, Searchbar, Surface } from 'react-native-paper';
import { useRouter, useFocusEffect } from 'expo-router';
import { DatabaseService, Transaction, TransactionItem } from '../../services/databaseService';
import { Theme } from '../../constants/theme';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function HistoryScreen() {
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [summary, setSummary] = useState({ daily: 0, weekly: 0, monthly: 0, yearly: 0 });
    const [loading, setLoading] = useState(false);
    const [expandedId, setExpandedId] = useState<number | null>(null);
    const [transactionItems, setTransactionItems] = useState<Record<number, TransactionItem[]>>({});
    const router = useRouter();

    const loadHistory = async () => {
        setLoading(true);
        try {
            const [history, stats] = await Promise.all([
                DatabaseService.getTransactionHistory(),
                DatabaseService.getSalesSummary()
            ]);
            setTransactions(history);
            setSummary(stats);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            loadHistory();
        }, [])
    );

    const toggleExpand = async (id: number) => {
        if (expandedId === id) {
            setExpandedId(null);
            return;
        }

        setExpandedId(id);
        if (!transactionItems[id]) {
            try {
                const items = await DatabaseService.getTransactionItems(id);
                setTransactionItems(prev => ({ ...prev, [id]: items }));
            } catch (error) {
                console.error(error);
            }
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text variant="headlineSmall" style={styles.title}>Sales Records</Text>
            </View>

            <View style={styles.summaryContainer}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.summaryScroll}>
                    <SummaryCard title="Today" amount={summary.daily} icon="calendar-today" color="#6366f1" />
                    <SummaryCard title="This Week" amount={summary.weekly} icon="calendar-week" color="#8b5cf6" />
                    <SummaryCard title="This Month" amount={summary.monthly} icon="calendar-month" color="#ec4899" />
                    <SummaryCard title="This Year" amount={summary.yearly} icon="calendar-star" color="#f59e0b" />
                </ScrollView>
            </View>

            <FlatList
                data={transactions}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.list}
                refreshControl={<RefreshControl refreshing={loading} onRefresh={loadHistory} />}
                renderItem={({ item }) => (
                    <Card style={styles.card} onPress={() => toggleExpand(item.id)}>
                        <Card.Content>
                            <View style={styles.txHeader}>
                                <Surface style={styles.txIcon} elevation={0}>
                                    <MaterialCommunityIcons name="receipt" size={24} color={Theme.colors.primary} />
                                </Surface>
                                <View style={{ flex: 1 }}>
                                    <Text variant="titleMedium" style={styles.txId}>Transaction #{item.id}</Text>
                                    <Text variant="bodySmall" style={styles.txDate}>{new Date(item.date).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</Text>
                                </View>
                                <View style={{ alignItems: 'flex-end' }}>
                                    <Text variant="titleLarge" style={styles.total}>${item.total.toFixed(2)}</Text>
                                    <View style={styles.payTag}>
                                        <Text style={styles.payTagText}>{item.payment_method}</Text>
                                    </View>
                                </View>
                            </View>

                            {expandedId === item.id && (
                                <View style={styles.details}>
                                    <View style={styles.divider} />
                                    {transactionItems[item.id]?.map((line, index) => (
                                        <View key={index} style={styles.itemRow}>
                                            <Text style={styles.itemName}>{line.name}</Text>
                                            <Text style={styles.itemQty}>{line.quantity}x</Text>
                                            <Text style={styles.itemPrice}>${(line.price_at_sale * line.quantity).toFixed(2)}</Text>
                                        </View>
                                    ))}
                                    <View style={styles.detailsFooter}>
                                        <IconButton icon="printer-outline" size={20} onPress={() => { }} />
                                        <IconButton icon="share-variant-outline" size={20} onPress={() => { }} />
                                    </View>
                                </View>
                            )}
                        </Card.Content>
                    </Card>
                )}
                ListEmptyComponent={
                    !loading ? (
                        <View style={styles.empty}>
                            <MaterialCommunityIcons name="history" size={64} color="#cbd5e1" />
                            <Text variant="bodyLarge" style={{ color: '#94a3b8', marginTop: 16 }}>No transactions found</Text>
                        </View>
                    ) : null
                }
            />
        </View>
    );
}

const SummaryCard = ({ title, amount, icon, color }: any) => (
    <Card style={styles.summaryCard}>
        <Card.Content style={styles.summaryContent}>
            <View style={[styles.summaryIndicator, { backgroundColor: color }]}>
                <MaterialCommunityIcons name={icon} size={16} color="#fff" />
            </View>
            <Text style={styles.summaryTitle}>{title}</Text>
            <Text style={[styles.summaryAmount, { color }]}>${amount.toFixed(2)}</Text>
        </Card.Content>
    </Card>
);

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    header: {
        padding: 16,
        paddingTop: 60,
        backgroundColor: '#fff',
    },
    title: {
        fontWeight: 'bold',
        color: '#1e293b',
    },
    summaryContainer: {
        paddingVertical: 16,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f9',
    },
    summaryScroll: {
        paddingHorizontal: 16,
        gap: 12,
    },
    summaryCard: {
        width: 150,
        backgroundColor: '#fff',
        borderRadius: 16,
        elevation: 1,
    },
    summaryContent: {
        padding: 12,
    },
    summaryIndicator: {
        width: 28,
        height: 28,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 8,
    },
    summaryTitle: {
        fontSize: 12,
        color: '#64748b',
        fontWeight: '600',
    },
    summaryAmount: {
        fontSize: 18,
        fontWeight: '800',
        marginTop: 2,
    },
    list: {
        padding: 16,
        paddingBottom: 40,
    },
    card: {
        marginBottom: 12,
        backgroundColor: '#fff',
        borderRadius: 16,
        elevation: 1,
    },
    txHeader: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    txIcon: {
        width: 44,
        height: 44,
        borderRadius: 12,
        backgroundColor: '#f1f5f9',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    txId: {
        fontWeight: '700',
        color: '#1e293b',
    },
    txDate: {
        color: '#94a3b8',
    },
    total: {
        color: Theme.colors.primary,
        fontWeight: '800',
    },
    payTag: {
        backgroundColor: '#f1f5f9',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
        marginTop: 4,
    },
    payTagText: {
        fontSize: 10,
        color: '#64748b',
        fontWeight: 'bold',
    },
    divider: {
        height: 1,
        backgroundColor: '#f1f5f9',
        marginVertical: 12,
    },
    details: {
        marginTop: 4,
    },
    itemRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 6,
    },
    itemName: {
        flex: 1,
        color: '#475569',
        fontWeight: '500',
    },
    itemQty: {
        width: 40,
        textAlign: 'center',
        color: '#94a3b8',
        fontWeight: '600',
    },
    itemPrice: {
        width: 80,
        textAlign: 'right',
        color: '#1e293b',
        fontWeight: '700',
    },
    detailsFooter: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        marginTop: 8,
    },
    empty: {
        alignItems: 'center',
        marginTop: 80,
    },
});
