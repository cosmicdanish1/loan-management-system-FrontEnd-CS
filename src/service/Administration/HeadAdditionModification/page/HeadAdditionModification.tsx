import React, { useState } from 'react';
import { TreePine } from 'lucide-react';

// Simple interfaces for the component
interface AccountEntry {
  code: string;
  headName: string;
  opening: number;
  debit: number;
  credit: number;
  balance: number;
}

interface HeadAdditionModificationProps {
  className?: string;
}

const HeadAdditionModification: React.FC<HeadAdditionModificationProps> = ({
  className = ''
}) => {
  const [entries] = useState<AccountEntry[]>([]);
  const [selectedEntry, setSelectedEntry] = useState<AccountEntry | null>(null);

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
    console.log('Building tree structure...');
    // Tree building logic would go here
  };


  return (
    <div className={`h-screen bg-white flex flex-col overflow-auto ${className}`}>
      {/* Main Content Area */}
      <div className="flex-1 p-3 overflow-auto">

            {/* Build Tree Button Section */}
            <div className="mb-3">
              <button
                onClick={handleBuildTree}
                className="inline-flex items-center gap-2 px-3 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded shadow transition-colors text-sm"
              >
                <TreePine className="w-4 h-4" />
                Build Tree
              </button>
            </div>

            {/* Company Header - Trust Nagpur */}
            <div className="mb-3 text-center">
              <div className="bg-purple-50 border border-purple-200 rounded p-2">
                <h2 className="text-purple-700 font-bold text-sm">
                  Trust
                </h2>
                <h3 className="text-purple-600 font-semibold text-sm">
                  Nagpur
                </h3>
              </div>
            </div>

            {/* Data Grid - Responsive table */}
            <div className="border border-slate-200 rounded bg-white shadow-sm overflow-auto">

              {/* Desktop Table Header */}
              <div className="hidden lg:block bg-slate-50 border-b border-slate-200">
                <div className="grid grid-cols-5 text-sm font-semibold text-slate-700">
                  <div className="p-2 border-r border-slate-200">Code - HeadName</div>
                  <div className="p-2 border-r border-slate-200 text-center">Opening</div>
                  <div className="p-2 border-r border-slate-200 text-center">Debit</div>
                  <div className="p-2 border-r border-slate-200 text-center">Credit</div>
                  <div className="p-2 text-center">Balance</div>
                </div>
              </div>

              {/* Mobile/Tablet Header */}
              <div className="lg:hidden bg-slate-50 border-b border-slate-200 p-2">
                <div className="text-sm font-semibold text-slate-700 text-center">
                  Account Details
                </div>
              </div>

              {/* Table Body - Responsive */}
              <div className="min-h-64 bg-white">
                {entries.length === 0 ? (
                  <div className="flex items-center justify-center h-64">
                    <div className="flex flex-col items-center space-y-2 px-4">
                      <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center">
                        <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                      <p className="text-slate-500 text-center text-sm">No account entries available</p>
                      <p className="text-xs text-slate-400 text-center">
                        Add account heads to manage your chart of accounts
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
                          className={`grid grid-cols-5 text-sm hover:bg-slate-50 transition-colors border-b border-slate-100 ${selectedEntry === entry ? 'bg-blue-50' : ''
                            }`}
                          onClick={() => setSelectedEntry(entry)}
                        >
                          <div className="p-2 border-r border-slate-100">
                            <span className="font-medium text-blue-600">{entry.code}</span>
                            <span className="text-slate-600"> - {entry.headName}</span>
                          </div>
                          <div className="p-2 border-r border-slate-100 text-right font-mono">
                            {formatNumber(entry.opening)}
                          </div>
                          <div className="p-2 border-r border-slate-100 text-right font-mono">
                            {formatNumber(entry.debit)}
                          </div>
                          <div className="p-2 border-r border-slate-100 text-right font-mono">
                            {formatNumber(entry.credit)}
                          </div>
                          <div className="p-2 text-right font-mono font-semibold">
                            {formatNumber(entry.balance)}
                          </div>
                        </div>
                      ))}

                      {/* Totals Row */}
                      <div className="bg-slate-50 border-t border-slate-200">
                        <div className="grid grid-cols-5 text-sm font-bold text-slate-800">
                          <div className="p-2 border-r border-slate-200">TOTAL</div>
                          <div className="p-2 border-r border-slate-200 text-right font-mono">
                            {formatNumber(totals.totalOpening)}
                          </div>
                          <div className="p-2 border-r border-slate-200 text-right font-mono">
                            {formatNumber(totals.totalDebit)}
                          </div>
                          <div className="p-2 border-r border-slate-200 text-right font-mono">
                            {formatNumber(totals.totalCredit)}
                          </div>
                          <div className="p-2 text-right font-mono">
                            {formatNumber(totals.totalBalance)}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Mobile/Tablet Card Layout */}
                    <div className="lg:hidden divide-y divide-slate-100">
                      {entries.map((entry, index) => (
                        <div
                          key={index}
                          className={`p-3 hover:bg-slate-50 transition-colors ${selectedEntry === entry ? 'bg-blue-50' : ''
                            }`}
                          onClick={() => setSelectedEntry(entry)}
                        >
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-blue-600 text-sm">{entry.code}</span>
                              <span className="text-slate-700 text-sm">{entry.headName}</span>
                            </div>
                            <div className="grid grid-cols-2 gap-3 text-xs">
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
                      <div className="bg-slate-50 p-3">
                        <div className="text-sm font-bold text-slate-800 mb-2">TOTALS</div>
                        <div className="grid grid-cols-2 gap-3 text-xs">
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
  );
};

export default HeadAdditionModification;
