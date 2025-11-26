import React, { useState, useContext } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { RNCamera, BarCodeReadEvent } from 'react-native-camera';
import { AuthContext } from '../context/AuthContext';

// Custom hook for typed AuthContext access
function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}

export default function QRScanner() {
  const { loginWithQrToken } = useAuth();
  const [scanned, setScanned] = useState(false);

  const onBarCodeRead = async ({ data }: BarCodeReadEvent) => {
    if (scanned) return;
    setScanned(true);
    try {
      await loginWithQrToken(data);
    } catch {
      Alert.alert('Login Failed', 'Invalid or expired QR token');
      setScanned(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.instruction}>Scan QR code on your Web app</Text>
      <RNCamera style={styles.camera} onBarCodeRead={onBarCodeRead} captureAudio={false} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  instruction: { fontSize: 16, textAlign: 'center', margin: 12 },
  camera: { flex: 1 },
});
