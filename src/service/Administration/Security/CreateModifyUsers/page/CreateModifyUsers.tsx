import React from 'react';
import { ChevronRight, ChevronsRight, ChevronLeft, ChevronsLeft, Save, RotateCcw } from 'lucide-react';
import { useUserManagement } from '../hook/useUserManagement';
import type { UserLevel } from '../interface/types';

interface CreateModifyUsersProps {
  className?: string;
}

const CreateModifyUsers: React.FC<CreateModifyUsersProps> = ({
  className = ''
}) => {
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
    <div className={`h-screen bg-white flex flex-col overflow-auto ${className}`}>
      {/* Main Content Area */}
      <div className="flex-1 p-3 overflow-auto">
        <div className="max-w-5xl mx-auto">
            
            {/* Top Form Fields */}
            <div className="space-y-3 mb-3">
              
              {/* User Name */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                <label className="text-purple-700 font-semibold text-sm min-w-fit sm:w-32">
                  User Name
                </label>
                <input
                  type="text"
                  value={formData.userName}
                  onChange={(e) => updateFormData('userName', e.target.value)}
                  className="flex-1 max-w-md px-3 py-2 border border-slate-300 rounded bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  placeholder="Enter username"
                />
              </div>

              {/* Password */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                <label className="text-purple-700 font-semibold text-sm min-w-fit sm:w-32">
                  Password
                </label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => updateFormData('password', e.target.value)}
                  className="w-full sm:w-48 px-3 py-2 border border-slate-300 rounded bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  placeholder="Enter password"
                />
              </div>

              {/* Confirm Password */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                <label className="text-purple-700 font-semibold text-sm min-w-fit sm:w-32">
                  Confirm Password
                </label>
                <input
                  type="password"
                  value={formData.confirmPassword}
                  onChange={(e) => updateFormData('confirmPassword', e.target.value)}
                  className="w-full sm:w-48 px-3 py-2 border border-slate-300 rounded bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  placeholder="Confirm password"
                />
              </div>
            </div>

            {/* User Level and Checkbox Section */}
            <div className="border border-slate-200 rounded p-3 mb-3 bg-slate-50 shadow-sm">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
                
                {/* UserLevel Dropdown */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                  <label className="text-purple-700 font-semibold text-sm min-w-fit">
                    UserLevel
                  </label>
                  <select 
                    value={formData.userLevel}
                    onChange={(e) => updateFormData('userLevel', e.target.value)}
                    className="px-3 py-2 border border-slate-300 rounded bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm min-w-32"
                  >
                    {userLevels.map((level) => (
                      <option key={level.value} value={level.value}>
                        {level.label}
                      </option>
                    ))}
                  </select>
                </div>
                
                {/* Allow Transactions Checkbox */}
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="allowTransactions"
                    checked={formData.allowPassTransactions}
                    onChange={(e) => updateFormData('allowPassTransactions', e.target.checked)}
                    className="w-4 h-4 text-blue-600 border border-slate-300 rounded focus:ring-blue-500 focus:ring-2"
                  />
                  <label htmlFor="allowTransactions" className="text-slate-700 font-medium text-sm">
                    Allow To Pass Transactions
                  </label>
                </div>
              </div>
            </div>

            {/* Rights Management Section */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-3 items-start">
              
              {/* Default Rights */}
              <div className="lg:col-span-2">
                <label className="block text-purple-700 font-semibold text-sm mb-2">
                  Default Rights
                </label>
                <select
                  multiple
                  value={selectedDefaultRights}
                  onChange={handleDefaultRightsSelection}
                  className="w-full h-48 px-3 py-2 border border-slate-300 rounded bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                >
                  {formData.defaultRights.map((right: string, index: number) => (
                    <option key={index} value={right} className="py-1">
                      {right}
                    </option>
                  ))}
                </select>
              </div>

              {/* Transfer Buttons */}
              <div className="flex lg:flex-col items-center justify-center gap-2 order-3 lg:order-2">
                <button
                  onClick={() => handleMoveSelected('right')}
                  disabled={selectedDefaultRights.length === 0}
                  className="flex items-center justify-center w-10 h-10 bg-slate-200 hover:bg-slate-300 border border-slate-300 rounded disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  title="Move selected rights"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleMoveAll('right')}
                  disabled={formData.defaultRights.length === 0}
                  className="flex items-center justify-center w-10 h-10 bg-slate-200 hover:bg-slate-300 border border-slate-300 rounded disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  title="Move all rights"
                >
                  <ChevronsRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleMoveSelected('left')}
                  disabled={selectedRightsAllot.length === 0}
                  className="flex items-center justify-center w-10 h-10 bg-slate-200 hover:bg-slate-300 border border-slate-300 rounded disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  title="Move selected rights back"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleMoveAll('left')}
                  disabled={formData.rightsAllot.length === 0}
                  className="flex items-center justify-center w-10 h-10 bg-slate-200 hover:bg-slate-300 border border-slate-300 rounded disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  title="Move all rights back"
                >
                  <ChevronsLeft className="w-4 h-4" />
                </button>
              </div>

              {/* Rights Allot */}
              <div className="lg:col-span-2 order-2 lg:order-3">
                <label className="block text-purple-700 font-semibold text-sm mb-2">
                  Rights Allot
                </label>
                <select
                  multiple
                  value={selectedRightsAllot}
                  onChange={handleRightsAllotSelection}
                  className="w-full h-48 px-3 py-2 border border-slate-300 rounded bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                >
                  {formData.rightsAllot.map((right: string, index: number) => (
                    <option key={index} value={right} className="py-1">
                      {right}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row justify-center items-center gap-3 mt-3 pt-3 border-t border-slate-200">
              <button
                onClick={resetForm}
                className="flex items-center gap-2 w-full sm:w-auto px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white font-medium rounded shadow transition-colors text-sm"
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </button>
              <button
                onClick={handleSave}
                className="flex items-center gap-2 w-full sm:w-auto px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded shadow transition-colors text-sm"
              >
                <Save className="w-4 h-4" />
                Save User
              </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default CreateModifyUsers;
