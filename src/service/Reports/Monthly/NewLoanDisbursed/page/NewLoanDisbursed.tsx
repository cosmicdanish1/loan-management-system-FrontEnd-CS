import React from 'react';
import { ChevronDown } from 'lucide-react';
import useLoanForm from '../hooks/useLoanForm';

export const accountTypes = [
  'EMERGENCY LOAN',
  'PERSONAL LOAN',
  'HOME LOAN',
  'CAR LOAN',
  'EDUCATION LOAN'
];

// Main Component
const NewLoanDisbursed: React.FC = () => {
  const { formData, updateFormData, generateReport } = useLoanForm();

  return (
    <div className="w-full max-w-6xl mx-auto bg-gray-100 min-h-screen">
      {/* Main Container */}
      <div className="bg-blue-400 text-white p-2 border-2 border-gray-400" style={{
        background: 'linear-gradient(to bottom, #4a90e2, #357abd)',
        borderStyle: 'inset'
      }}>
        <div className="flex items-center gap-2">
          <span className="font-semibold text-sm">New Loan Disbursed</span>
          <div className="ml-auto cursor-pointer hover:bg-blue-500 px-1 rounded">
            <span className="text-xs">📄</span>
          </div>
        </div>
      </div>

      {/* Form Container */}
      <div className="bg-gray-200 border-2 border-gray-400 p-4" style={{ borderStyle: 'inset' }}>
        <div className="grid grid-cols-1 gap-4">
          {/* First Row */}
          <div className="flex flex-wrap items-center gap-4">
            {/* A/c Type */}
            <div className="flex items-center gap-2">
              <label className="text-gray-700 font-medium text-sm whitespace-nowrap">
                A/c Type
              </label>
              <div className="relative">
                <select 
                  value={formData.accountType}
                  onChange={(e) => updateFormData('accountType', e.target.value)}
                  className="bg-blue-600 text-white px-3 py-1 text-sm font-semibold border border-gray-400 appearance-none pr-8 min-w-40"
                  style={{ borderStyle: 'inset' }}
                >
                  {accountTypes.map(type => (
                    <option key={type} value={type} className="bg-white text-black">
                      {type}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-white pointer-events-none" />
              </div>
            </div>

            {/* Output Options */}
            <div className="flex items-center gap-4 ml-auto">
              <div className="flex items-center gap-2">
                <input 
                  type="radio" 
                  id="screen" 
                  name="output" 
                  value="screen"
                  checked={formData.outputType === 'screen'}
                  onChange={(e) => updateFormData('outputType', e.target.value)}
                  className="w-4 h-4"
                />
                <label htmlFor="screen" className="text-gray-700 text-sm">Screen</label>
              </div>
              <div className="flex items-center gap-2">
                <input 
                  type="radio" 
                  id="printer" 
                  name="output" 
                  value="printer"
                  checked={formData.outputType === 'printer'}
                  onChange={(e) => updateFormData('outputType', e.target.value)}
                  className="w-4 h-4"
                />
                <label htmlFor="printer" className="text-gray-700 text-sm">Printer</label>
              </div>
              <span className="text-gray-700 text-sm">Pages</span>
              <span className="text-red-500 text-sm">*</span>
            </div>
          </div>

          {/* Second Row */}
          <div className="flex items-center gap-8">
            {/* From Date */}
            <div className="flex items-center gap-2">
              <label className="text-gray-700 font-medium text-sm whitespace-nowrap">
                From Date
              </label>
              <div className="relative">
                <input 
                  type="text"
                  value={formData.fromDate}
                  onChange={(e) => updateFormData('fromDate', e.target.value)}
                  className="border-2 border-gray-400 px-2 py-1 text-sm bg-white w-32"
                  style={{ borderStyle: 'inset' }}
                />
                <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-600" />
              </div>
            </div>

            {/* To Date */}
            <div className="flex items-center gap-2">
              <label className="text-gray-700 font-medium text-sm whitespace-nowrap">
                To Date
              </label>
              <div className="relative">
                <input 
                  type="text"
                  value={formData.toDate}
                  onChange={(e) => updateFormData('toDate', e.target.value)}
                  className="border-2 border-gray-400 px-2 py-1 text-sm bg-white w-32"
                  style={{ borderStyle: 'inset' }}
                />
                <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-600" />
              </div>
            </div>

            {/* Crystal Report Button */}
            <div className="ml-auto">
              <button 
                onClick={generateReport}
                className="bg-gray-300 border-2 border-gray-400 px-4 py-2 text-sm text-gray-700 hover:bg-gray-200 transition-colors"
                style={{ borderStyle: 'outset' }}
              >
                Crystal Report
              </button>
            </div>
          </div>
        </div>

        {/* Report Area */}
        <div className="mt-4">
          <div 
            className="bg-white border-2 border-gray-400 h-96 w-full"
            style={{ borderStyle: 'inset' }}
          >
            <div className="h-full bg-white relative overflow-hidden">
              {/* Subtle watermark/background pattern */}
              <div className="absolute inset-0 opacity-5">
                <div className="grid grid-cols-12 gap-4 h-full">
                  {Array.from({ length: 144 }, (_, i) => (
                    <div key={i} className="bg-gray-300 h-8"></div>
                  ))}
                </div>
              </div>
              {/* Content placeholder */}
              <div className="relative z-10 p-4 h-full flex items-center justify-center text-gray-400">
                <span className="text-sm">Report will be displayed here</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default React.memo(NewLoanDisbursed);