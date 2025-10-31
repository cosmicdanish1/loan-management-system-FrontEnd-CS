// page/DepositLoanSlab.tsx

/**
 * Main component for Deposit Interest Slab Management
 * Matches the original screenshot layout with modern styling
 */

import React, { useState } from 'react';
import { X } from 'lucide-react';

interface SlabRow {
  srNo: number;
  amountFrom: string;
  amountUpTo: string;
  periodFrom: string;
  periodUpTo: string;
  unit: string;
  rate: string;
  prematureRate: string;
  applicableFrom: string;
  applicableUpTo: string;
}

type DepositType = 'fixed' | 'recurring' | 'loan';

interface DepositLoanSlabProps {
  onClose?: () => void;
  className?: string;
}

const DepositLoanSlab: React.FC<DepositLoanSlabProps> = ({ 
  onClose,
  className = ''
}) => {
  const [selectedType, setSelectedType] = useState<DepositType>('loan');
  const [slabData, setSlabData] = useState<SlabRow[]>([]);

  const handleTypeChange = (type: DepositType) => {
    setSelectedType(type);
    // Reset slab data when type changes
    setSlabData([]);
  };

  const handleClose = () => {
    if (onClose) {
      onClose();
    }
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br from-blue-50 via-slate-50 to-blue-100 p-4 ${className}`}>
      <div className="max-w-full mx-auto">
        {/* Window Container - Matching the screenshot layout */}
        <div className="bg-white rounded-lg shadow-xl border border-slate-300 overflow-hidden">
          
          {/* Title Bar with Close Button - Matching the screenshot */}
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-4 py-3 border-b border-blue-700 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-blue-300 rounded-sm"></div>
              <h1 className="text-white font-semibold text-lg tracking-wide">Deposit Interest Slab</h1>
            </div>
            <button
              onClick={handleClose}
              className="text-white hover:bg-red-500 bg-red-600 p-1 rounded transition-colors duration-200 shadow-sm"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Main Content Area - Responsive layout */}
          <div className="p-3 sm:p-4 lg:p-6 bg-gradient-to-b from-slate-50 to-white">
            
            {/* Slab Details Section */}
            <div className="mb-4 sm:mb-6">
              <h2 className="text-slate-700 font-semibold text-sm sm:text-base mb-3 sm:mb-4">Slab Details:</h2>
              
              {/* Radio Button Group - Responsive layout */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-8 mb-6">
                <label className="flex items-center gap-2 cursor-pointer hover:bg-blue-50 p-2 rounded-lg transition-colors duration-200">
                  <input
                    type="radio"
                    name="depositType"
                    value="fixed"
                    checked={selectedType === 'fixed'}
                    onChange={() => handleTypeChange('fixed')}
                    className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500 focus:ring-2"
                  />
                  <span className="text-slate-700 font-medium text-sm sm:text-base">Fixed Deposit</span>
                </label>
                
                <label className="flex items-center gap-2 cursor-pointer hover:bg-blue-50 p-2 rounded-lg transition-colors duration-200">
                  <input
                    type="radio"
                    name="depositType"
                    value="recurring"
                    checked={selectedType === 'recurring'}
                    onChange={() => handleTypeChange('recurring')}
                    className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500 focus:ring-2"
                  />
                  <span className="text-slate-700 font-medium text-sm sm:text-base">Recurring Deposit</span>
                </label>
                
                <label className="flex items-center gap-2 cursor-pointer hover:bg-blue-50 p-2 rounded-lg transition-colors duration-200">
                  <input
                    type="radio"
                    name="depositType"
                    value="loan"
                    checked={selectedType === 'loan'}
                    onChange={() => handleTypeChange('loan')}
                    className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500 focus:ring-2"
                  />
                  <span className="text-slate-700 font-medium text-sm sm:text-base">Loan</span>
                </label>
              </div>
            </div>

            {/* Data Grid - Responsive table matching screenshot structure */}
            <div className="border border-slate-300 rounded-lg bg-white shadow-sm overflow-hidden">
              
              {/* Desktop Table Header - Matching screenshot structure */}
              <div className="hidden lg:block bg-gradient-to-r from-slate-100 to-slate-200 border-b border-slate-300">
                <div className="grid grid-cols-12 text-sm font-semibold text-slate-700">
                  
                  {/* Sr.No Column */}
                  <div className="col-span-1 p-3 border-r border-slate-300 text-center">
                    Sr.No
                  </div>
                  
                  {/* Amount Column Group */}
                  <div className="col-span-2 border-r border-slate-300">
                    <div className="p-2 text-center border-b border-slate-300">Amount</div>
                    <div className="grid grid-cols-2">
                      <div className="p-2 text-center border-r border-slate-300 text-xs">From</div>
                      <div className="p-2 text-center text-xs">UpTo</div>
                    </div>
                  </div>
                  
                  {/* Period Column Group */}
                  <div className="col-span-2 border-r border-slate-300">
                    <div className="p-2 text-center border-b border-slate-300">Period</div>
                    <div className="grid grid-cols-2">
                      <div className="p-2 text-center border-r border-slate-300 text-xs">From</div>
                      <div className="p-2 text-center text-xs">UpTo</div>
                    </div>
                  </div>
                  
                  {/* Unit Column */}
                  <div className="col-span-1 p-3 border-r border-slate-300 text-center">
                    Unit
                  </div>
                  
                  {/* Rate Column */}
                  <div className="col-span-1 p-3 border-r border-slate-300 text-center">
                    Rate
                  </div>
                  
                  {/* Premature Rate Column */}
                  <div className="col-span-1 p-3 border-r border-slate-300 text-center text-xs">
                    Premature Rate
                  </div>
                  
                  {/* Applicable Column Group */}
                  <div className="col-span-4">
                    <div className="p-2 text-center border-b border-slate-300">Applicable</div>
                    <div className="grid grid-cols-2">
                      <div className="p-2 text-center border-r border-slate-300 text-xs">From</div>
                      <div className="p-2 text-center text-xs">UpTo</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Mobile/Tablet Header */}
              <div className="lg:hidden bg-gradient-to-r from-slate-100 to-slate-200 border-b border-slate-300 p-3">
                <div className="text-sm font-semibold text-slate-700 text-center">
                  Slab Configuration Details
                </div>
              </div>

              {/* Table Body - Responsive */}
              <div className="min-h-64 sm:min-h-80 lg:min-h-96 bg-white">
                {slabData.length === 0 ? (
                  <div className="flex items-center justify-center h-64 sm:h-80 lg:h-96">
                    <div className="flex flex-col items-center space-y-3 px-4">
                      <div className="w-12 h-12 sm:w-16 sm:h-16 bg-slate-100 rounded-full flex items-center justify-center">
                        <svg className="w-6 h-6 sm:w-8 sm:h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                      <p className="text-slate-500 text-center text-sm sm:text-base">No slab data configured</p>
                      <p className="text-xs sm:text-sm text-slate-400 text-center">
                        Configure interest rate slabs for {selectedType === 'fixed' ? 'Fixed Deposit' : selectedType === 'recurring' ? 'Recurring Deposit' : 'Loan'}
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Desktop Table Rows */}
                    <div className="hidden lg:block divide-y divide-slate-100">
                      {slabData.map((row, index) => (
                        <div key={index} className="grid grid-cols-12 text-sm hover:bg-slate-50 transition-colors duration-150">
                          <div className="col-span-1 p-3 border-r border-slate-100 text-center">{row.srNo}</div>
                          <div className="col-span-2 border-r border-slate-100">
                            <div className="grid grid-cols-2">
                              <div className="p-3 border-r border-slate-100 text-center">{row.amountFrom}</div>
                              <div className="p-3 text-center">{row.amountUpTo}</div>
                            </div>
                          </div>
                          <div className="col-span-2 border-r border-slate-100">
                            <div className="grid grid-cols-2">
                              <div className="p-3 border-r border-slate-100 text-center">{row.periodFrom}</div>
                              <div className="p-3 text-center">{row.periodUpTo}</div>
                            </div>
                          </div>
                          <div className="col-span-1 p-3 border-r border-slate-100 text-center">{row.unit}</div>
                          <div className="col-span-1 p-3 border-r border-slate-100 text-center">{row.rate}</div>
                          <div className="col-span-1 p-3 border-r border-slate-100 text-center">{row.prematureRate}</div>
                          <div className="col-span-4">
                            <div className="grid grid-cols-2">
                              <div className="p-3 border-r border-slate-100 text-center">{row.applicableFrom}</div>
                              <div className="p-3 text-center">{row.applicableUpTo}</div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Mobile/Tablet Card Layout */}
                    <div className="lg:hidden divide-y divide-slate-100">
                      {slabData.map((row, index) => (
                        <div key={index} className="p-4 hover:bg-slate-50 transition-colors duration-150">
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <span className="font-medium text-slate-600">Sr.No:</span>
                              <span className="ml-2 text-slate-800">{row.srNo}</span>
                            </div>
                            <div>
                              <span className="font-medium text-slate-600">Unit:</span>
                              <span className="ml-2 text-slate-800">{row.unit}</span>
                            </div>
                            <div>
                              <span className="font-medium text-slate-600">Amount:</span>
                              <span className="ml-2 text-slate-800">{row.amountFrom} - {row.amountUpTo}</span>
                            </div>
                            <div>
                              <span className="font-medium text-slate-600">Rate:</span>
                              <span className="ml-2 text-slate-800">{row.rate}%</span>
                            </div>
                            <div>
                              <span className="font-medium text-slate-600">Period:</span>
                              <span className="ml-2 text-slate-800">{row.periodFrom} - {row.periodUpTo}</span>
                            </div>
                            <div>
                              <span className="font-medium text-slate-600">Premature:</span>
                              <span className="ml-2 text-slate-800">{row.prematureRate}%</span>
                            </div>
                            <div className="col-span-2">
                              <span className="font-medium text-slate-600">Applicable:</span>
                              <span className="ml-2 text-slate-800">{row.applicableFrom} - {row.applicableUpTo}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DepositLoanSlab;