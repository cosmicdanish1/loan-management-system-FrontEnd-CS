import React, { useState } from 'react';
import { TreePine } from 'lucide-react';

// Simple interfaces for the component
interface OpeningBalanceEntry {
  code: string;
  headName: string;
  opening: number;
  debit: number;
  credit: number;
  balance: number;
}

interface HeadOpeningBalanceProps {
  className?: string;
}

const HeadOpeningBalance: React.FC<HeadOpeningBalanceProps> = ({
  className = ''
}) => {
  const [entries] = useState<OpeningBalanceEntry[]>([]);
  const [selectedEntry, setSelectedEntry] = useState<OpeningBalanceEntry | null>(null);

  // Helper function to format numbers
  const formatNumber = (num: number): string => {
    return num.toLocaleString('en-IN', { 
      minimumFractionDigits: 2, 
      maximumFractionDigits: 2 
    });
  };

  // Calculate totals
  const totals = React.useMemo(() => {
    return entries.reduce(
      (acc, entry) => ({
        totalOpening: acc.totalOpening + entry.opening,
        totalDebit: acc.totalDebit + entry.debit,
        totalCredit: acc.totalCredit + entry.credit,
        totalBalance: acc.totalBalance + entry.balance,
      }),
      { totalOpening: 0, totalDebit: 0, totalCredit: 0, totalBalance: 0 }
    );
  }, [entries]);

  const handleBuildTree = () => {
    console.log('Building tree structure for opening balances...');
    // Tree building logic would go here
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br from-blue-50 via-slate-50 to-blue-100 p-2 sm:p-4 lg:p-6 ${className}`}>
      <div className="max-w-full mx-auto">
        {/* Window Container - Matching the screenshot layout */}
        <div className="bg-white rounded-lg shadow-xl border border-slate-300 overflow-hidden">
          
          {/* Title Bar - Matching the screenshot */}
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-3 sm:px-4 lg:px-6 py-3 border-b border-blue-700">
            <h1 className="text-white font-semibold text-sm sm:text-base lg:text-lg tracking-wide">
              HEAD OPENING BALANCE
            </h1>
          </div>

          {/* Main Content Area - Responsive layout */}
          <div className="p-3 sm:p-4 lg:p-6 bg-gradient-to-b from-slate-50 to-white">
            
            {/* Build Tree Button Section - Matching screenshot */}
            <div className="mb-4 sm:mb-6">
              <button
                onClick={handleBuildTree}
                className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-medium rounded-lg shadow-md transition-all duration-200 text-sm"
              >
                <TreePine className="w-4 h-4" />
                Build Tree
              </button>
            </div>

            {/* Company Header - Trust Nagpur */}
            <div className="mb-4 sm:mb-6 text-center">
              <div className="bg-gradient-to-r from-purple-100 to-pink-100 border border-purple-200 rounded-lg p-3 sm:p-4">
                <h2 className="text-purple-700 font-bold text-base sm:text-lg lg:text-xl">
                  Trust
                </h2>
                <h3 className="text-purple-600 font-semibold text-sm sm:text-base">
                  Nagpur
                </h3>
              </div>
            </div>

            {/* Data Grid - Responsive table matching screenshot structure */}
            <div className="border border-slate-300 rounded-lg bg-white shadow-sm overflow-hidden">
              
              {/* Desktop Table Header - Matching screenshot with 4 columns */}
              <div className="hidden lg:block bg-gradient-to-r from-slate-100 to-slate-200 border-b border-slate-300">
                <div className="grid grid-cols-4 text-sm font-semibold text-purple-700">
                  <div className="p-3 border-r border-slate-300 text-center">0</div>
                  <div className="p-3 border-r border-slate-300 text-center">Opening</div>
                  <div className="p-3 border-r border-slate-300 text-center">0</div>
                  <div className="p-3 text-center">0</div>
                </div>
              </div>

              {/* Mobile/Tablet Header */}
              <div className="lg:hidden bg-gradient-to-r from-slate-100 to-slate-200 border-b border-slate-300 p-3">
                <div className="text-sm font-semibold text-slate-700 text-center">
                  Opening Balance Details
                </div>
              </div>

              {/* Table Body - Responsive */}
              <div className="min-h-64 sm:min-h-80 lg:min-h-96 bg-white">
                {entries.length === 0 ? (
                  <div className="flex items-center justify-center h-64 sm:h-80 lg:h-96">
                    <div className="flex flex-col items-center space-y-3 px-4">
                      <div className="w-12 h-12 sm:w-16 sm:h-16 bg-slate-100 rounded-full flex items-center justify-center">
                        <svg className="w-6 h-6 sm:w-8 sm:h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <p className="text-slate-500 text-center text-sm sm:text-base">No opening balance entries available</p>
                      <p className="text-xs sm:text-sm text-slate-400 text-center">
                        Set up opening balances for your chart of accounts
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Desktop Table Rows */}
                    <div className="hidden lg:block">
                      {entries.map((entry, index) => (
                        <div 
                          key={index} 
                          className={`grid grid-cols-4 text-sm hover:bg-slate-50 transition-colors duration-150 border-b border-slate-100 ${
                            selectedEntry === entry ? 'bg-blue-50' : ''
                          }`}
                          onClick={() => setSelectedEntry(entry)}
                        >
                          <div className="p-3 border-r border-slate-100 text-center font-mono">
                            {formatNumber(0)}
                          </div>
                          <div className="p-3 border-r border-slate-100 text-center">
                            <span className="font-medium text-blue-600">{entry.code}</span>
                            <span className="text-slate-600 block text-xs">{entry.headName}</span>
                          </div>
                          <div className="p-3 border-r border-slate-100 text-center font-mono">
                            {formatNumber(0)}
                          </div>
                          <div className="p-3 text-center font-mono">
                            {formatNumber(0)}
                          </div>
                        </div>
                      ))}
                      
                      {/* Totals Row */}
                      <div className="bg-gradient-to-r from-slate-100 to-slate-200 border-t-2 border-slate-400">
                        <div className="grid grid-cols-4 text-sm font-bold text-slate-800">
                          <div className="p-3 border-r border-slate-300 text-center font-mono">
                            {formatNumber(0)}
                          </div>
                          <div className="p-3 border-r border-slate-300 text-center">
                            TOTAL
                          </div>
                          <div className="p-3 border-r border-slate-300 text-center font-mono">
                            {formatNumber(0)}
                          </div>
                          <div className="p-3 text-center font-mono">
                            {formatNumber(0)}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Mobile/Tablet Card Layout */}
                    <div className="lg:hidden divide-y divide-slate-100">
                      {entries.map((entry, index) => (
                        <div 
                          key={index} 
                          className={`p-4 hover:bg-slate-50 transition-colors duration-150 ${
                            selectedEntry === entry ? 'bg-blue-50' : ''
                          }`}
                          onClick={() => setSelectedEntry(entry)}
                        >
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-blue-600 text-sm">{entry.code}</span>
                              <span className="text-slate-700 text-sm">{entry.headName}</span>
                            </div>
                            <div className="grid grid-cols-2 gap-4 text-xs">
                              <div>
                                <span className="font-medium text-slate-600">Opening:</span>
                                <span className="ml-2 font-mono">{formatNumber(entry.opening)}</span>
                              </div>
                              <div>
                                <span className="font-medium text-slate-600">Balance:</span>
                                <span className="ml-2 font-mono font-semibold">{formatNumber(entry.balance)}</span>
                              </div>
                              <div>
                                <span className="font-medium text-slate-600">Debit:</span>
                                <span className="ml-2 font-mono">{formatNumber(entry.debit)}</span>
                              </div>
                              <div>
                                <span className="font-medium text-slate-600">Credit:</span>
                                <span className="ml-2 font-mono">{formatNumber(entry.credit)}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                      
                      {/* Mobile Totals */}
                      <div className="bg-gradient-to-r from-slate-100 to-slate-200 p-4">
                        <div className="text-sm font-bold text-slate-800 mb-2">TOTALS</div>
                        <div className="grid grid-cols-2 gap-4 text-xs">
                          <div>
                            <span className="font-medium text-slate-600">Opening:</span>
                            <span className="ml-2 font-mono">{formatNumber(totals.totalOpening)}</span>
                          </div>
                          <div>
                            <span className="font-medium text-slate-600">Balance:</span>
                            <span className="ml-2 font-mono font-semibold">{formatNumber(totals.totalBalance)}</span>
                          </div>
                          <div>
                            <span className="font-medium text-slate-600">Debit:</span>
                            <span className="ml-2 font-mono">{formatNumber(totals.totalDebit)}</span>
                          </div>
                          <div>
                            <span className="font-medium text-slate-600">Credit:</span>
                            <span className="ml-2 font-mono">{formatNumber(totals.totalCredit)}</span>
                          </div>
                        </div>
                      </div>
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

export default HeadOpeningBalance;
