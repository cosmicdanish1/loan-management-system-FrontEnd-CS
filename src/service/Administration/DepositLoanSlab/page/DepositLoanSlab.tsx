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
    <div className={`h-screen flex flex-col overflow-auto bg-white ${className}`}>
      {/* Main Content Area - Responsive layout */}
      <div className="flex-1 p-3 overflow-auto">
            
            {/* Slab Details Section */}
            <div className="mb-3">
              <h2 className="text-slate-700 font-semibold text-sm mb-2">Slab Details:</h2>
              
              {/* Radio Button Group - Responsive layout */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-3">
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
            <div className="border border-slate-200 rounded bg-white shadow-sm overflow-auto">
              
              {/* Desktop Table Header - Matching screenshot structure */}
              <div className="hidden lg:block bg-slate-50 border-b border-slate-200">
                <div className="grid grid-cols-12 text-sm font-semibold text-slate-700">
                  
                  {/* Sr.No Column */}
                  <div className="col-span-1 p-2 border-r border-slate-200 text-center">
                    Sr.No
                  </div>
                  
                  {/* Amount Column Group */}
                  <div className="col-span-2 border-r border-slate-200">
                    <div className="p-2 text-center border-b border-slate-200">Amount</div>
                    <div className="grid grid-cols-2">
                      <div className="p-2 text-center border-r border-slate-200 text-xs">From</div>
                      <div className="p-2 text-center text-xs">UpTo</div>
                    </div>
                  </div>
                  
                  {/* Period Column Group */}
                  <div className="col-span-2 border-r border-slate-200">
                    <div className="p-2 text-center border-b border-slate-200">Period</div>
                    <div className="grid grid-cols-2">
                      <div className="p-2 text-center border-r border-slate-200 text-xs">From</div>
                      <div className="p-2 text-center text-xs">UpTo</div>
                    </div>
                  </div>
                  
                  {/* Unit Column */}
                  <div className="col-span-1 p-2 border-r border-slate-200 text-center">
                    Unit
                  </div>
                  
                  {/* Rate Column */}
                  <div className="col-span-1 p-2 border-r border-slate-200 text-center">
                    Rate
                  </div>
                  
                  {/* Premature Rate Column */}
                  <div className="col-span-1 p-2 border-r border-slate-200 text-center text-xs">
                    Premature Rate
                  </div>
                  
                  {/* Applicable Column Group */}
                  <div className="col-span-4">
                    <div className="p-2 text-center border-b border-slate-200">Applicable</div>
                    <div className="grid grid-cols-2">
                      <div className="p-2 text-center border-r border-slate-200 text-xs">From</div>
                      <div className="p-2 text-center text-xs">UpTo</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Mobile/Tablet Header */}
              <div className="lg:hidden bg-slate-50 border-b border-slate-200 p-2">
                <div className="text-sm font-semibold text-slate-700 text-center">
                  Slab Configuration Details
                </div>
              </div>

              {/* Table Body - Responsive */}
              <div className="min-h-64 bg-white">
                {slabData.length === 0 ? (
                  <div className="flex items-center justify-center h-64">
                    <div className="flex flex-col items-center space-y-3 px-4">
                      <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center">
                        <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                      <p className="text-slate-500 text-center text-sm">No slab data configured</p>
                      <p className="text-xs text-slate-400 text-center">
                        Configure interest rate slabs for {selectedType === 'fixed' ? 'Fixed Deposit' : selectedType === 'recurring' ? 'Recurring Deposit' : 'Loan'}
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Desktop Table Rows */}
                    <div className="hidden lg:block divide-y divide-slate-100">
                      {slabData.map((row, index) => (
                        <div key={index} className="grid grid-cols-12 text-sm hover:bg-slate-50 transition-colors">
                          <div className="col-span-1 p-2 border-r border-slate-100 text-center">{row.srNo}</div>
                          <div className="col-span-2 border-r border-slate-100">
                            <div className="grid grid-cols-2">
                              <div className="p-2 border-r border-slate-100 text-center">{row.amountFrom}</div>
                              <div className="p-2 text-center">{row.amountUpTo}</div>
                            </div>
                          </div>
                          <div className="col-span-2 border-r border-slate-100">
                            <div className="grid grid-cols-2">
                              <div className="p-2 border-r border-slate-100 text-center">{row.periodFrom}</div>
                              <div className="p-2 text-center">{row.periodUpTo}</div>
                            </div>
                          </div>
                          <div className="col-span-1 p-2 border-r border-slate-100 text-center">{row.unit}</div>
                          <div className="col-span-1 p-2 border-r border-slate-100 text-center">{row.rate}</div>
                          <div className="col-span-1 p-2 border-r border-slate-100 text-center">{row.prematureRate}</div>
                          <div className="col-span-4">
                            <div className="grid grid-cols-2">
                              <div className="p-2 border-r border-slate-100 text-center">{row.applicableFrom}</div>
                              <div className="p-2 text-center">{row.applicableUpTo}</div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Mobile/Tablet Card Layout */}
                    <div className="lg:hidden divide-y divide-slate-100">
                      {slabData.map((row, index) => (
                        <div key={index} className="p-3 hover:bg-slate-50 transition-colors">
                          <div className="grid grid-cols-2 gap-3 text-sm">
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
  );
};

export default DepositLoanSlab;
