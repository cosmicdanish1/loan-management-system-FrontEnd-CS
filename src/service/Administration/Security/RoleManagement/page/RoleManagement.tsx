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
    <div className={`h-screen bg-white flex flex-col overflow-auto ${className}`}>
      {/* Main Content Area */}
      <div className="flex-1 p-3 overflow-auto">
        <div className="max-w-6xl mx-auto">

          {/* User Level Selection Section */}
          <div className="border border-slate-200 rounded p-3 mb-3 bg-slate-50 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">

              {/* User Level Label and Dropdown */}
              <div className="flex items-center gap-3 flex-1">
                <label className="text-purple-700 font-semibold text-sm min-w-fit">
                  User Level
                </label>
                <select
                  value={selectedUserLevel}
                  onChange={(e) => updateUserLevel(e.target.value)}
                  className="flex-1 px-3 py-2 bg-blue-600 text-white font-medium border border-blue-700 rounded focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm"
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
                className="flex items-center justify-center w-10 h-10 bg-slate-200 hover:bg-slate-300 border border-slate-300 rounded transition-colors"
                title="More options"
              >
                <MoreHorizontal className="w-5 h-5 text-slate-700" />
              </button>
            </div>
          </div>

          {/* Menu Description Section */}
          <div className="border border-slate-200 rounded bg-white shadow-sm overflow-hidden">

            {/* Menu Description Header */}
            <div className="bg-slate-50 border-b border-slate-200 p-2">
              <div className="flex items-center justify-between">
                <h2 className="text-slate-700 font-semibold text-sm">
                  Menu Description
                </h2>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-600 hidden sm:inline">
                    {getSelectedRightsCount()} of {getTotalRightsCount()} selected
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={handleSelectAll}
                      className="flex items-center gap-1 px-2 py-1 bg-green-100 hover:bg-green-200 text-green-700 rounded text-xs transition-colors"
                      title="Select All"
                    >
                      <CheckSquare className="w-3 h-3" />
                      <span className="hidden sm:inline">All</span>
                    </button>
                    <button
                      onClick={handleDeselectAll}
                      className="flex items-center gap-1 px-2 py-1 bg-red-100 hover:bg-red-200 text-red-700 rounded text-xs transition-colors"
                      title="Deselect All"
                    >
                      <Square className="w-3 h-3" />
                      <span className="hidden sm:inline">None</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Rights List */}
            <div className="max-h-64 overflow-y-auto bg-white">
              <div className="divide-y divide-slate-100">
                {formData.menuRights.map((right: MenuRight) => (
                  <div
                    key={right.id}
                    className="flex items-center gap-2 p-2 hover:bg-slate-50 cursor-pointer transition-colors"
                    onClick={() => toggleMenuRight(right.id)}
                  >
                    <input
                      type="checkbox"
                      checked={right.isSelected}
                      onChange={() => toggleMenuRight(right.id)}
                      disabled={!right.isEnabled}
                      className="w-4 h-4 text-blue-600 border border-slate-300 rounded focus:ring-blue-500 focus:ring-2 cursor-pointer"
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
            <div className="bg-slate-50 border-t border-slate-200 p-2">
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span>
                  {getSelectedRightsCount()} rights selected
                </span>
                <span>
                  Total: {getTotalRightsCount()} available
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row justify-center items-center gap-3 mt-3 pt-3 border-t border-slate-200">
            <button
              onClick={resetForm}
              className="flex items-center gap-2 w-full sm:w-auto px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white font-medium rounded shadow transition-colors text-sm"
            >
              <RotateCcw className="w-4 h-4" />
              Reset Form
            </button>
            <button
              onClick={handleSave}
              disabled={!selectedUserLevel}
              className="flex items-center gap-2 w-full sm:w-auto px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium rounded shadow transition-colors disabled:cursor-not-allowed text-sm"
            >
              <Save className="w-4 h-4" />
              Save Rights
            </button>
          </div>

          {/* Status Information */}
          {selectedUserLevel && (
            <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded shadow-sm">
              <div className="text-sm text-blue-800 space-y-1">
                <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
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
  );
};

export default RoleManagement;
