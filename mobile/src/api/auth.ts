import axios from 'axios';

const API_URL = 'http://localhost:4000/api';

interface LoginResponse {
  userId: string;
  sessionToken: string;
}

export async function loginWithQrTokenApi(token: string): Promise<LoginResponse> {
  const response = await axios.post<LoginResponse>(`${API_URL}/auth/login-qr`, { token });
  if (response.status === 200) return response.data;
  throw new Error('Login failed');
}

export async function refreshTokenApi(sessionToken: string): Promise<string> {
  const response = await axios.post<{ token: string }>(`${API_URL}/auth/refresh-token`, { token: sessionToken });
  if (response.status === 200) return response.data.token;
  throw new Error('Token refresh failed');
}
