import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { Text, TextInput, Button, Surface } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { db } from '../database';

export default function LoginScreen() {
    const [pin, setPin] = useState('');
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        if (!pin) {
            Alert.alert('Error', 'Please enter your PIN');
            return;
        }

        setLoading(true);
        try {
            const result = await db.getFirstAsync<{ role: string }>('SELECT role FROM users WHERE pin = ?', [pin]);

            if (result) {
                if (result.role === 'admin') {
                    router.replace('/dashboard');
                } else {
                    router.replace('/dashboard');
                }
            } else {
                Alert.alert('Error', 'Invalid PIN');
            }
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'An error occurred while logging in');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <Surface style={styles.surface} elevation={4}>
                <Text variant="headlineMedium" style={styles.title}>POS Login</Text>
                <TextInput
                    label="Enter PIN"
                    value={pin}
                    onChangeText={setPin}
                    keyboardType="numeric"
                    secureTextEntry
                    mode="outlined"
                    style={styles.input}
                    maxLength={4}
                />
                <Button
                    mode="contained"
                    onPress={handleLogin}
                    loading={loading}
                    style={styles.button}
                >
                    Login
                </Button>
            </Surface>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f5f5f5',
    },
    surface: {
        padding: 20,
        width: '80%',
        maxWidth: 400,
        borderRadius: 10,
        alignItems: 'center',
    },
    title: {
        marginBottom: 20,
        fontWeight: 'bold',
    },
    input: {
        width: '100%',
        marginBottom: 20,
    },
    button: {
        width: '100%',
        paddingVertical: 5,
    },
});
