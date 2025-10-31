import React, { useState } from 'react';
import { LogOut, Users, X, Calendar, Clock } from 'lucide-react';

interface LogoutUserProps {
  className?: string;
}

interface FormData {
  userName: string;
  loginDate: string;
  loginTime: string;
}

const LogoutUser: React.FC<LogoutUserProps> = ({
  className = ''
}) => {
  const [formData, setFormData] = useState<FormData>({
    userName: '',
    loginDate: '',
    loginTime: ''
  });

  const [isLoading, setIsLoading] = useState(false);

  const updateField = (field: keyof FormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleLogout = async () => {
    if (!formData.userName.trim()) {
      alert('Please enter a username');
      return;
    }

    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      alert(`User "${formData.userName}" has been logged out successfully!`);
      handleClear();
    } catch (error) {
      alert('Failed to logout user. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleShowUsers = async () => {
    setIsLoading(true);
    try {
      // Simulate API call to fetch users
      await new Promise(resolve => setTimeout(resolve, 1000));
      alert('Showing active users list...');
    } catch (error) {
      alert('Failed to fetch users list.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleExit = () => {
    if (formData.userName || formData.loginDate || formData.loginTime) {
      if (window.confirm('Are you sure you want to exit? Any unsaved changes will be lost.')) {
        handleClear();
      }
    }
  };

  const handleClear = () => {
    setFormData({
      userName: '',
      loginDate: '',
      loginTime: ''
    });
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br from-blue-50 via-slate-50 to-blue-100 p-2 sm:p-4 lg:p-6 ${className}`}>
      <div className="max-w-4xl mx-auto">
        {/* Window Container - Matching the screenshot layout */}
        <div className="bg-white rounded-lg shadow-xl border border-slate-300 overflow-hidden">

          {/* Title Bar - Matching the screenshot with close button */}
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-3 sm:px-4 lg:px-6 py-4 border-b border-blue-700 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-6 h-6 bg-white/20 rounded flex items-center justify-center">
                <LogOut className="w-4 h-4 text-white" />
              </div>
              <h1 className="text-white font-semibold text-base sm:text-lg lg:text-xl tracking-wide">
                Set Logout Time For User
              </h1>
            </div>
            <button
              onClick={handleExit}
              className="w-8 h-8 bg-red-500 hover:bg-red-600 rounded flex items-center justify-center transition-colors duration-200"
            >
              <X className="w-5 h-5 text-white" />
            </button>
          </div>

          {/* Main Content Area - Responsive layout */}
          <div className="p-4 sm:p-6 lg:p-8 bg-gradient-to-b from-slate-50 to-white">

            {/* Form Section - Matching screenshot layout */}
            <div className="border-2 border-slate-300 rounded-lg p-4 sm:p-6 lg:p-8 bg-white shadow-sm">
              <div className="space-y-6">

                {/* User Name */}
                <div className="flex flex-col lg:flex-row lg:items-center gap-3 lg:gap-8">
                  <label className="text-purple-700 font-semibold text-sm sm:text-base min-w-fit lg:w-32 flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    User Name
                  </label>
                  <input
                    type="text"
                    value={formData.userName}
                    onChange={(e) => updateField('userName', e.target.value)}
                    className="flex-1 max-w-lg px-4 py-3 border-2 border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm"
                    placeholder="Enter username to logout"
                  />
                </div>

                {/* Login Date */}
                <div className="flex flex-col lg:flex-row lg:items-center gap-3 lg:gap-8">
                  <label className="text-purple-700 font-semibold text-sm sm:text-base min-w-fit lg:w-32 flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Login Date
                  </label>
                  <input
                    type="date"
                    value={formData.loginDate}
                    onChange={(e) => updateField('loginDate', e.target.value)}
                    className="flex-1 max-w-lg px-4 py-3 border-2 border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm"
                  />
                </div>

                {/* Login Time */}
                <div className="flex flex-col lg:flex-row lg:items-center gap-3 lg:gap-8">
                  <label className="text-purple-700 font-semibold text-sm sm:text-base min-w-fit lg:w-32 flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    Login Time
                  </label>
                  <input
                    type="time"
                    value={formData.loginTime}
                    onChange={(e) => updateField('loginTime', e.target.value)}
                    className="flex-1 max-w-lg px-4 py-3 border-2 border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Action Buttons - Matching screenshot layout */}
            <div className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-8">
              
              {/* LogOut Button */}
              <button
                onClick={handleLogout}
                disabled={isLoading}
                className="flex items-center gap-2 w-full sm:w-auto min-w-[140px] px-6 py-3 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 disabled:from-gray-400 disabled:to-gray-500 text-white font-medium rounded-lg shadow-md transition-all duration-200 disabled:cursor-not-allowed text-sm justify-center"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Processing...
                  </>
                ) : (
                  <>
                    <LogOut className="w-4 h-4" />
                    <span className="underline">L</span>ogOut
                  </>
                )}
              </button>

              {/* Show Users Button */}
              <button
                onClick={handleShowUsers}
                disabled={isLoading}
                className="flex items-center gap-2 w-full sm:w-auto min-w-[140px] px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-gray-400 disabled:to-gray-500 text-white font-medium rounded-lg shadow-md transition-all duration-200 disabled:cursor-not-allowed text-sm justify-center"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Loading...
                  </>
                ) : (
                  <>
                    <Users className="w-4 h-4" />
                    Show <span className="underline">U</span>sers
                  </>
                )}
              </button>

              {/* Exit Button */}
              <button
                onClick={handleExit}
                disabled={isLoading}
                className="flex items-center gap-2 w-full sm:w-auto min-w-[140px] px-6 py-3 bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 disabled:from-gray-400 disabled:to-gray-500 text-white font-medium rounded-lg shadow-md transition-all duration-200 disabled:cursor-not-allowed text-sm justify-center"
              >
                <X className="w-4 h-4" />
                <span className="underline">E</span>xit
              </button>
            </div>

            {/* Info Section */}
            <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-blue-800 text-sm">
                <strong>Instructions:</strong> Enter the username to force logout. Optionally specify login date and time to target specific sessions.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LogoutUser;
