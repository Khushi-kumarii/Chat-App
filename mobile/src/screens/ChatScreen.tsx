import React, { useContext, useEffect } from 'react';
import { View, StyleSheet, SafeAreaView } from 'react-native';
import { ChatContext } from '../context/ChatContext';
import MessageList from '../components/MessageList';
import SendMessageInput from '../components/SendMessageInput';

export default function ChatScreen() {
  const chatContext = useContext(ChatContext);
  if (!chatContext) throw new Error('ChatContext must be used within ChatProvider');

  const { messages, loadMessages, sendMessage } = chatContext;

  useEffect(() => {
    loadMessages();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <MessageList messages={messages} />
      <SendMessageInput onSend={sendMessage} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'white' },
});
