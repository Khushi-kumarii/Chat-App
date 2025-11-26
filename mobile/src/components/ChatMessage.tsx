import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface ChatMessageProps {
  message: {
    sender: string;
    text: string;
    timestamp: number;
    isMine?: boolean;
  };
}

export default function ChatMessage({ message }: ChatMessageProps) {
  return (
    <View style={[styles.messageContainer, message.isMine && styles.myMessage]}>
      <Text style={styles.sender}>{message.sender}</Text>
      <Text style={styles.text}>{message.text}</Text>
      <Text style={styles.timestamp}>{new Date(message.timestamp).toLocaleTimeString()}</Text>
    </View>
  );
}


const styles = StyleSheet.create({
  messageContainer: {
    backgroundColor: '#f1f0f0',
    borderRadius: 8,
    padding: 8,
    marginVertical: 4,
    maxWidth: '80%'
  },
  myMessage: {
    backgroundColor: '#dcf8c6',
    alignSelf: 'flex-end'
  },
  sender: {
    fontWeight: 'bold',
    marginBottom: 4
  },
  text: {
    fontSize: 16
  },
  timestamp: {
    fontSize: 10,
    color: '#666',
    marginTop: 4,
    alignSelf: 'flex-end'
  }
});
