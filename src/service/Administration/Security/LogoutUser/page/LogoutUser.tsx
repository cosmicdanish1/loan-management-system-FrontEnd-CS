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
    <div className={`h-screen flex flex-col overflow-auto bg-white ${className}`}>
      {/* Main Content Area */}
      <div className="flex-1 p-4 overflow-auto">
        <div className="max-w-2xl mx-auto space-y-4">

            {/* Form Section */}
            <div className="border border-slate-200 rounded p-4 bg-slate-50 shadow-sm">
              <div className="space-y-4">

                {/* User Name */}
                <div>
                  <label className="text-purple-700 font-semibold text-sm flex items-center gap-2 mb-2">
                    <Users className="w-4 h-4" />
                    User Name
                  </label>
                  <input
                    type="text"
                    value={formData.userName}
                    onChange={(e) => updateField('userName', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm"
                    placeholder="Enter username to logout"
                  />
                </div>

                {/* Login Date */}
                <div>
                  <label className="text-purple-700 font-semibold text-sm flex items-center gap-2 mb-2">
                    <Calendar className="w-4 h-4" />
                    Login Date
                  </label>
                  <input
                    type="date"
                    value={formData.loginDate}
                    onChange={(e) => updateField('loginDate', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm"
                  />
                </div>

                {/* Login Time */}
                <div>
                  <label className="text-purple-700 font-semibold text-sm flex items-center gap-2 mb-2">
                    <Clock className="w-4 h-4" />
                    Login Time
                  </label>
                  <input
                    type="time"
                    value={formData.loginTime}
                    onChange={(e) => updateField('loginTime', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              
              {/* Logout Button */}
              <button
                onClick={handleLogout}
                disabled={isLoading}
                className="flex items-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white font-medium rounded shadow transition-colors disabled:cursor-not-allowed text-sm justify-center"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Processing...
                  </>
                ) : (
                  <>
                    <LogOut className="w-4 h-4" />
                    <span className="underline">L</span>ogout
                  </>
                )}
              </button>

              {/* Show Users Button */}
              <button
                onClick={handleShowUsers}
                disabled={isLoading}
                className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium rounded shadow transition-colors disabled:cursor-not-allowed text-sm justify-center"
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
                className="flex items-center gap-2 px-4 py-2.5 bg-gray-600 hover:bg-gray-700 disabled:bg-gray-400 text-white font-medium rounded shadow transition-colors disabled:cursor-not-allowed text-sm justify-center"
              >
                <X className="w-4 h-4" />
                <span className="underline">E</span>xit
              </button>
            </div>

            {/* Info Section */}
            <div className="p-3 bg-blue-50 border border-blue-200 rounded shadow-sm">
              <p className="text-blue-800 text-sm">
                <strong>Instructions:</strong> Enter the username to force logout. Optionally specify login date and time to target specific sessions.
              </p>
            </div>
        </div>
      </div>
    </div>
  );
};

export default LogoutUser;
