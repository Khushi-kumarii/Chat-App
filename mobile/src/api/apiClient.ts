import axios from 'axios';

const API_URL = 'http://localhost:4000/api';

const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 10000,
});

apiClient.interceptors.response.use(
  response => response,
  error => {
    // You may handle global error logging here
    return Promise.reject(error);
  }
);

export default apiClient;
