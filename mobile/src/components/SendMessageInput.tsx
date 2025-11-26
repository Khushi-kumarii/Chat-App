import React, { useState } from 'react';
import { View, TextInput, Button, StyleSheet } from 'react-native';

// 1️⃣ Define Message type
export interface Message {
  id: string;
  text: string;
  sender: string;
  timestamp: number;
}

// 2️⃣ Define props interface
interface SendMessageInputProps {
  onSend: (msg: Message) => void;
}

export default function SendMessageInput({ onSend }: SendMessageInputProps) {
  const [text, setText] = useState('');

  const handleSend = () => {
    if (text.trim()) {
      const message: Message = {
        id: Date.now().toString(),
        text,
        sender: 'Me',
        timestamp: Date.now(),
      };

      onSend(message);
      setText('');
    }
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        value={text}
        onChangeText={setText}
        placeholder="Type a message"
      />
      <Button title="Send" onPress={handleSend} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 10,
    borderTopWidth: 1,
    borderColor: '#ccc',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 4,
    marginRight: 10,
    padding: 8,
  },
});
