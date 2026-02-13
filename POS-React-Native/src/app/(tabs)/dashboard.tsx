import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Card, Surface, IconButton, Avatar } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { Theme } from '../../constants/theme';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function DashboardScreen() {
    const router = useRouter();

    const menuItems = [
        { title: 'POS Terminal', icon: 'cash-register', route: '/pos', color: '#6366f1' },
        { title: 'Inventory', icon: 'package-variant-closed', route: '/products', color: '#0ea5e9' },
        { title: 'Records', icon: 'history', route: '/history', color: '#f59e0b' },
        { title: 'Admin Profile', icon: 'account-circle', route: '/profile', color: '#ec4899' },
    ];

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <View style={styles.header}>
                <View>
                    <Text variant="headlineSmall" style={styles.welcomeText}>Welcome back,</Text>
                    <Text variant="headlineMedium" style={styles.adminText}>Administrator</Text>
                </View>
                <IconButton
                    icon="logout"
                    mode="contained-tonal"
                    onPress={() => router.replace('/')}
                    iconColor={Theme.colors.error}
                />
            </View>

            <Surface style={styles.statsSurface} elevation={1}>
                <View style={styles.statsRow}>
                    <StatItem label="Today's Sales" value="$1,240" icon="chart-line" color={Theme.colors.success} />
                    <View style={styles.divider} />
                    <StatItem label="Low Stock" value="3 items" icon="alert-circle" color={Theme.colors.error} />
                </View>
            </Surface>

            <Text variant="titleLarge" style={styles.sectionTitle}>Main Menu</Text>

            <View style={styles.grid}>
                {menuItems.map((item, index) => (
                    <Card
                        key={index}
                        style={styles.card}
                        onPress={() => router.push(item.route as any)}
                    >
                        <Card.Content style={styles.cardContent}>
                            <Avatar.Icon
                                size={56}
                                icon={item.icon}
                                style={{ backgroundColor: item.color + '15' }}
                                color={item.color}
                            />
                            <Text variant="titleMedium" style={styles.cardTitle}>{item.title}</Text>
                        </Card.Content>
                    </Card>
                ))}
            </View>

            <View style={styles.footer}>
                <Text variant="bodySmall" style={styles.versionText}>POS v1.0.0</Text>
            </View>
        </ScrollView>
    );
}

const StatItem = ({ label, value, icon, color }: any) => (
    <View style={styles.statItem}>
        <View style={styles.statHeader}>
            <IconButton icon={icon} iconColor={color} size={20} style={{ margin: 0 }} />
            <Text variant="labelMedium" style={styles.statLabel}>{label}</Text>
        </View>
        <Text variant="titleLarge" style={[styles.statValue, { color }]}>{value}</Text>
    </View>
);

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    content: {
        padding: 20,
        paddingTop: 60,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 30,
    },
    welcomeText: {
        color: '#64748b',
        fontWeight: '500',
    },
    adminText: {
        fontWeight: '800',
        color: '#1e293b',
    },
    statsSurface: {
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 20,
        marginBottom: 30,
    },
    statsRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    statItem: {
        flex: 1,
    },
    statHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginLeft: -8,
    },
    statLabel: {
        color: '#64748b',
    },
    statValue: {
        fontWeight: 'bold',
        marginTop: 4,
    },
    divider: {
        width: 1,
        height: '80%',
        backgroundColor: '#f1f5f9',
        marginHorizontal: 15,
    },
    sectionTitle: {
        marginBottom: 16,
        fontWeight: 'bold',
        color: '#1e293b',
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    card: {
        width: '48%',
        marginBottom: 16,
        borderRadius: 20,
        backgroundColor: '#fff',
        elevation: 2,
    },
    cardContent: {
        alignItems: 'center',
        paddingVertical: 24,
    },
    cardTitle: {
        marginTop: 16,
        fontWeight: '700',
        textAlign: 'center',
    },
    footer: {
        marginTop: 40,
        alignItems: 'center',
        paddingBottom: 20,
    },
    versionText: {
        color: '#cbd5e1',
    }
});
