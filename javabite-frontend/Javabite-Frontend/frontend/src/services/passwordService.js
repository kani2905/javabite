import axios from 'axios';

const API_URL = 'http://localhost:8080/api/auth';

export const passwordService = {
  // Request OTP
  async requestOtp(email) {
    try {
      const response = await axios.post(`${API_URL}/forgot-password`, { email });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to send OTP' };
    }
  },

  // Verify OTP
  async verifyOtp(email, otp) {
    try {
      const response = await axios.post(`${API_URL}/verify-otp`, { email, otp });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Invalid OTP' };
    }
  },

  // Reset Password
  async resetPassword(resetToken, newPassword, confirmPassword) {
    try {
      const response = await axios.post(`${API_URL}/reset-password`, {
        resetToken,
        newPassword,
        confirmPassword
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to reset password' };
    }
  }
};