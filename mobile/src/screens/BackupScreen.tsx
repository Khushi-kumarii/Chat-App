import React, { useContext } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import BackupRestore from '../components/BackupRestore';
import { ChatContext } from '../context/ChatContext';
import { saveToFile } from '../utils/storage';

export default function BackupScreen() {
  const { messages, setMessages } = useContext(ChatContext)!; // Non-null assertion if sure provider is around

  const onBackup = async () => {
    try {
      const json = JSON.stringify(messages);
      await saveToFile(json);
      Alert.alert('Backup complete', 'Chat history saved to file.');
    } catch {
      Alert.alert('Backup error', 'Failed to save backup.');
    }
  };

  const onRestore = async (fileContent: string) => {
    try {
      const parsed = JSON.parse(fileContent);
      setMessages(parsed);
      Alert.alert('Restore complete', 'Chat history restored.');
    } catch {
      Alert.alert('Restore error', 'Invalid backup file.');
    }
  };

  return (
    <View style={styles.container}>
      <BackupRestore onBackup={onBackup} onRestore={onRestore} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
});
