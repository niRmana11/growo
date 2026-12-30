import api from './api';

// Register new user
export const authService = {
  register: async (email, password, name) => {
    try {
      const response = await api.post('/auth/register', {
        email,
        password,
        name,
      });

      if (response.data.success) {
        // Token is now set as HttpOnly cookie automatically
        return response.data.data.user;
      }

      throw new Error(response.data.message || 'Registration failed');
    } catch (error) {
      throw new Error(error.response?.data?.message || error.message || 'Registration failed');
    }
  },

  // Login user
  login: async (email, password) => {
    try {
      const response = await api.post('/auth/login', {
        email,
        password,
      });

      if (response.data.success) {
        // Token is now set as HttpOnly cookie automatically
        return response.data.data.user;
      }

      throw new Error(response.data.message || 'Login failed');
    } catch (error) {
      throw new Error(error.response?.data?.message || error.message || 'Login failed');
    }
  },

  // Get current user profile
  getProfile: async () => {
    try {
      const response = await api.get('/auth/profile');

      if (response.data.success) {
        return response.data.data;
      }

      throw new Error(response.data.message || 'Failed to fetch profile');
    } catch (error) {
      throw new Error(error.response?.data?.message || error.message || 'Failed to fetch profile');
    }
  },

  // Logout (cookie cleared by server)
  logout: async () => {
    try {
      // Call backend logout endpoint (clears authToken cookie)
      const response = await api.post('/auth/logout');
      return response.data;
    } catch (error) {
      console.error('Logout error:', error);
      // Don't throw - logout should always succeed on frontend
      return { success: true, message: 'Logged out' };
    }
  },

  // Request password reset email
  forgotPassword: async (email) => {
    try {
      const response = await api.post('/auth/forgot-password', { email });
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || error.message || 'Unable to send reset email'
      );
    }
  },

  // Complete password reset with token from email link
  resetPassword: async (token, password) => {
    try {
      const response = await api.post('/auth/reset-password', { token, password });
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || error.message || 'Unable to reset password'
      );
    }
  },
};
