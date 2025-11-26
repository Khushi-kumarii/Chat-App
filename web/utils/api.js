import axios from "axios";

// In-memory session token
let sessionToken = null;

// --- Token Handling ---
export function setToken(token) {
  sessionToken = token;
  localStorage.setItem("token", token);
}

export function getToken() {
  if (!sessionToken) {
    sessionToken = localStorage.getItem("token");
  }
  return sessionToken;
}

// Clear token
export function clearToken() {
  sessionToken = null;
  localStorage.removeItem("token");
}

// --- Axios Helpers ---
function getHeaders(deviceSecret) {
  const headers = {};
  const token = getToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;
  if (deviceSecret) headers["x-device-secret"] = deviceSecret;
  return headers;
}

// ✅ Helper to handle token refresh from response headers
function handleTokenRefresh(response) {
  const newToken = response.headers['x-session-token'];
  if (newToken) {
    setToken(newToken);
  }
  return response;
}

// GET request
export async function apiGet(path, deviceSecret = null) {
  try {
    const response = await axios.get(`http://localhost:4000/api${path}`, {
      headers: getHeaders(deviceSecret),
    });
    return handleTokenRefresh(response);
  } catch (error) {
    // ✅ Check for token refresh even on error
    if (error.response) {
      handleTokenRefresh(error.response);
    }
    throw error; // Re-throw the error for caller to handle
  }
}

// POST request
export async function apiPost(path, data = {}, deviceSecret = null) {
  try {
    const response = await axios.post(`http://localhost:4000/api${path}`, data, {
      headers: getHeaders(deviceSecret),
    });
    return handleTokenRefresh(response);
  } catch (error) {
    // ✅ Check for token refresh even on error
    if (error.response) {
      handleTokenRefresh(error.response);
    }
    throw error; // Re-throw the error for caller to handle
  }
}

// GET QR token
export async function apiGetQRToken() {
  return apiGet("/auth/qr-token");
}

// LOGOUT API
export async function apiLogout(deviceSecret) {
  return apiPost("/auth/logout", {}, deviceSecret);
}

export async function backupExport(deviceSecret) {
  return apiGet("/backup/export", deviceSecret);
}

export async function backupImport(backup, deviceSecret) {
  return apiPost("/backup/import", { backup }, deviceSecret);
}
