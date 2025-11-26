import React, { useEffect, useState } from "react";
import { apiGet, apiPost, clearToken, getToken, apiGetQRToken, apiLogout } from "../utils/api";
import MessageItem from "./MessageItem";
import BackupControls from "./BackupControls";
import LoadingSpinner from "./LoadingSpinner";
import styles from "../styles/chat.module.css";
import { useRouter } from "next/router";

const deviceSecret = "webdevicesecret";

export default function ChatScreen() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [qrCode, setQRCode] = useState("");
  const [qrLoading, setQRLoading] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [isOnline, setIsOnline] = useState(true); // ✅ Network status
  const [offlineQueue, setOfflineQueue] = useState([]); // ✅ Offline message queue
  const router = useRouter();

  // ✅ Monitor network status
  useEffect(() => {
    const updateOnlineStatus = () => {
      const online = navigator.onLine;
      const wasOffline = !isOnline;
      setIsOnline(online);
            
      // ✅ Sync queued messages when back online
      if (online && wasOffline && offlineQueue.length > 0) {
        console.log('🔄 Network restored, syncing offline messages...');
        syncOfflineMessages();
      }
    };

    // Check initial status
    updateOnlineStatus();

    // Listen for network changes
    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);

    return () => {
      window.removeEventListener('online', updateOnlineStatus);
      window.removeEventListener('offline', updateOnlineStatus);
    };
  }, [isOnline, offlineQueue]);

  useEffect(() => {
    if (!getToken()) {
      router.push("/login");
    } else {
      fetchMessages();
    }
  }, []);

  async function fetchMessages() {
    setLoading(true);
    try {
      const res = await apiGet("/chat", deviceSecret);
      const rawMessages = res.data.messages || [];
      const messagesData = rawMessages.map((m, index) => ({
        id: `${m.timestamp}-${index}`,
        sender: m.sender || "web",
        timestamp: m.timestamp || new Date().toISOString(),
        message: m.message || "",
        device: m.device || "webdev-id",
        synced: true, // ✅ Mark server messages as synced
      }));

      setMessages(messagesData);

    } catch (err) {
      console.error("Fetch error:", err);
      if (isOnline) {
        alert("Error fetching messages");
      }
    }
    setLoading(false);
  }

  // ✅ Sync offline messages when back online
  async function syncOfflineMessages() {
    if (offlineQueue.length === 0) return;
    
    const successfulSyncs = [];
    const failedMessages = [];
    
    for (const queuedMsg of offlineQueue) {
      try {
        await apiPost(
          "/chat",
          { sender: "web", message: queuedMsg.message, deviceId: "webdev-id" },
          deviceSecret
        );
        successfulSyncs.push(queuedMsg.id);
        
        // Update message in UI to show as synced
        setMessages(prev => prev.map(m => 
          m.id === queuedMsg.id ? { ...m, synced: true } : m
        ));
        
      } catch (err) {
        console.error(`❌ Failed to sync: "${queuedMsg.message}"`, err);
        failedMessages.push(queuedMsg);
      }
    }
    
    // Remove successfully synced messages from queue
    setOfflineQueue(failedMessages);
    
    if (failedMessages.length === 0) {
      console.log(' All offline messages synced successfully!');
      // Refresh to get latest server state and avoid duplicates
      await fetchMessages();
    } else {
      console.warn(`⚠️ ${failedMessages.length} messages failed to sync`);
    }
  }

  async function handleSend() {
    if (!input.trim()) return;
    
    const messageText = input;
    setInput(""); // Clear input immediately for better UX

    // ✅ Check if offline
    if (!isOnline) {
    
      
      // Create offline message with unique ID
      const offlineMsg = {
        id: `offline-${Date.now()}-${Math.random()}`,
        sender: "web",
        timestamp: new Date().toISOString(),
        message: messageText,
        device: "webdev-id",
        synced: false, // ✅ Mark as not synced
      };
      
      // Add to UI immediately (optimistic UI update)
      setMessages(prev => [...prev, offlineMsg]);
      
      // Add to offline queue for later sync
      setOfflineQueue(prev => [...prev, offlineMsg]);
      
      return;
    }

    // ✅ Online - send normally
    setLoading(true);
    try {
      await apiPost(
        "/chat",
        { sender: "web", message: messageText, deviceId: "webdev-id" },
        deviceSecret
      );
      await fetchMessages(); // Refresh to get server timestamp and ID
    } catch (err) {
      console.error("Send failed:", err);
      alert("Send message failed");
      // Re-add to input if send fails
      setInput(messageText);
    }
    setLoading(false);
  }

  async function handleLogout() {
    try {
      await apiLogout(deviceSecret);
    } catch (err) {
      console.log("Logout API failed, but clearing token anyway");
    }
    clearToken();
    router.push("/login");
  }

  async function generateQR() {
    setQRLoading(true);
    try {
      const res = await apiGetQRToken();
      setQRCode(res.data.qrCode);
      setShowQRModal(true);
    } catch (err) {
      console.error(err);
      alert("Failed to generate QR");
    }
    setQRLoading(false);
  }

  return (
    <div className={styles.chatContainer}>
      <header className={styles.chatHeader}>
        <h2 className={styles.title}>
          Personal Chat App
          {/* ✅ Network status indicator */}
          <span style={{ 
            marginLeft: '10px', 
            fontSize: '14px',
            color: isOnline ? '#10b981' : '#ef4444'
          }}>
            {isOnline ? '🟢 Online' : '🔴 Offline'}
          </span>
        </h2>
        <div className={styles.headerActions}>
          <button onClick={generateQR} className={styles.qrBtn}>Login on Mobile</button>
          <button onClick={handleLogout} className={styles.logoutBtn}>Logout</button>
        </div>
      </header>

      {/* ✅ Offline queue warning banner */}
      {offlineQueue.length > 0 && (
        <div style={{ 
          background: '#fff3cd', 
          color: '#856404',
          padding: '12px 20px', 
          textAlign: 'center',
          borderBottom: '2px solid #ffc107',
          fontWeight: '500'
        }}>
          ⚠️ {offlineQueue.length} message{offlineQueue.length > 1 ? 's' : ''} waiting to sync
          {!isOnline && ' (will sync when online)'}
        </div>
      )}

      <section className={styles.messages}>
        {loading && <LoadingSpinner />}
        {messages.length === 0 && !loading && (
          <p style={{ textAlign: 'center', color: '#888' }}>No messages yet. Say hi! 👋</p>
        )}
        {messages.map((msg) => (
          <MessageItem 
            key={msg.id} 
            {...msg}
            synced={msg.synced} // ✅ Pass sync status
          />
        ))}
      </section>

      <div className={styles.inputBar}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          placeholder={isOnline ? "Type a message..." : "Offline - messages will queue"}
          disabled={loading}
        />
        <button 
          onClick={handleSend} 
          className={styles.sendBtn}
          disabled={loading}
          title={isOnline ? "Send message" : "Queue message (will send when online)"}
        >
          📤 {isOnline ? 'Send' : 'Queue'}
        </button>
      </div>

      <BackupControls fetchMessages={fetchMessages} />

{showQRModal && (
  <div 
    className={styles.modalOverlay} 
    onClick={() => setShowQRModal(false)}
    style={{
      animation: 'fadeIn 0.3s ease-out'
    }}
  >
    <div 
      className={styles.qrModal} 
      onClick={(e) => e.stopPropagation()}
      style={{
        animation: 'slideUp 0.4s ease-out'
      }}
    >
      <button 
        className={styles.closeBtn} 
        onClick={() => setShowQRModal(false)}
        aria-label="Close modal"
      >
        ✕
      </button>
      
      <div className={styles.qrHeader}>
        <div className={styles.qrIcon}>📱</div>
        <h3>Scan with Mobile App</h3>
        <p className={styles.qrSubtitle}>
          Open the mobile app and scan this QR code to login instantly
        </p>
      </div>

      <div className={styles.qrCodeContainer}>
        {qrLoading ? (
          <div className={styles.qrLoading}>
            <div className={styles.spinner}></div>
            <p>Generating secure QR code...</p>
          </div>
        ) : qrCode ? (
          <>
            <div className={styles.qrCodeWrapper}>
              <img 
                src={qrCode} 
                alt="QR Code for Mobile Login" 
                className={styles.qrImage}
              />
              <div className={styles.scannerOverlay}>
                <div className={styles.scannerLine}></div>
              </div>
            </div>
            <div className={styles.qrInstructions}>
              <div className={styles.instructionStep}>
                <span className={styles.stepNumber}>1</span>
                <span>Open mobile app</span>
              </div>
              <div className={styles.instructionStep}>
                <span className={styles.stepNumber}>2</span>
                <span>Tap "Scan QR Code"</span>
              </div>
              <div className={styles.instructionStep}>
                <span className={styles.stepNumber}>3</span>
                <span>Point camera at code</span>
              </div>
            </div>
          </>
        ) : (
          <button 
            onClick={generateQR}
            className={styles.generateBtn}
          >
            Generate QR Code
          </button>
        )}
      </div>

      {qrCode && (
        <div className={styles.qrTimer}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d="M8 0C3.6 0 0 3.6 0 8s3.6 8 8 8 8-3.6 8-8-3.6-8-8-8zm0 14c-3.3 0-6-2.7-6-6s2.7-6 6-6 6 2.7 6 6-2.7 6-6 6z"/>
            <path d="M8 4v4.5l3.5 2.1-.8 1.4L6 9V4h2z"/>
          </svg>
          <span>Code expires in 5 minutes</span>
        </div>
      )}
    </div>
  </div>
)}

    </div>
  );
}
