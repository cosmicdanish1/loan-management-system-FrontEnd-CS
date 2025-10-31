import React from 'react';
import { MoreHorizontal, Save, RotateCcw, CheckSquare, Square } from 'lucide-react';
import { useDefaultRights } from '../hook/useDefaultRights';
import type { MenuRight } from '../interface/types';

interface RoleManagementProps {
  className?: string;
}

const RoleManagement: React.FC<RoleManagementProps> = ({
  className = ''
}) => {
  const {
    formData,
    selectedUserLevel,
    updateUserLevel,
    toggleMenuRight,
    toggleAllRights,
    saveDefaultRights,
    resetForm,
    getSelectedRightsCount,
    getTotalRightsCount
  } = useDefaultRights();

  const userLevels = [
    { value: '', label: 'Select User Level' },
    { value: 'admin', label: 'Admin' },
    { value: 'manager', label: 'Manager' },
    { value: 'supervisor', label: 'Supervisor' },
    { value: 'user', label: 'User' },
    { value: 'guest', label: 'Guest' }
  ];

  const handleSelectAll = () => {
    toggleAllRights(true);
  };

  const handleDeselectAll = () => {
    toggleAllRights(false);
  };

  const handleSave = () => {
    if (!selectedUserLevel) {
      alert('Please select a user level first.');
      return;
    }
    saveDefaultRights();
  };

  const handleMoreOptions = () => {
    console.log('More options clicked');
    // Additional options functionality would go here
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br from-blue-50 via-slate-50 to-blue-100 p-2 sm:p-4 lg:p-6 ${className}`}>
      <div className="max-w-6xl mx-auto">
        {/* Window Container - Matching the screenshot layout */}
        <div className="bg-white rounded-lg shadow-xl border border-slate-300 overflow-hidden">

          {/* Title Bar - Matching the screenshot */}
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-3 sm:px-4 lg:px-6 py-4 border-b border-blue-700">
            <h1 className="text-white font-semibold text-base sm:text-lg lg:text-xl tracking-wide text-center">
              DEFAULT RIGHTS FOR USERLEVEL
            </h1>
          </div>

          {/* Main Content Area - Responsive layout */}
          <div className="p-3 sm:p-4 lg:p-6 bg-gradient-to-b from-slate-50 to-white">

            {/* User Level Selection Section - Matching screenshot */}
            <div className="border-2 border-slate-300 rounded-lg p-4 mb-6 bg-gradient-to-r from-slate-50 to-white">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">

                {/* User Level Label and Dropdown */}
                <div className="flex items-center gap-3 flex-1">
                  <label className="text-purple-700 font-semibold text-sm sm:text-base min-w-fit">
                    User Level
                  </label>
                  <select
                    value={selectedUserLevel}
                    onChange={(e) => updateUserLevel(e.target.value)}
                    className="flex-1 px-3 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-medium border-2 border-blue-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all duration-200 text-sm"
                  >
                    {userLevels.map((level) => (
                      <option key={level.value} value={level.value} className="bg-blue-600 text-white">
                        {level.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* More Options Button */}
                <button
                  onClick={handleMoreOptions}
                  className="flex items-center justify-center w-10 h-10 bg-gradient-to-r from-slate-200 to-slate-300 hover:from-slate-300 hover:to-slate-400 border border-slate-400 rounded-lg transition-all duration-200 shadow-sm"
                  title="More options"
                >
                  <MoreHorizontal className="w-5 h-5 text-slate-700" />
                </button>
              </div>
            </div>

            {/* Menu Description Section - Matching screenshot */}
            <div className="border-2 border-slate-300 rounded-lg bg-white shadow-sm overflow-hidden">

              {/* Menu Description Header */}
              <div className="bg-gradient-to-r from-slate-100 to-slate-200 border-b border-slate-300 p-3 sm:p-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-slate-700 font-semibold text-sm sm:text-base">
                    Menu Description
                  </h2>
                  <div className="flex items-center gap-3">
                    <span className="text-xs sm:text-sm text-slate-600 hidden sm:inline">
                      {getSelectedRightsCount()} of {getTotalRightsCount()} selected
                    </span>
                    <div className="flex gap-2">
                      <button
                        onClick={handleSelectAll}
                        className="flex items-center gap-1 px-2 py-1 bg-green-100 hover:bg-green-200 text-green-700 rounded text-xs transition-colors duration-200"
                        title="Select All"
                      >
                        <CheckSquare className="w-3 h-3" />
                        <span className="hidden sm:inline">All</span>
                      </button>
                      <button
                        onClick={handleDeselectAll}
                        className="flex items-center gap-1 px-2 py-1 bg-red-100 hover:bg-red-200 text-red-700 rounded text-xs transition-colors duration-200"
                        title="Deselect All"
                      >
                        <Square className="w-3 h-3" />
                        <span className="hidden sm:inline">None</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Rights List - Responsive */}
              <div className="max-h-64 sm:max-h-80 lg:max-h-96 overflow-y-auto bg-white">
                <div className="divide-y divide-slate-100">
                  {formData.menuRights.map((right: MenuRight) => (
                    <div
                      key={right.id}
                      className="flex items-center gap-3 p-3 hover:bg-slate-50 cursor-pointer transition-colors duration-150"
                      onClick={() => toggleMenuRight(right.id)}
                    >
                      <input
                        type="checkbox"
                        checked={right.isSelected}
                        onChange={() => toggleMenuRight(right.id)}
                        disabled={!right.isEnabled}
                        className="w-4 h-4 text-blue-600 border-2 border-slate-300 rounded focus:ring-blue-500 focus:ring-2 cursor-pointer"
                      />
                      <span className="text-sm font-semibold text-blue-600 min-w-fit">
                        {right.code}
                      </span>
                      <span className="text-sm text-slate-700 flex-1">
                        {right.description}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Status Footer */}
              <div className="bg-gradient-to-r from-slate-50 to-slate-100 border-t border-slate-300 p-2 sm:p-3">
                <div className="flex items-center justify-between text-xs sm:text-sm text-slate-600">
                  <span>
                    {getSelectedRightsCount()} rights selected
                  </span>
                  <span>
                    Total: {getTotalRightsCount()} available
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons - Responsive */}
            <div className="flex flex-col sm:flex-row justify-center items-center gap-3 sm:gap-4 mt-8 pt-6 border-t border-slate-200">
              <button
                onClick={resetForm}
                className="flex items-center gap-2 w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white font-medium rounded-lg shadow-md transition-all duration-200 text-sm"
              >
                <RotateCcw className="w-4 h-4" />
                Reset Form
              </button>
              <button
                onClick={handleSave}
                disabled={!selectedUserLevel}
                className="flex items-center gap-2 w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-gray-400 disabled:to-gray-500 text-white font-medium rounded-lg shadow-md transition-all duration-200 disabled:cursor-not-allowed text-sm"
              >
                <Save className="w-4 h-4" />
                Save Rights
              </button>
            </div>

            {/* Status Information - Mobile Friendly */}
            {selectedUserLevel && (
              <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg">
                <div className="text-sm text-blue-800 space-y-1">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4">
                    <span><strong>User Level:</strong> {selectedUserLevel.toUpperCase()}</span>
                    <span><strong>Selected:</strong> {getSelectedRightsCount()} rights</span>
                    <span><strong>Available:</strong> {getTotalRightsCount()} total</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoleManagement;