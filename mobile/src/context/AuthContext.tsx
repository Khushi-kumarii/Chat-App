import React, { createContext, useState, useEffect, useCallback, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { loginWithQrTokenApi, refreshTokenApi } from '../api/auth';

interface AuthContextProps {
  userId: string | null;
  sessionToken: string | null;
  loginWithQrToken: (token: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextProps | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [userId, setUserId] = useState<string | null>(null);
  const [sessionToken, setSessionToken] = useState<string | null>(null);

  const loginWithQrToken = async (token: string) => {
    try {
      const { userId, sessionToken } = await loginWithQrTokenApi(token);
      setUserId(userId);
      setSessionToken(sessionToken);
      await AsyncStorage.setItem('sessionToken', sessionToken);
      await AsyncStorage.setItem('userId', userId);
    } catch (error) {
      throw error;
    }
  };

  const logout = async () => {
    setUserId(null);
    setSessionToken(null);
    await AsyncStorage.removeItem('sessionToken');
    await AsyncStorage.removeItem('userId');
  };

  const refreshSession = useCallback(async () => {
    if (!sessionToken) return;
    try {
      const newToken = await refreshTokenApi(sessionToken);
      setSessionToken(newToken);
      await AsyncStorage.setItem('sessionToken', newToken);
    } catch {
      await logout();
    }
  }, [sessionToken]);

  useEffect(() => {
    const loadStoredAuth = async () => {
      const storedToken = await AsyncStorage.getItem('sessionToken');
      const storedUserId = await AsyncStorage.getItem('userId');
      if (storedToken && storedUserId) {
        setSessionToken(storedToken);
        setUserId(storedUserId);
      }
    };
    loadStoredAuth();
  }, []);

  useEffect(() => {
    const interval = setInterval(refreshSession, 15 * 60 * 1000); // 15 minutes
    return () => clearInterval(interval);
  }, [refreshSession]);

  return (
    <AuthContext.Provider value={{ userId, sessionToken, loginWithQrToken, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
