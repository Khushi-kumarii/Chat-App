import React, { useContext } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator, StackNavigationOptions } from '@react-navigation/stack';
import { AuthContext } from './context/AuthContext';
import LoginScreen from './screens/LoginScreen';
import QRScanScreen from './screens/QRScanScreen';
import ChatScreen from './screens/ChatScreen';
import BackupScreen from './screens/BackupScreen';

const Stack = createStackNavigator();

export default function Navigator() {
  const authContext = useContext(AuthContext);
  if (!authContext) {
    throw new Error('AuthContext must be used within AuthProvider');
  }
  const { userId } = authContext;

  return (
    <NavigationContainer>
      <Stack.Navigator key={userId ? 'user' : 'guest'}>
        {!userId ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="QRScan" component={QRScanScreen} options={{ title: 'Scan QR Code' }} />
          </>
        ) : (
          <>
            <Stack.Screen name="Chat" component={ChatScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Backup" component={BackupScreen} options={{ title: 'Backup & Restore' }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
