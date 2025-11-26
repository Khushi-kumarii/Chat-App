import axios from 'axios';

const API_URL = 'http://localhost:4000/api';

export interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  timestamp: number;
  // add more fields if needed
}

/**
 * Fetch chat messages for authenticated user
 * @param sessionToken - Bearer token for authorization
 * @returns Array of ChatMessage objects
 */
export async function fetchMessagesApi(sessionToken: string): Promise<ChatMessage[]> {
  const response = await axios.get<ChatMessage[]>(`${API_URL}/chat/messages`, {
    headers: { Authorization: `Bearer ${sessionToken}` },
  });
  if (response.status === 200) {
    return response.data;
  }
  throw new Error('Failed to fetch messages');
}

/**
 * Send a chat message
 * @param sessionToken - Bearer token for authorization
 * @param message - ChatMessage object to send
 */
export async function sendMessageApi(sessionToken: string, message: ChatMessage): Promise<void> {
  const response = await axios.post(`${API_URL}/chat/message`, message, {
    headers: { Authorization: `Bearer ${sessionToken}` },
  });
  if (response.status !== 200) {
    throw new Error('Failed to send message');
  }
}
