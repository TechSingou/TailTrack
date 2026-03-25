// auth-service.js
// P1 fix: use VITE_API_URL env var — was hardcoded http://localhost:3000
import axios from 'axios';

const API_URL = `${import.meta.env.VITE_API_URL}/api/auth/`;

class AuthService {
  async login(user) {
    const response = await axios.post(API_URL + 'signin', {
      email: user.email,
      password: user.password,
    });
    if (response.data.accessToken) {
      localStorage.setItem('user', JSON.stringify(response.data));
    }
    return response.data;
  }

  logout() {
    localStorage.removeItem('user');
  }

  async register(user) {
    return axios.post(API_URL + 'signup', {
      firstName: user.firstName,
      email: user.email,
      password: user.password,
    });
  }
}

export default new AuthService();
