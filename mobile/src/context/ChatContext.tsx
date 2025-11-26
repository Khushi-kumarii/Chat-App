import React, { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import { AuthContext } from './AuthContext';
import { fetchMessagesApi, sendMessageApi, ChatMessage } from '../api/chat';
import { encryptMessage, decryptMessage } from '../utils/encryption';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';

interface ChatContextProps {
  messages: ChatMessage[];
    setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;  // Add this
  loadMessages: () => Promise<void>;
  sendMessage: (message: ChatMessage) => Promise<void>;
}

export const ChatContext = createContext<ChatContextProps | undefined>(undefined);

interface ChatProviderProps {
  children: ReactNode;
}

export const ChatProvider = ({ children }: ChatProviderProps) => {
  const authContext = useContext(AuthContext);
  if (!authContext) throw new Error('AuthContext must be used within AuthProvider');

  const { sessionToken } = authContext;
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [offlineQueue, setOfflineQueue] = useState<ChatMessage[]>([]);
  const [isOnline, setIsOnline] = useState<boolean>(true);

  // Load stored messages on mount and decrypt them properly (async with Promise.all)
  useEffect(() => {
    const loadMessages = async () => {
      if (!sessionToken) return;
      const stored = await AsyncStorage.getItem('messages');
      if (stored) {
        const parsed = JSON.parse(stored) as ChatMessage[];
        const decrypted = await Promise.all(
          parsed.map(async (m) => ({
            ...m,
            text: await decryptMessage(m.text, sessionToken),
          }))
        );
        setMessages(decrypted);
      }
    };
    loadMessages();
  }, [sessionToken]);

  // Listen for network status changes
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsOnline(!!state.isConnected);
    });
    return () => unsubscribe();
  }, []);

  // Sync offline messages when back online
  useEffect(() => {
    if (isOnline && offlineQueue.length > 0) {
      offlineQueue.forEach(async (msg) => {
        try {
          await sendMessageApi(sessionToken!, msg);
        } catch (e) {
          console.error('Failed to send offline message', e);
        }
      });
      setOfflineQueue([]);
    }
  }, [isOnline, offlineQueue, sessionToken]);

  const loadMessagesFromApi = async () => {
    if (!sessionToken) return;
    const encryptedMessages = await fetchMessagesApi(sessionToken);
    const decrypted = await Promise.all(
      encryptedMessages.map(async (m) => ({
        ...m,
        text: await decryptMessage(m.text, sessionToken),
      }))
    );
    setMessages(decrypted);
    await AsyncStorage.setItem('messages', JSON.stringify(encryptedMessages));
  };

  const sendMessage = async (message: ChatMessage) => {
    if (!sessionToken) return;
    const encryptedText = await encryptMessage(message.text, sessionToken);
    const encryptedMsg = { ...message, text: encryptedText };
    if (isOnline) {
      await sendMessageApi(sessionToken, encryptedMsg);
    } else {
      setOfflineQueue((prev) => [...prev, encryptedMsg]);
    }
    setMessages((prev) => [...prev, message]); // Add plain message locally
    const storageMessages = await AsyncStorage.getItem('messages');
    const parsed = storageMessages ? JSON.parse(storageMessages) : [];
    await AsyncStorage.setItem('messages', JSON.stringify([...parsed, encryptedMsg]));
  };

return (
  <ChatContext.Provider value={{ messages, setMessages, loadMessages: loadMessagesFromApi, sendMessage }}>
    {children}
  </ChatContext.Provider>
);

};
