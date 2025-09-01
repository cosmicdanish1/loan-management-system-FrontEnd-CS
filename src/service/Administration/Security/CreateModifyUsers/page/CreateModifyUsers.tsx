// UserManagementInterface.tsx
import React from 'react';
import { useUserManagement } from '../hook/useUserManagement';
import type { UserLevel } from '../interface/types';

const CreateModifyUsers: React.FC = () => {
  const {
    formData,
    selectedDefaultRights,
    selectedRightsAllot,
    setSelectedDefaultRights,
    setSelectedRightsAllot,
    updateFormData,
    moveRights,
    moveAllRights,
    validateForm,
    resetForm
  } = useUserManagement();

  const userLevels: { value: UserLevel | '', label: string }[] = [
    { value: '', label: 'Select Level' },
    { value: 'admin', label: 'Admin' },
    { value: 'manager', label: 'Manager' },
    { value: 'user', label: 'User' },
    { value: 'guest', label: 'Guest' }
  ];

  const handleDefaultRightsSelection = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selected = Array.from(e.target.selectedOptions, option => option.value);
    setSelectedDefaultRights(selected);
  };

  const handleRightsAllotSelection = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selected = Array.from(e.target.selectedOptions, option => option.value);
    setSelectedRightsAllot(selected);
  };

  const handleMoveSelected = (direction: 'right' | 'left') => {
    if (direction === 'right') {
      moveRights('default', 'allot');
    } else {
      moveRights('allot', 'default');
    }
  };

  const handleMoveAll = (direction: 'right' | 'left') => {
    if (direction === 'right') {
      moveAllRights('default', 'allot');
    } else {
      moveAllRights('allot', 'default');
    }
  };

  const handleSave = () => {
    if (validateForm()) {
      console.log('User Data:', formData);
      alert('User created/modified successfully!');
      resetForm();
    } else {
      alert('Please fill all required fields correctly and ensure passwords match.');
    }
  };


  return (
    <div className="min-h-screen bg-gray-300 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-blue-600 text-white text-center py-3 mb-4 border-2 border-gray-800 shadow-md">
          <h1 className="text-lg font-bold tracking-wider">CREATE/MODIFY USER</h1>
        </div>

        {/* Main Form Container */}
        <div className="bg-gray-200 border-2 border-gray-600 p-6 shadow-lg">
          {/* Top Form Fields */}
          <div className="space-y-4 mb-6">
            {/* User Name */}
            <div className="grid grid-cols-4 gap-4 items-center">
              <label className="text-sm font-medium text-gray-800 text-right">
                User Name
              </label>
              <input
                type="text"
                value={formData.userName}
                onChange={(e) => updateFormData('userName', e.target.value)}
                className="col-span-2 px-3 py-2 border-2 border-gray-500 bg-white focus:outline-none focus:border-blue-600 font-mono"
              />
              <div></div>
            </div>

            {/* Password */}
            <div className="grid grid-cols-4 gap-4 items-center">
              <label className="text-sm font-medium text-gray-800 text-right">
                Password
              </label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => updateFormData('password', e.target.value)}
                className="col-span-1 px-3 py-2 border-2 border-gray-500 bg-white focus:outline-none focus:border-blue-600 font-mono"
              />
              <div className="col-span-2"></div>
            </div>

            {/* Confirm Password */}
            <div className="grid grid-cols-4 gap-4 items-center">
              <label className="text-sm font-medium text-gray-800 text-right">
                Confirm Password
              </label>
              <input
                type="password"
                value={formData.confirmPassword}
                onChange={(e) => updateFormData('confirmPassword', e.target.value)}
                className="col-span-1 px-3 py-2 border-2 border-gray-500 bg-white focus:outline-none focus:border-blue-600 font-mono"
              />
              <div className="col-span-2"></div>
            </div>
          </div>

          {/* User Level and Checkbox Section */}
          <div className="border-2 border-gray-600 p-4 mb-6 bg-gray-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <label className="text-sm font-medium text-gray-800">
                  UserLevel
                </label>
                <select 
                  value={formData.userLevel}
                  onChange={(e) => updateFormData('userLevel', e.target.value)}
                  className="px-3 py-2 border-2 border-gray-500 bg-white focus:outline-none focus:border-blue-600 font-mono"
                >
                  {userLevels.map((level) => (
                    <option key={level.value} value={level.value}>
                      {level.label}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={formData.allowPassTransactions}
                  onChange={(e) => updateFormData('allowPassTransactions', e.target.checked)}
                  className="w-5 h-5 border-2 border-gray-500"
                />
                <label className="text-sm font-medium text-gray-800">
                  Allow To Pass Transactions
                </label>
              </div>
            </div>
          </div>

          {/* Rights Management Section */}
          <div className="grid grid-cols-5 gap-4 items-start">
            {/* Default Rights */}
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-800 mb-2">
                Default Rights
              </label>
              <select
                multiple
                value={selectedDefaultRights}
                onChange={handleDefaultRightsSelection}
                className="w-full h-64 px-3 py-2 border-2 border-gray-500 bg-white focus:outline-none focus:border-blue-600 font-mono text-sm"
              >
                {formData.defaultRights.map((right: string, index: number) => (
                  <option key={index} value={right} className="py-1 hover:bg-blue-100">
                    {right}
                  </option>
                ))}
              </select>
            </div>

            {/* Transfer Buttons */}
            <div className="flex flex-col items-center justify-center space-y-3">
              <button
                onClick={() => handleMoveSelected('right')}
                disabled={selectedDefaultRights.length === 0}
                className="w-12 h-10 bg-gray-300 border-2 border-gray-600 hover:bg-gray-400 disabled:opacity-50 disabled:cursor-not-allowed font-bold text-lg shadow-sm"
                title="Move selected rights"
              >
                &gt;
              </button>
              <button
                onClick={() => handleMoveAll('right')}
                disabled={formData.defaultRights.length === 0}
                className="w-12 h-10 bg-gray-300 border-2 border-gray-600 hover:bg-gray-400 disabled:opacity-50 disabled:cursor-not-allowed font-bold text-lg shadow-sm"
                title="Move all rights"
              >
                &gt;&gt;
              </button>
              <button
                onClick={() => handleMoveSelected('left')}
                disabled={selectedRightsAllot.length === 0}
                className="w-12 h-10 bg-gray-300 border-2 border-gray-600 hover:bg-gray-400 disabled:opacity-50 disabled:cursor-not-allowed font-bold text-lg shadow-sm"
                title="Move selected rights back"
              >
                &lt;
              </button>
              <button
                onClick={() => handleMoveAll('left')}
                disabled={formData.rightsAllot.length === 0}
                className="w-12 h-10 bg-gray-300 border-2 border-gray-600 hover:bg-gray-400 disabled:opacity-50 disabled:cursor-not-allowed font-bold text-lg shadow-sm"
                title="Move all rights back"
              >
                &lt;&lt;
              </button>
            </div>

            {/* Rights Allot */}
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-800 mb-2">
                Rights Allot
              </label>
              <select
                multiple
                value={selectedRightsAllot}
                onChange={handleRightsAllotSelection}
                className="w-full h-64 px-3 py-2 border-2 border-gray-500 bg-white focus:outline-none focus:border-blue-600 font-mono text-sm"
              >
                {formData.rightsAllot.map((right: string, index: number) => (
                  <option key={index} value={right} className="py-1 hover:bg-blue-100">
                    {right}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-center mt-6 space-x-6">
          <button
            onClick={resetForm}
            className="px-8 py-3 bg-gray-400 text-white border-2 border-gray-600 hover:bg-gray-500 font-medium shadow-md transition-colors"
          >
            Reset
          </button>
          <button
            onClick={handleSave}
            className="px-8 py-3 bg-blue-600 text-white border-2 border-blue-800 hover:bg-blue-700 font-medium shadow-md transition-colors"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateModifyUsers;