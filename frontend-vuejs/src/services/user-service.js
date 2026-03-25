// user-service.js
// P1 fix: use VITE_API_URL env var — was hardcoded
import axios from 'axios';
import authHeader from './auth-header.js';

const API_URL = `${import.meta.env.VITE_API_URL}/api/test/`;

class UserService {
  async getUserBoard() {
    return axios.get(API_URL + 'user', { headers: authHeader() });
  }
}

export default new UserService();
