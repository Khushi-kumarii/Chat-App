import React from 'react';
import { FlatList, View, Text, StyleSheet } from 'react-native';

interface Message {
  id: string;
  sender: string;
  text: string;
  timestamp: number;
}

interface MessageListProps {
  messages: Message[];
}

export default function MessageList({ messages }: MessageListProps) {
  return (
    <FlatList
      data={messages}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <View style={styles.msg}>
          <Text style={styles.sender}>{item.sender}</Text>
          <Text>{item.text}</Text>
          <Text style={styles.time}>
            {new Date(item.timestamp).toLocaleTimeString()}
          </Text>
        </View>
      )}
      inverted
    />
  );
}

const styles = StyleSheet.create({
  msg: {
    padding: 10,
    borderBottomWidth: 1,
    borderColor: '#ccc',
  },
  sender: {
    fontWeight: 'bold',
  },
  time: {
    fontSize: 10,
    color: '#999',
  },
});
