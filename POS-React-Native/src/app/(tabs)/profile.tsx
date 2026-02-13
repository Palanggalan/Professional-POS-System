import React, { useState } from 'react';
import { View, StyleSheet, Alert, ScrollView } from 'react-native';
import { Text, TextInput, Button, Card, Avatar, Surface } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { DatabaseService } from '../../services/databaseService';
import { Theme } from '../../constants/theme';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function ProfileScreen() {
    const [currentPin, setCurrentPin] = useState('');
    const [newPin, setNewPin] = useState('');
    const [confirmPin, setConfirmPin] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleChangePin = async () => {
        if (!currentPin || !newPin || !confirmPin) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        if (newPin !== confirmPin) {
            Alert.alert('Error', 'New PINs do not match');
            return;
        }

        if (newPin.length !== 4) {
            Alert.alert('Error', 'PIN must be 4 digits');
            return;
        }

        setLoading(true);
        try {
            await DatabaseService.updateUserPin('admin', newPin);
            Alert.alert('Success', 'Admin PIN updated successfully');
            setCurrentPin('');
            setNewPin('');
            setConfirmPin('');
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to update PIN');
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <Text variant="headlineSmall" style={styles.title}>Admin Profile</Text>
            </View>

            <View style={styles.content}>
                <Surface style={styles.profileHeader} elevation={1}>
                    <Avatar.Icon size={80} icon="account" style={{ backgroundColor: Theme.colors.primary }} />
                    <Text variant="headlineSmall" style={styles.username}>Administrator</Text>
                    <Text variant="bodyMedium" style={styles.role}>System Manager</Text>
                </Surface>

                <Card style={styles.card}>
                    <Card.Title
                        title="Security"
                        subtitle="Update your administrator PIN"
                        left={(props) => <Avatar.Icon {...props} icon="shield-lock" size={40} style={{ backgroundColor: '#f1f5f9' }} color={Theme.colors.primary} />}
                    />
                    <Card.Content>
                        <TextInput
                            label="Current PIN"
                            value={currentPin}
                            onChangeText={setCurrentPin}
                            secureTextEntry
                            keyboardType="numeric"
                            maxLength={4}
                            mode="outlined"
                            style={styles.input}
                        />
                        <TextInput
                            label="New 4-Digit PIN"
                            value={newPin}
                            onChangeText={setNewPin}
                            secureTextEntry
                            keyboardType="numeric"
                            maxLength={4}
                            mode="outlined"
                            style={styles.input}
                        />
                        <TextInput
                            label="Confirm New PIN"
                            value={confirmPin}
                            onChangeText={setConfirmPin}
                            secureTextEntry
                            keyboardType="numeric"
                            maxLength={4}
                            mode="outlined"
                            style={styles.input}
                        />
                        <Button
                            mode="contained"
                            onPress={handleChangePin}
                            loading={loading}
                            style={styles.button}
                            contentStyle={{ height: 48 }}
                        >
                            Update Security PIN
                        </Button>
                    </Card.Content>
                </Card>

                <View style={styles.infoSection}>
                    <Text variant="titleMedium" style={styles.sectionTitle}>App Information</Text>
                    <Surface style={styles.infoBox} elevation={0}>
                        <InfoRow label="Version" value="1.0.0" />
                        <InfoRow label="Build" value="Stable" />
                        <InfoRow label="Database" value="Local SQLite" />
                    </Surface>
                </View>

                <Button
                    mode="outlined"
                    onPress={() => router.replace('/')}
                    icon="logout"
                    style={styles.logoutBtn}
                    textColor={Theme.colors.error}
                >
                    Logout from System
                </Button>
            </View>
        </ScrollView>
    );
}

const InfoRow = ({ label, value }: { label: string, value: string }) => (
    <View style={styles.infoRow}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
    </View>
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
    content: {
        padding: 16,
    },
    profileHeader: {
        alignItems: 'center',
        padding: 30,
        backgroundColor: '#fff',
        borderRadius: 16,
        marginBottom: 20,
    },
    username: {
        marginTop: 15,
        fontWeight: 'bold',
        color: '#1e293b',
    },
    role: {
        color: '#64748b',
    },
    card: {
        borderRadius: 16,
        backgroundColor: '#fff',
        elevation: 1,
    },
    input: {
        marginBottom: 12,
        backgroundColor: '#fff',
    },
    button: {
        marginTop: 8,
        borderRadius: 12,
    },
    infoSection: {
        marginTop: 24,
    },
    sectionTitle: {
        fontWeight: 'bold',
        marginBottom: 12,
        color: '#1e293b',
    },
    infoBox: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f9',
    },
    infoLabel: {
        color: '#64748b',
    },
    infoValue: {
        fontWeight: '600',
        color: '#1e293b',
    },
    logoutBtn: {
        marginTop: 32,
        marginBottom: 40,
        borderColor: Theme.colors.error,
        borderRadius: 12,
    }
});
