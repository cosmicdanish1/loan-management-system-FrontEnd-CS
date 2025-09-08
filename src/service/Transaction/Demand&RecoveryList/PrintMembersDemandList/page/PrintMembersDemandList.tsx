import React from 'react';
import useDemandPrinting from '../hooks/useDemandPrinting';

// Main Component
const PrintMembersDemandList: React.FC = () => {
  const { formData, updateFormData, generateCrystalReport, exportToDetails } = useDemandPrinting();

  return (
    <div className="p-0 bg-gray-300 min-h-screen">
      {/* Window Frame */}
      <div className="bg-gradient-to-r from-blue-500 to-blue-600 border border-gray-400 shadow-lg">
        {/* Title Bar */}
        <div className="flex items-center justify-between px-2 py-1 bg-gradient-to-r from-blue-600 to-blue-700 border-b border-blue-800">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-blue-300 border border-blue-800 flex items-center justify-center">
              <span className="text-xs text-blue-800">📄</span>
            </div>
            <span className="text-white text-sm font-medium">Demand Printing</span>
          </div>
          <button className="w-6 h-6 bg-red-500 hover:bg-red-600 border border-red-700 flex items-center justify-center text-white text-xs">
            ✕
          </button>
        </div>

        {/* Main Content Area */}
        <div className="bg-gray-200 p-4">
          {/* Form Controls */}
          <div className="space-y-4">
            {/* Division/RO Row */}
            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium text-gray-800 w-20">Division/RO</label>
              <input 
                type="text"
                value={formData.divisionRO}
                onChange={(e) => updateFormData('divisionRO', e.target.value)}
                className="px-2 py-1 border border-gray-400 bg-white text-sm flex-1 max-w-lg"
              />
              <button className="px-2 py-1 bg-gray-300 border border-gray-400 hover:bg-gray-400 text-sm">
                ▼
              </button>
              <span className="text-red-600 text-lg">✱</span>
            </div>

            {/* Branch Row */}
            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium text-gray-800 w-20">Branch</label>
              <input 
                type="text"
                value={formData.branch}
                onChange={(e) => updateFormData('branch', e.target.value)}
                className="px-2 py-1 border border-gray-400 bg-white text-sm flex-1 max-w-lg"
              />
              <button className="px-2 py-1 bg-gray-300 border border-gray-400 hover:bg-gray-400 text-sm">
                ▼
              </button>
              <span className="text-red-600 text-lg">✱</span>
            </div>

            {/* Month, Year, Sort By Row */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <label className="text-sm font-medium text-gray-800">Month</label>
                <select 
                  value={formData.month}
                  onChange={(e) => updateFormData('month', e.target.value)}
                  className="px-2 py-1 border border-gray-400 bg-white text-sm w-20"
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
              </div>
              
              <div className="flex items-center space-x-2">
                <label className="text-sm font-medium text-gray-800">Year</label>
                <select 
                  value={formData.year}
                  onChange={(e) => updateFormData('year', e.target.value)}
                  className="px-2 py-1 border border-gray-400 bg-white text-sm w-20"
                >
                  <option value="2023">2023</option>
                  <option value="2024">2024</option>
                  <option value="2025">2025</option>
                  <option value="2026">2026</option>
                </select>
              </div>

              <div className="flex items-center space-x-2">
                <label className="text-sm font-medium text-gray-800">Sort By</label>
                <select 
                  value={formData.sortBy}
                  onChange={(e) => updateFormData('sortBy', e.target.value)}
                  className="px-2 py-1 border border-gray-400 bg-white text-sm w-32"
                >
                  <option value="Member No.">Member No.</option>
                  <option value="Name">Name</option>
                  <option value="Account No.">Account No.</option>
                  <option value="Branch">Branch</option>
                </select>
              </div>
            </div>

            {/* Right Side Controls */}
            <div className="flex justify-between items-start">
              {/* Left side - Total Pages */}
              <div className="flex items-center space-x-2">
                <label className="text-sm font-medium text-gray-800">Total Pages</label>
                <input 
                  type="text"
                  value={formData.totalPages}
                  onChange={(e) => updateFormData('totalPages', e.target.value)}
                  className="px-2 py-1 border border-gray-400 bg-white text-sm w-20"
                />
                <span className="text-red-600 text-lg">✱</span>
              </div>

              {/* Right side - Options */}
              <div className="space-y-3">
                {/* Output Type */}
                <div className="flex items-center space-x-4">
                  <label className="flex items-center space-x-1">
                    <input 
                      type="radio" 
                      name="outputType" 
                      value="Screen"
                      checked={formData.outputType === 'Screen'}
                      onChange={(e) => updateFormData('outputType', e.target.value as 'Screen' | 'Printer')}
                      className="text-blue-600"
                    />
                    <span className="text-sm font-medium text-gray-800">Screen</span>
                  </label>
                  <label className="flex items-center space-x-1">
                    <input 
                      type="radio" 
                      name="outputType" 
                      value="Printer"
                      checked={formData.outputType === 'Printer'}
                      onChange={(e) => updateFormData('outputType', e.target.value as 'Screen' | 'Printer')}
                    />
                    <span className="text-sm font-medium text-gray-800">Printer</span>
                  </label>
                </div>

                {/* Checkboxes */}
                <div className="space-y-2">
                  <label className="flex items-center space-x-1">
                    <input 
                      type="checkbox" 
                      checked={formData.printBalance}
                      onChange={(e) => updateFormData('printBalance', e.target.checked)}
                    />
                    <span className="text-sm font-medium text-gray-800">Print Balance</span>
                  </label>
                  <label className="flex items-center space-x-1">
                    <input 
                      type="checkbox" 
                      checked={formData.printEmpNo}
                      onChange={(e) => updateFormData('printEmpNo', e.target.checked)}
                    />
                    <span className="text-sm font-medium text-gray-800">Print Emp No</span>
                  </label>
                  <label className="flex items-center space-x-1">
                    <input 
                      type="checkbox" 
                      checked={formData.printPrevBalance}
                      onChange={(e) => updateFormData('printPrevBalance', e.target.checked)}
                    />
                    <span className="text-sm font-medium text-gray-800">Print Prev. Balance</span>
                  </label>
                </div>

                {/* Buttons */}
                <div className="flex space-x-2">
                  <button 
                    onClick={generateCrystalReport}
                    className="px-4 py-2 bg-gray-300 hover:bg-gray-400 border border-gray-400 text-sm font-medium text-gray-800"
                  >
                    Crystal Report
                  </button>
                  <button 
                    onClick={exportToDetails}
                    className="px-4 py-2 bg-gray-300 hover:bg-gray-400 border border-gray-400 text-sm font-medium text-gray-800"
                  >
                    Export To Details
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Preview Area */}
          <div className="mt-6 border border-gray-400 bg-white h-96 relative overflow-hidden">
            {/* Watermark-like background pattern */}
            <div className="absolute inset-0 opacity-10">
              <div className="grid grid-cols-8 gap-2 p-4 h-full">
                {[...Array(64)].map((_, i) => (
                  <div key={i} className="h-6 bg-gradient-to-r from-cyan-200 via-pink-200 to-green-200 rounded"></div>
                ))}
              </div>
            </div>
            
            {/* Navigation arrows */}
            <button className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-600 hover:text-gray-800">
              ◀
            </button>
            <button className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-600 hover:text-gray-800">
              ▶
            </button>
            
            {/* Preview content placeholder */}
            <div className="flex items-center justify-center h-full text-gray-500">
              <span className="text-sm">Preview Area</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrintMembersDemandList;