import React from 'react';
import useAccessRecovery from '../hooks/useAccessRecovery';

// Main Component
const ModifyShortRecovery: React.FC = () => {
  const { 
    formData, 
    updateFormData, 
    navigateFirst, 
    navigatePrevious, 
    navigateNext, 
    navigateLast,
    addNewRecord,
    deleteRecord
  } = useAccessRecovery();

  return (
    <div className="p-4 bg-gray-400 min-h-screen">
      {/* Window Frame */}
      <div className="bg-gray-200 border-2 border-gray-500 shadow-xl max-w-5xl mx-auto" style={{ borderStyle: 'ridge' }}>
        {/* Title Bar */}
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-3 py-2 border-b border-blue-700 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-blue-300 border border-blue-800 flex items-center justify-center">
              <span className="text-xs text-blue-800">🔧</span>
            </div>
            <span className="text-white text-sm font-medium">Access Recovery</span>
          </div>
          <button className="w-6 h-6 bg-red-400 hover:bg-red-500 border border-red-600 flex items-center justify-center text-white text-xs font-bold" style={{ borderStyle: 'ridge' }}>
            ✕
          </button>
        </div>

        {/* Main Content */}
        <div className="p-4 bg-gray-200 space-y-4">
          
          {/* Select Wing Section */}
          <div className="flex items-center space-x-3">
            <label className="text-sm font-medium text-gray-800">Select Wing</label>
            <div className="relative flex-1">
              <input 
                type="text"
                value={formData.selectedWing}
                onChange={(e) => updateFormData('selectedWing', e.target.value)}
                className="px-3 py-2 border-2 border-gray-400 bg-white text-sm w-full max-w-2xl"
                style={{ borderStyle: 'inset' }}
              />
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                <div className="w-4 h-4 bg-gray-300 border border-gray-500 flex items-center justify-center text-xs" style={{ borderStyle: 'outset' }}>
                  ▼
                </div>
              </div>
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center space-x-1">
            {/* First Record Button */}
            <button 
              onClick={navigateFirst}
              className="px-3 py-2 bg-gray-300 hover:bg-gray-400 border border-gray-500 text-sm font-medium text-gray-800 flex items-center justify-center"
              style={{ borderStyle: 'outset' }}
            >
              ≪
            </button>

            {/* Previous Record Button */}
            <button 
              onClick={navigatePrevious}
              className="px-3 py-2 bg-gray-300 hover:bg-gray-400 border border-gray-500 text-sm font-medium text-gray-800 flex items-center justify-center"
              style={{ borderStyle: 'outset' }}
            >
              ‹
            </button>

            {/* Record Display */}
            <div className="px-4 py-2 bg-white border-2 border-gray-400 text-sm min-w-24 text-center" style={{ borderStyle: 'inset' }}>
              {formData.currentRecord} / {formData.totalRecords || 0}
            </div>

            {/* Next Record Button */}
            <button 
              onClick={navigateNext}
              className="px-3 py-2 bg-gray-300 hover:bg-gray-400 border border-gray-500 text-sm font-medium text-gray-800 flex items-center justify-center"
              style={{ borderStyle: 'outset' }}
            >
              ›
            </button>

            {/* Last Record Button */}
            <button 
              onClick={navigateLast}
              className="px-3 py-2 bg-gray-300 hover:bg-gray-400 border border-gray-500 text-sm font-medium text-gray-800 flex items-center justify-center"
              style={{ borderStyle: 'outset' }}
            >
              ≫
            </button>

            {/* Add New Record Button */}
            <button 
              onClick={addNewRecord}
              className="ml-4 px-3 py-2 bg-gray-300 hover:bg-gray-400 border border-gray-500 text-sm font-medium text-gray-800 flex items-center justify-center"
              style={{ borderStyle: 'outset' }}
              title="Add New Record"
            >
              <div className="w-4 h-4 border border-gray-600 bg-white flex items-center justify-center text-xs">
                +
              </div>
            </button>

            {/* Delete Record Button */}
            <button 
              onClick={deleteRecord}
              className="px-3 py-2 bg-gray-300 hover:bg-gray-400 border border-gray-500 text-sm font-medium text-gray-800 flex items-center justify-center"
              style={{ borderStyle: 'outset' }}
              title="Delete Record"
            >
              ×
            </button>
          </div>

          {/* Member Section */}
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium text-gray-800">Member</label>
              <span className="text-blue-600 text-lg font-bold">*</span>
            </div>

            {/* Member Data Grid */}
            <div className="border-2 border-gray-400 bg-white min-h-64" style={{ borderStyle: 'inset' }}>
              <div className="grid grid-cols-4 border-b border-gray-300">
                {/* Table Headers */}
                <div className="p-2 bg-gray-100 border-r border-gray-300 text-sm font-medium text-gray-700">ID</div>
                <div className="p-2 bg-gray-100 border-r border-gray-300 text-sm font-medium text-gray-700">Name</div>
                <div className="p-2 bg-gray-100 border-r border-gray-300 text-sm font-medium text-gray-700">Member No</div>
                <div className="p-2 bg-gray-100 text-sm font-medium text-gray-700">Status</div>
              </div>

              {/* Data Rows - Empty for now */}
              <div className="p-4 text-center text-gray-500">
                <span className="text-sm">No records to display</span>
              </div>
            </div>
          </div>

          {/* Bottom Section - Additional Controls */}
          <div className="flex justify-between items-center pt-4 border-t border-gray-400">
            <div className="text-sm text-gray-600">
              Ready
            </div>
            
            <div className="flex space-x-2">
              <button className="px-4 py-2 bg-gray-300 hover:bg-gray-400 border border-gray-500 text-sm font-medium text-gray-800" style={{ borderStyle: 'outset' }}>
                Refresh
              </button>
              <button className="px-4 py-2 bg-gray-300 hover:bg-gray-400 border border-gray-500 text-sm font-medium text-gray-800" style={{ borderStyle: 'outset' }}>
                Save
              </button>
              <button className="px-4 py-2 bg-gray-300 hover:bg-gray-400 border border-gray-500 text-sm font-medium text-gray-800" style={{ borderStyle: 'outset' }}>
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModifyShortRecovery;