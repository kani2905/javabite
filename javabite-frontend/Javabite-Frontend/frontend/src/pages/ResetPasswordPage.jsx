// src/pages/ResetPasswordPage.jsx
import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, Eye, EyeOff, ArrowLeft, CheckCircle } from 'lucide-react';
import { toast } from 'react-toastify';

const ResetPasswordPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    newPassword: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [resetToken, setResetToken] = useState('');
  const [email, setEmail] = useState('');

  useEffect(() => {
    console.log('📍 ResetPasswordPage - Location State:', location.state);
    console.log('📍 Reset Token from state:', location.state?.resetToken);
    console.log('📍 Email from state:', location.state?.email);
    
    if (location.state?.resetToken && location.state?.email) {
      const token = location.state.resetToken;
      console.log('✅ Token received from navigation');
      console.log('✅ Token:', token);
      console.log('✅ Token length:', token.length);
      console.log('✅ Token first 50 chars:', token.substring(0, Math.min(50, token.length)) + '...');
      
      setResetToken(token);
      setEmail(location.state.email);
    } else {
      console.error('❌ MISSING resetToken or email in location state!');
      console.error('❌ Location state keys:', Object.keys(location.state || {}));
      toast.error('Invalid reset link. Please start over.');
      navigate('/forgot-password');
    }
  }, [location, navigate]);

  useEffect(() => {
    // Calculate password strength
    const strength = calculatePasswordStrength(formData.newPassword);
    setPasswordStrength(strength);
  }, [formData.newPassword]);

  const calculatePasswordStrength = (password) => {
    let score = 0;
    if (!password) return 0;
    
    if (password.length >= 8) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;
    
    return score;
  };

  const getStrengthColor = (strength) => {
    if (strength === 0) return 'bg-gray-200';
    if (strength === 1) return 'bg-red-500';
    if (strength === 2) return 'bg-yellow-500';
    if (strength === 3) return 'bg-blue-500';
    return 'bg-green-500';
  };

  const getStrengthText = (strength) => {
    if (strength === 0) return 'Very Weak';
    if (strength === 1) return 'Weak';
    if (strength === 2) return 'Fair';
    if (strength === 3) return 'Good';
    return 'Strong';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    console.log('🚀 STARTING PASSWORD RESET');
    console.log('📧 Email:', email);
    console.log('🔑 Reset Token:', resetToken);
    console.log('🔑 New Password:', formData.newPassword);
    console.log('🔑 Confirm Password:', formData.confirmPassword);
    
    // Validation
    if (!formData.newPassword || !formData.confirmPassword) {
      toast.error('Please fill in all fields');
      return;
    }
    
    if (formData.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    
    if (formData.newPassword !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    
    if (passwordStrength < 2) {
      toast.error('Please choose a stronger password');
      return;
    }
    
    setLoading(true);
    
    try {
      console.log('📤 Sending request to backend...');
      
      const response = await fetch('http://localhost:8080/api/auth/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          resetToken: resetToken,
          newPassword: formData.newPassword,
          confirmPassword: formData.confirmPassword
        })
      });
      
      console.log('✅ Response received');
      console.log('📊 Response Status:', response.status);
      console.log('📊 Response OK:', response.ok);
      
      // Get content type
      const contentType = response.headers.get('content-type');
      console.log('📄 Content-Type:', contentType);
      
      let data;
      
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
        console.log('📦 JSON Data:', data);
      } else {
        const text = await response.text();
        console.log('📝 Text Response:', text);
        data = { message: text };
      }
      
      if (response.ok) {
        console.log('🎉 Password reset successful!');
        toast.success(data.message || 'Password reset successful!');
        navigate('/reset-success', { 
          state: { email: email } 
        });
      } else {
        console.log('❌ Password reset failed:', data.message);
        toast.error(data.message || 'Failed to reset password');
      }
    } catch (error) {
      console.error('💥 Error:', error);
      console.error('💥 Error name:', error.name);
      console.error('💥 Error message:', error.message);
      
      if (error instanceof SyntaxError) {
        toast.error('Server returned an invalid response format');
      } else if (error.name === 'TypeError' && error.message.includes('Failed to fetch')) {
        toast.error('Cannot connect to server. Make sure backend is running.');
      } else {
        toast.error('Network error. Please try again.');
      }
    } finally {
      setLoading(false);
      console.log('🏁 Password reset process completed');
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background */}
      <div 
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: 'url(https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=2070)',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-amber-900/90 via-orange-900/85 to-amber-800/90"></div>
      </div>

      <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md"
        >
          {/* Back Button */}
          <button
            onClick={() => navigate('/verify-otp')}
            className="mb-6 flex items-center gap-2 text-amber-200 hover:text-amber-100 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
            <span className="font-medium">Back to OTP</span>
          </button>

          {/* Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="bg-white/95 backdrop-blur-lg rounded-2xl shadow-2xl p-8"
          >
            {/* Header */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                <Lock className="w-8 h-8 text-green-600" />
              </div>
              <h1 className="text-2xl font-bold text-gray-800 mb-2">Create New Password</h1>
              <p className="text-gray-600">
                Set a new password for your account
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* New Password */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  New Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    value={formData.newPassword}
                    onChange={(e) => setFormData({...formData, newPassword: e.target.value})}
                    className="w-full pl-11 pr-12 py-3 border-2 border-gray-200 rounded-xl focus:border-amber-500 focus:ring-2 focus:ring-amber-200 transition-all outline-none"
                    placeholder="Enter new password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    {showNewPassword ? <EyeOff className="w-5 w-5" /> : <Eye className="w-5 w-5" />}
                  </button>
                </div>
                
                {/* Password Strength Meter */}
                {formData.newPassword && (
                  <div className="mt-3">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-gray-600">Password Strength:</span>
                      <span className={`font-semibold ${
                        passwordStrength === 0 ? 'text-gray-500' :
                        passwordStrength === 1 ? 'text-red-500' :
                        passwordStrength === 2 ? 'text-yellow-500' :
                        passwordStrength === 3 ? 'text-blue-500' : 'text-green-500'
                      }`}>
                        {getStrengthText(passwordStrength)}
                      </span>
                    </div>
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-300 ${getStrengthColor(passwordStrength)}`}
                        style={{ width: `${(passwordStrength / 4) * 100}%` }}
                      />
                    </div>
                    <ul className="mt-2 text-xs text-gray-500 space-y-1">
                      <li className={`flex items-center gap-1 ${formData.newPassword.length >= 8 ? 'text-green-600' : ''}`}>
                        {formData.newPassword.length >= 8 ? <CheckCircle className="h-3 w-3" /> : '○'} At least 8 characters
                      </li>
                      <li className={`flex items-center gap-1 ${/[A-Z]/.test(formData.newPassword) ? 'text-green-600' : ''}`}>
                        {/[A-Z]/.test(formData.newPassword) ? <CheckCircle className="h-3 w-3" /> : '○'} One uppercase letter
                      </li>
                      <li className={`flex items-center gap-1 ${/[0-9]/.test(formData.newPassword) ? 'text-green-600' : ''}`}>
                        {/[0-9]/.test(formData.newPassword) ? <CheckCircle className="h-3 w-3" /> : '○'} One number
                      </li>
                      <li className={`flex items-center gap-1 ${/[^A-Za-z0-9]/.test(formData.newPassword) ? 'text-green-600' : ''}`}>
                        {/[^A-Za-z0-9]/.test(formData.newPassword) ? <CheckCircle className="h-3 w-3" /> : '○'} One special character
                      </li>
                    </ul>
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                    className="w-full pl-11 pr-12 py-3 border-2 border-gray-200 rounded-xl focus:border-amber-500 focus:ring-2 focus:ring-amber-200 transition-all outline-none"
                    placeholder="Confirm new password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    {showConfirmPassword ? <EyeOff className="w-5 w-5" /> : <Eye className="w-5 w-5" />}
                  </button>
                </div>
                
                {/* Password Match Indicator */}
                {formData.confirmPassword && (
                  <p className={`mt-2 text-sm flex items-center gap-1 ${
                    formData.newPassword === formData.confirmPassword 
                      ? 'text-green-600' 
                      : 'text-red-600'
                  }`}>
                    {formData.newPassword === formData.confirmPassword 
                      ? <CheckCircle className="h-4 w-4" /> 
                      : '○'}
                    {formData.newPassword === formData.confirmPassword 
                      ? 'Passwords match' 
                      : 'Passwords do not match'}
                  </p>
                )}
              </div>

              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full py-3 bg-gradient-to-r from-green-500 to-green-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Resetting Password...
                  </span>
                ) : (
                  'Reset Password'
                )}
              </motion.button>
            </form>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default ResetPasswordPage;