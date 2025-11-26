import React from "react";
import styles from "../styles/chat.module.css";

export default function MessageItem({ sender, timestamp, message, device, synced = true }) {
  const senderClass = sender === "web" ? styles.fromWeb : styles.fromMobile;
  const isWeb = sender === "web";

  return (
    <div className={`${styles.msgItem} ${senderClass}`} style={{
      opacity: synced ? 1 : 0.7, // ✅ Slightly fade unsynced messages
    }}>
      <div className={styles.msgHeader}>
        <span className={styles.sender}>
          {isWeb ? "Web" : "Mobile"}
          {/* ✅ Only show device if it's mobile and not the default device ID */}
          {!isWeb && device && device !== "webdev-id" && ` (${device})`}
          {/* ✅ Show sync status indicator */}
          {!synced && (
            <span style={{ 
              marginLeft: '8px', 
              fontSize: '11px',
              background: '#fbbf24',
              color: '#92400e',
              padding: '2px 6px',
              borderRadius: '3px',
              fontWeight: '600'
            }}>
              ⏳ PENDING
            </span>
          )}
        </span>
        <span className={styles.time}>
          {new Date(timestamp).toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit' 
          })}
        </span>
      </div>
      <div className={styles.msgContent}>
        <p>{message || "(Empty message)"}</p>
      </div>
    </div>
  );
}
