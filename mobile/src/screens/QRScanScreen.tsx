import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { RNCamera, BarCodeReadEvent } from 'react-native-camera';
import { useAuth } from '../context/AuthContext';  // Custom hook to consume AuthContext safely

export default function QRScanScreen() {
  const { loginWithQrToken } = useAuth();
  const [scanned, setScanned] = useState(false);

  const onBarCodeRead = async ({ data }: BarCodeReadEvent) => {
    if (scanned) return;
    setScanned(true);
    try {
      await loginWithQrToken(data);
    } catch {
      Alert.alert('Login Failed', 'Invalid or expired QR code');
      setScanned(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.instruction}>Scan QR code from your Web app</Text>
      <RNCamera 
        style={styles.camera} 
        onBarCodeRead={onBarCodeRead} 
        captureAudio={false} 
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  instruction: { fontSize: 16, textAlign: 'center', margin: 10 },
  camera: { flex: 1 },
});
