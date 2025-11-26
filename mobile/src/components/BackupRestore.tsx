import React from 'react';
import { View, Button, StyleSheet, Alert } from 'react-native';
import * as DocumentPicker from 'react-native-document-picker';
import * as FileSystem from 'react-native-fs';

interface BackupRestoreProps {
  onBackup: () => void | Promise<void>;
  onRestore: (content: string) => void | Promise<void>;
}

export default function BackupRestore({ onBackup, onRestore }: BackupRestoreProps) {
  const handleRestore = async () => {
    try {
      const res = await DocumentPicker.pickSingle({ type: [DocumentPicker.types.allFiles] });
      const content = await FileSystem.readFile(res.uri, 'utf8');
      await onRestore(content);
      Alert.alert('Restore', 'Backup restored successfully!');
    } catch (err) {
      if (!DocumentPicker.isCancel(err)) {
        Alert.alert('Error', 'Failed to restore backup');
      }
    }
  };

  return (
    <View style={styles.container}>
      <Button title="Backup Chat History" onPress={onBackup} />
      <View style={{ height: 20 }} />
      <Button title="Restore Chat History" onPress={handleRestore} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
});
