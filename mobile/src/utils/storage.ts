import AsyncStorage from '@react-native-async-storage/async-storage';
import RNFS from 'react-native-fs';

// Save chat backup locally as a file
export async function saveToFile(content: string): Promise<void> {
  const path = RNFS.DocumentDirectoryPath + '/chat_backup.json';
  await RNFS.writeFile(path, content, 'utf8');
}

// Read backup file content
export async function readFromFile(path: string): Promise<string> {
  return RNFS.readFile(path, 'utf8');
}

// AsyncStorage helpers for messages
export async function saveMessages(messages: any[]): Promise<void> {
  await AsyncStorage.setItem('messages', JSON.stringify(messages));
}

export async function loadMessages(): Promise<any[]> {
  const json = await AsyncStorage.getItem('messages');
  return json ? JSON.parse(json) : [];
}
