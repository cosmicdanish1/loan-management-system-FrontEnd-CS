// DefaultRightsInterface.tsx
import React from 'react';
import { useDefaultRights } from '../hook/useDefaultRights';
import type { MenuRight } from '../interface/types';

const RoleManagement: React.FC = () => {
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

  return (
    <div className="min-h-screen bg-gray-300 p-4">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="bg-blue-600 text-white text-center py-3 mb-1 border-2 border-gray-800 shadow-md">
          <h1 className="text-lg font-bold tracking-wider">DEFAULT RIGHTS FOR USERLEVEL</h1>
        </div>

        {/* User Level Selection */}
        <div className="bg-gray-200 border-2 border-gray-600 p-4 mb-1 shadow-sm">
          <div className="flex items-center gap-4">
            <label className="text-sm font-medium text-gray-800 min-w-fit">
              User Level
            </label>
            <select
              value={selectedUserLevel}
              onChange={(e) => updateUserLevel(e.target.value)}
              className="flex-1 px-3 py-2 border-2 border-gray-500 bg-blue-600 text-white focus:outline-none focus:border-blue-800 font-medium"
            >
              {userLevels.map((level) => (
                <option key={level.value} value={level.value} className="bg-blue-600 text-white">
                  {level.label}
                </option>
              ))}
            </select>
            <button className="px-4 py-2 bg-gray-400 border-2 border-gray-600 text-gray-800 font-bold hover:bg-gray-500">
              ...
            </button>
          </div>
        </div>

        {/* Menu Description Section */}
        <div className="bg-gray-200 border-2 border-gray-600 shadow-lg">
          {/* Menu Description Header */}
          <div className="bg-gray-300 border-b-2 border-gray-600 p-3 flex items-center justify-between">
            <h2 className="text-sm font-medium text-gray-800">Menu Description</h2>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-600">
                {getSelectedRightsCount()} of {getTotalRightsCount()} selected
              </span>
              <button 
                className="w-6 h-6 bg-gray-400 border border-gray-600 hover:bg-gray-500 flex items-center justify-center"
                title="Collapse/Expand"
              >
                <span className="text-xs font-bold">^</span>
              </button>
            </div>
          </div>

          {/* Rights List */}
          <div className="p-4 bg-gray-100 max-h-96 overflow-y-auto">
            <div className="space-y-1">
              {formData.menuRights.map((right: MenuRight) => (
                <div 
                  key={right.id}
                  className="flex items-center gap-3 py-1 hover:bg-gray-200 cursor-pointer"
                  onClick={() => toggleMenuRight(right.id)}
                >
                  <input
                    type="checkbox"
                    checked={right.isSelected}
                    onChange={() => toggleMenuRight(right.id)}
                    disabled={!right.isEnabled}
                    className="w-4 h-4 border-2 border-gray-500 bg-white focus:outline-none cursor-pointer"
                  />
                  <span className="text-sm font-medium text-blue-800 min-w-fit">
                    {right.code}
                  </span>
                  <span className="text-sm text-gray-700 flex-1">
                    {right.description}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Scroll indicator at bottom */}
          <div className="bg-gray-300 border-t-2 border-gray-600 p-1 flex justify-end">
            <button className="w-6 h-6 bg-gray-400 border border-gray-600 hover:bg-gray-500 flex items-center justify-center">
              <span className="text-xs font-bold">v</span>
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-center mt-6 space-x-4">
          <button
            onClick={handleSelectAll}
            className="px-6 py-2 bg-green-600 text-white border-2 border-green-800 hover:bg-green-700 font-medium shadow-md transition-colors"
          >
            Select All
          </button>
          <button
            onClick={handleDeselectAll}
            className="px-6 py-2 bg-orange-600 text-white border-2 border-orange-800 hover:bg-orange-700 font-medium shadow-md transition-colors"
          >
            Deselect All
          </button>
          <button
            onClick={resetForm}
            className="px-6 py-2 bg-gray-500 text-white border-2 border-gray-700 hover:bg-gray-600 font-medium shadow-md transition-colors"
          >
            Reset
          </button>
          <button
            onClick={handleSave}
            disabled={!selectedUserLevel}
            className="px-6 py-2 bg-blue-600 text-white border-2 border-blue-800 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium shadow-md transition-colors"
          >
            Save Rights
          </button>
        </div>

        {/* Status Bar */}
        {selectedUserLevel && (
          <div className="mt-4 p-3 bg-blue-100 border-2 border-blue-300 rounded">
            <div className="text-sm text-blue-800">
              <strong>User Level:</strong> {selectedUserLevel.toUpperCase()} | 
              <strong> Selected Rights:</strong> {getSelectedRightsCount()} | 
              <strong> Total Available:</strong> {getTotalRightsCount()}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RoleManagement;