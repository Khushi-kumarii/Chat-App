import React, { useState, useRef } from "react";
import styles from "../styles/chat.module.css";
import { decryptFallback } from "../utils/encryption";
import { backupExport, backupImport } from "../utils/api";

const deviceSecret = "webdevicesecret";

export default function BackupControls({ fetchMessages }) {
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef();

  // --- EXPORT BACKUP ---
  async function handleExport() {
    setLoading(true);
    try {
      const res = await backupExport(deviceSecret);
      const dataStr =
        "data:text/json;charset=utf-8," +
        encodeURIComponent(JSON.stringify(res.data.backup));

      const link = document.createElement("a");
      link.href = dataStr;
      link.download = "chat-backup.json";
      link.click();
    } catch (err) {
      console.error("Export failed:", err);
      alert("Export failed");
    }
    setLoading(false);
  }

  // --- IMPORT BACKUP ---
  async function handleImport(evt) {
    setLoading(true);
    const file = evt.target.files?.[0];
    if (!file) return setLoading(false);

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const backup = JSON.parse(e.target.result);

        // Convert backup to format backend expects
        const convertedBackup = backup.map((m) => {
          let plainMessage = "";

          // ✅ Decrypt if encrypted, otherwise use as-is
          if (m.ciphertext) {
            plainMessage = decryptFallback(m.ciphertext, deviceSecret);
          } else if (m.message) {
            plainMessage = m.message;
          }

          console.log('Converting message:', {
            hasCiphertext: !!m.ciphertext,
            hasMessage: !!m.message,
            decrypted: plainMessage
          });

          // ✅ Return with 'message' field - backend will encrypt it
          return {
            sender: m.sender,
            timestamp: m.timestamp,
            device: m.device,
            message: plainMessage,  // ✅ Send plain text, backend will encrypt
          };
        });

        // Import to backend
        await backupImport(convertedBackup, deviceSecret);
        await fetchMessages();
        alert("Backup imported successfully!");
      } catch (err) {
        console.error("Import failed:", err);
        alert("Import failed: " + err.message);
      }

      setLoading(false);
      fileInputRef.current.value = "";
    };

    reader.readAsText(file);
  }

  return (
    <div className={styles.backupControlsWrapper}>
      <button
        onClick={handleExport}
        disabled={loading}
        className={styles.backupBtn}
      >
        {loading ? "Processing..." : "Export Backup"}
      </button>

      <label className={styles.backupInputLabel}>
        Import Backup
        <input
          type="file"
          accept="application/json"
          onChange={handleImport}
          disabled={loading}
          ref={fileInputRef}
          className={styles.backupFileInput}
        />
      </label>
    </div>
  );
}
