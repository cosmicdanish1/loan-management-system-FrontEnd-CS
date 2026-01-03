import React, { useState, useRef, useEffect } from 'react';
import { User, Bell, LogOut, Settings, ChevronDown } from 'lucide-react';
import { useAuth } from '../auth/context/AuthContext';

export const UserProfileMenu: React.FC = () => {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications] = useState(3); // Placeholder for notification count
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!user) return null;

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      logout();
    }
  };

  return (
    <div className="flex items-center gap-4" ref={menuRef}>
      {/* Notification Icon */}
      <button
        className="relative p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-all duration-200"
        title="Notifications"
      >
        <Bell className="w-5 h-5" />
        {notifications > 0 && (
          <span className="absolute top-0 right-0 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
            {notifications}
          </span>
        )}
      </button>

      {/* User Profile Dropdown */}
      <div className="relative">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-all duration-200"
        >
          {/* User Avatar */}
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
            {user.username?.charAt(0).toUpperCase() || 'U'}
          </div>

          {/* Username */}
          <span className="font-medium text-sm">{user.username}</span>

          {/* Dropdown Arrow */}
          <ChevronDown
            className={`w-4 h-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''
              }`}
          />
        </button>

        {/* Dropdown Menu */}
        {isOpen && (
          <div className="absolute right-0 mt-2 w-56 bg-white border border-gray-200 rounded-lg shadow-lg py-2 z-50">
            {/* User Info Section */}
            <div className="px-4 py-3 border-b border-gray-200">
              <p className="text-sm font-semibold text-gray-900">
                {user.username}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {user.email || `${user.username}@example.com`}
              </p>
              {user.role && (
                <p className="text-xs text-blue-600 mt-1 font-medium">
                  Role: {user.role}
                </p>
              )}
            </div>

            {/* Menu Items */}
            <div className="py-1">
              <button
                onClick={() => {
                  setIsOpen(false);
                  if (window.electronAPI?.openNewWindow) {
                    window.electronAPI.openNewWindow('/my-profile');
                  } else {
                    window.location.hash = '#/my-profile';
                  }
                }}
                className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors duration-150"
              >
                <User className="w-4 h-4" />
                My Profile
              </button>

              <button
                onClick={() => {
                  setIsOpen(false);
                  // Navigate to settings
                  if (window.electronAPI?.openNewWindow) {
                    window.electronAPI.openNewWindow('/change-password');
                  }
                }}
                className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors duration-150"
              >
                <Settings className="w-4 h-4" />
                Change Password
              </button>
            </div>

            {/* Logout */}
            <div className="border-t border-gray-200 pt-1">
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors duration-150"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserProfileMenu;
