import React, { useEffect, useState } from "react";
import axios from "axios";
import { getToken } from "../utils/api";
import '../styles/chat.module.css'; 
export default function QRLogin() {
  const [qrCode, setQRCode] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    generateQR();
  }, []);

  async function generateQR() {
    setLoading(true);
    try {
      const res = await axios.get("/api/auth/qr-token", {
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      setQRCode(res.data.qrCode);
    } catch {
      alert("Failed to generate QR");
    }
    setLoading(false);
  }

  return (
    <div className="qr-login">
      <h2>Login on Mobile</h2>
      {loading ? <p>Generating QR...</p> : qrCode ? <img src={qrCode} alt="QR Code" /> : <button onClick={generateQR}>Generate QR</button>}
      <p>Scan with your mobile app for instant login.</p>
    </div>
  );
}
