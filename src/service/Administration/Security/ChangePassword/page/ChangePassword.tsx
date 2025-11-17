import React, { useState } from 'react';
import { Save, RotateCcw, Eye, EyeOff } from 'lucide-react';

interface ChangePasswordProps {
  className?: string;
}

interface FormData {
  userName: string;
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

interface FormErrors {
  userName?: string;
  currentPassword?: string;
  newPassword?: string;
  confirmPassword?: string;
  general?: string;
}

const ChangePassword: React.FC<ChangePasswordProps> = ({
  className = ''
}) => {
  const [formData, setFormData] = useState<FormData>({
    userName: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isLoading, setIsLoading] = useState(false);

  const updateField = (field: keyof FormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: undefined
      }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.userName.trim()) {
      newErrors.userName = 'Username is required';
    }

    if (!formData.currentPassword) {
      newErrors.currentPassword = 'Current password is required';
    }

    if (!formData.newPassword) {
      newErrors.newPassword = 'New password is required';
    } else if (formData.newPassword.length < 8) {
      newErrors.newPassword = 'Password must be at least 8 characters';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.newPassword !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const isFormValid = (): boolean => {
    return !!(formData.userName.trim() &&
      formData.currentPassword &&
      formData.newPassword &&
      formData.confirmPassword &&
      formData.newPassword === formData.confirmPassword &&
      formData.newPassword.length >= 8);
  };

  const submitPasswordChange = async () => {
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    try {
      // Call API to change password
      const response = await fetch('http://localhost:3000/api/v1/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: formData.userName,
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert('Password changed successfully!');
        resetForm();
      } else {
        setErrors({ general: data.message || 'Failed to change password. Please check your current password.' });
      }
    } catch (error) {
      console.error('Error changing password:', error);
      setErrors({ general: 'Failed to connect to server. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      userName: '',
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    });
    setErrors({});
  };

  const [showPassword, setShowPassword] = React.useState({
    current: false,
    new: false,
    confirm: false
  });

  const togglePasswordVisibility = (field: keyof typeof showPassword) => {
    setShowPassword(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitPasswordChange();
  };

  const handleReset = () => {
    resetForm();
    setShowPassword({
      current: false,
      new: false,
      confirm: false
    });
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br from-blue-50 via-slate-50 to-blue-100 p-2 sm:p-4 lg:p-6 ${className}`}>
      <div className="max-w-4xl mx-auto">
        {/* Window Container - Matching the screenshot layout */}
        <div className="bg-white rounded-lg shadow-xl border border-slate-300 overflow-hidden">

          {/* Title Bar - Matching the screenshot */}
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-3 sm:px-4 lg:px-6 py-4 border-b border-blue-700">
            <h1 className="text-white font-semibold text-base sm:text-lg lg:text-xl tracking-wide text-center">
              Change Password
            </h1>
          </div>

          {/* Main Content Area - Responsive layout */}
          <div className="p-4 sm:p-6 lg:p-8 bg-gradient-to-b from-slate-50 to-white">

            <form onSubmit={handleSubmit} className="space-y-6">

              {/* User Name and Current Password Section */}
              <div className="space-y-4 sm:space-y-6">

                {/* User Name */}
                <div className="flex flex-col lg:flex-row lg:items-center gap-3 lg:gap-6">
                  <label className="text-purple-700 font-semibold text-sm sm:text-base min-w-fit lg:w-32">
                    User Name
                  </label>
                  <input
                    type="text"
                    value={formData.userName}
                    onChange={(e) => updateField('userName', e.target.value)}
                    className={`flex-1 max-w-lg px-4 py-3 border-2 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 text-sm ${errors.userName ? 'border-red-300 focus:border-red-400' : 'border-slate-300 focus:border-blue-500'
                      }`}
                    placeholder="Enter your username"
                  />
                </div>
                {errors.userName && (
                  <p className="text-red-500 text-sm lg:ml-38">{errors.userName}</p>
                )}

                {/* Current Password */}
                <div className="flex flex-col lg:flex-row lg:items-center gap-3 lg:gap-6">
                  <label className="text-purple-700 font-semibold text-sm sm:text-base min-w-fit lg:w-32">
                    Password
                  </label>
                  <div className="relative flex-1 max-w-lg">
                    <input
                      type={showPassword.current ? 'text' : 'password'}
                      value={formData.currentPassword}
                      onChange={(e) => updateField('currentPassword', e.target.value)}
                      className={`w-full px-4 py-3 pr-12 border-2 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 text-sm ${errors.currentPassword ? 'border-red-300 focus:border-red-400' : 'border-slate-300 focus:border-blue-500'
                        }`}
                      placeholder="Enter current password"
                    />
                    <button
                      type="button"
                      onClick={() => togglePasswordVisibility('current')}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-700 transition-colors duration-200"
                    >
                      {showPassword.current ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
                {errors.currentPassword && (
                  <p className="text-red-500 text-sm lg:ml-38">{errors.currentPassword}</p>
                )}
              </div>

              {/* New Password Section - Matching screenshot grouping */}
              <div className="border-2 border-slate-300 rounded-lg p-4 sm:p-6 bg-gradient-to-r from-slate-50 to-white">
                <h2 className="text-purple-700 font-semibold text-sm sm:text-base mb-4 sm:mb-6">
                  New Password
                </h2>

                <div className="space-y-4 sm:space-y-6">

                  {/* New Password */}
                  <div className="flex flex-col lg:flex-row lg:items-center gap-3 lg:gap-6">
                    <label className="text-purple-700 font-semibold text-sm sm:text-base min-w-fit lg:w-32">
                      New Password
                    </label>
                    <div className="relative flex-1 max-w-lg">
                      <input
                        type={showPassword.new ? 'text' : 'password'}
                        value={formData.newPassword}
                        onChange={(e) => updateField('newPassword', e.target.value)}
                        className={`w-full px-4 py-3 pr-12 border-2 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 text-sm ${errors.newPassword ? 'border-red-300 focus:border-red-400' : 'border-slate-300 focus:border-blue-500'
                          }`}
                        placeholder="Enter new password"
                      />
                      <button
                        type="button"
                        onClick={() => togglePasswordVisibility('new')}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-700 transition-colors duration-200"
                      >
                        {showPassword.new ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>
                  {errors.newPassword && (
                    <p className="text-red-500 text-sm lg:ml-38">{errors.newPassword}</p>
                  )}

                  {/* Confirm Password */}
                  <div className="flex flex-col lg:flex-row lg:items-center gap-3 lg:gap-6">
                    <label className="text-purple-700 font-semibold text-sm sm:text-base min-w-fit lg:w-32">
                      Confirm Password
                    </label>
                    <div className="relative flex-1 max-w-lg">
                      <input
                        type={showPassword.confirm ? 'text' : 'password'}
                        value={formData.confirmPassword}
                        onChange={(e) => updateField('confirmPassword', e.target.value)}
                        className={`w-full px-4 py-3 pr-12 border-2 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 text-sm ${errors.confirmPassword ? 'border-red-300 focus:border-red-400' : 'border-slate-300 focus:border-blue-500'
                          }`}
                        placeholder="Confirm new password"
                      />
                      <button
                        type="button"
                        onClick={() => togglePasswordVisibility('confirm')}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-700 transition-colors duration-200"
                      >
                        {showPassword.confirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>
                  {errors.confirmPassword && (
                    <p className="text-red-500 text-sm lg:ml-38">{errors.confirmPassword}</p>
                  )}
                </div>
              </div>

              {/* General Error Display */}
              {errors.general && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <p className="text-red-700 text-sm">{errors.general}</p>
                </div>
              )}

              {/* Action Buttons - Responsive */}
              <div className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-6 border-t border-slate-200">
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={isLoading}
                  className="flex items-center gap-2 w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-medium rounded-lg shadow-md transition-all duration-200 disabled:cursor-not-allowed text-sm"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset Form
                </button>
                <button
                  type="submit"
                  disabled={!isFormValid() || isLoading}
                  className="flex items-center gap-2 w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-gray-400 disabled:to-gray-500 text-white font-medium rounded-lg shadow-md transition-all duration-200 disabled:cursor-not-allowed text-sm"
                >
                  {isLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Changing...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      Change Password
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChangePassword;