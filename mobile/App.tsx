import React from 'react';
import { AuthProvider } from './src/context/AuthContext';
import { ChatProvider } from './src/context/ChatContext';
import Navigator from './src/navigation';

export default function App() {
  return (
    <AuthProvider>
      <ChatProvider>
        <Navigator />
      </ChatProvider>
    </AuthProvider>
  );
}
