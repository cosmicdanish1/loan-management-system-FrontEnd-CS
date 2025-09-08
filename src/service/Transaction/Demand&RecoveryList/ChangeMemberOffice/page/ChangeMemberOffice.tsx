import React from 'react';
import useChangeMemberDivision from '../hooks/useChangeMemberDivision';

// Main Component
const ChangeMemberOffice: React.FC = () => {
  const { formData, updateFormData, processMemberTransfer } = useChangeMemberDivision();

  return (
    <div className="p-4 bg-gray-300 min-h-screen">
      {/* Window Frame */}
      <div className="bg-gray-200 border-2 border-gray-400 shadow-lg max-w-4xl">
        {/* Title Bar */}
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-3 py-2 border-b border-blue-700">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-blue-300 border border-blue-800 flex items-center justify-center">
              <span className="text-xs text-blue-800">📄</span>
            </div>
            <span className="text-white text-sm font-medium">Change Member's Division........</span>
          </div>
        </div>

        {/* Main Content */}
        <div className="p-6 bg-gray-200 space-y-6">
          {/* Month and Year Row */}
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-3">
              <label className="text-sm font-medium text-gray-800 w-16">Month</label>
              <div className="relative">
                <select 
                  value={formData.month}
                  onChange={(e) => updateFormData('month', e.target.value)}
                  className="px-3 py-2 border-2 border-gray-400 bg-blue-100 text-sm font-semibold w-20 appearance-none"
                  style={{ backgroundColor: '#6B9BD2', color: 'white' }}
                >
                  <option value="JAN">JAN</option>
                  <option value="FEB">FEB</option>
                  <option value="MAR">MAR</option>
                  <option value="APR">APR</option>
                  <option value="MAY">MAY</option>
                  <option value="JUN">JUN</option>
                  <option value="JUL">JUL</option>
                  <option value="AUG">AUG</option>
                  <option value="SEP">SEP</option>
                  <option value="OCT">OCT</option>
                  <option value="NOV">NOV</option>
                  <option value="DEC">DEC</option>
                </select>
                <div className="absolute right-1 top-1/2 transform -translate-y-1/2 pointer-events-none">
                  <div className="w-4 h-4 bg-gray-300 border border-gray-500 flex items-center justify-center text-xs">
                    ▼
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <label className="text-sm font-medium text-gray-800 w-12">Year</label>
              <div className="relative">
                <select 
                  value={formData.year}
                  onChange={(e) => updateFormData('year', e.target.value)}
                  className="px-3 py-2 border-2 border-gray-400 bg-blue-100 text-sm font-semibold w-20 appearance-none"
                  style={{ backgroundColor: '#6B9BD2', color: 'white' }}
                >
                  <option value="2023">2023</option>
                  <option value="2024">2024</option>
                  <option value="2025">2025</option>
                  <option value="2026">2026</option>
                </select>
                <div className="absolute right-1 top-1/2 transform -translate-y-1/2 pointer-events-none">
                  <div className="w-4 h-4 bg-gray-300 border border-gray-500 flex items-center justify-center text-xs">
                    ▼
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Member Number Row */}
          <div className="flex items-center space-x-3">
            <label className="text-sm font-medium text-gray-800 w-20">Memb. No.</label>
            <div className="relative">
              <input 
                type="text"
                value={formData.memberNo}
                onChange={(e) => updateFormData('memberNo', e.target.value)}
                className="px-3 py-2 border-2 border-gray-400 bg-white text-sm w-64"
              />
              <span className="absolute -right-6 top-1/2 transform -translate-y-1/2 text-blue-600 text-lg font-bold">
                *
              </span>
            </div>
          </div>

          {/* Branch Number Row */}
          <div className="flex items-center space-x-3">
            <label className="text-sm font-medium text-gray-800 w-20">Branch No</label>
            <div className="relative">
              <input 
                type="text"
                value={formData.branchNo}
                onChange={(e) => updateFormData('branchNo', e.target.value)}
                className="px-3 py-2 border-2 border-gray-400 bg-white text-sm w-64"
              />
              <span className="absolute -right-6 top-1/2 transform -translate-y-1/2 text-blue-600 text-lg font-bold">
                *
              </span>
            </div>
          </div>

          {/* Separator Line */}
          <div className="border-t-2 border-gray-400 my-4"></div>

          {/* Change To New Branch Row */}
          <div className="flex items-center space-x-3">
            <label className="text-sm font-medium text-gray-800 w-24">Change To new Branch</label>
            <div className="relative flex-1">
              <select 
                value={formData.changeToNewBranch}
                onChange={(e) => updateFormData('changeToNewBranch', e.target.value)}
                className="px-3 py-2 border-2 border-gray-400 bg-white text-sm w-full max-w-2xl appearance-none"
              >
                <option value="">Select New Branch</option>
                <option value="001">Branch 001 - Main Office</option>
                <option value="002">Branch 002 - North Division</option>
                <option value="003">Branch 003 - South Division</option>
                <option value="004">Branch 004 - East Division</option>
                <option value="005">Branch 005 - West Division</option>
                <option value="006">Branch 006 - Central Division</option>
              </select>
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                <div className="w-4 h-4 bg-gray-300 border border-gray-500 flex items-center justify-center text-xs">
                  ▼
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-3 pt-4">
            <button 
              onClick={processMemberTransfer}
              className="px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium border border-blue-700 rounded"
            >
              Process Transfer
            </button>
            <button className="px-6 py-2 bg-gray-400 hover:bg-gray-500 text-white text-sm font-medium border border-gray-600 rounded">
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChangeMemberOffice;