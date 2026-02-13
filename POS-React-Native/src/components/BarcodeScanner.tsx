import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Button, Text } from 'react-native';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';

interface BarcodeScannerProps {
    onScanned: (data: string) => void;
    onClose: () => void;
}

export default function BarcodeScanner({ onScanned, onClose }: BarcodeScannerProps) {
    const [permission, requestPermission] = useCameraPermissions();
    const [scanned, setScanned] = useState(false);

    if (!permission) {
        // Camera permissions are still loading.
        return <View />;
    }

    if (!permission.granted) {
        // Camera permissions are not granted yet.
        return (
            <View style={styles.container}>
                <Text style={{ textAlign: 'center' }}>We need your permission to show the camera</Text>
                <Button onPress={requestPermission} title="grant permission" />
                <Button onPress={onClose} title="Cancel" />
            </View>
        );
    }

    const handleBarCodeScanned = ({ data }: { data: string }) => {
        if (scanned) return;
        setScanned(true);
        onScanned(data);
        // Add a small delay/reset if needed, but usually we close or debounce
        setTimeout(() => setScanned(false), 2000);
    };

    return (
        <View style={styles.container}>
            <View style={styles.cameraWrapper}>
                <CameraView
                    style={styles.camera}
                    facing="back"
                    onBarcodeScanned={handleBarCodeScanned}
                    barcodeScannerSettings={{
                        barcodeTypes: ["qr", "ean13", "ean8", "pdf417", "upc_e", "code39", "code128", "itf14", "codabar", "code93", "upc_a"],
                    }}
                >
                    <View style={styles.overlay}>
                        <View style={styles.scanFrame} />
                    </View>
                </CameraView>
            </View>
            <View style={styles.footer}>
                <Button title="Close Scanner" onPress={onClose} color="#ef4444" />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.8)',
    },
    cameraWrapper: {
        width: 300,
        height: 300,
        borderRadius: 20,
        overflow: 'hidden',
        borderWidth: 2,
        borderColor: '#6366f1',
    },
    camera: {
        flex: 1,
    },
    overlay: {
        flex: 1,
        backgroundColor: 'transparent',
        justifyContent: 'center',
        alignItems: 'center',
    },
    scanFrame: {
        width: 200,
        height: 200,
        borderWidth: 2,
        borderColor: '#10b981',
        borderRadius: 10,
        backgroundColor: 'transparent',
    },
    footer: {
        marginTop: 30,
        width: '100%',
        alignItems: 'center',
    },
});
