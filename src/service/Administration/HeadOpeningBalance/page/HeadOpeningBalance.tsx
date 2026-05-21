// page/HeadOpeningBalance.tsx

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  TreePine,
  RotateCcw,
  Database,
  Wallet,
  CheckCircle2,
  Building2,
  ListTree,
  IndianRupee,
  LayoutDashboard,
  LucideIcon,
  ArrowUpRight,
  ArrowDownLeft,
  ChevronRight,
  Loader2
} from 'lucide-react';
import { ConfigProvider, message } from 'antd';
import apiService from '../../../../services/api';

// Interface for opening balance entries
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

const MetricBadge: React.FC<{ icon: LucideIcon, label: string, value: string }> = ({
  icon: Icon, label, value
}) => (
  <div className="bg-white border-2 border-slate-200 rounded-lg p-1 shadow-sm flex items-center gap-1.5 transition-all hover:shadow-md group">
    <div className="p-1 rounded-md bg-slate-50 text-slate-600 group-hover:scale-110 transition-transform">
      <Icon size={14} />
    </div>
    <div>
      <p className="text-[6px] font-black text-slate-500 uppercase tracking-wider leading-none mb-0.5">{label}</p>
      <p className="text-[9px] font-black text-slate-900">{value}</p>
    </div>
  </div>
);

const HeadOpeningBalance: React.FC<HeadOpeningBalanceProps> = ({
  className = ''
}) => {
  const [entries, setEntries] = useState<OpeningBalanceEntry[]>([]);
  const [selectedEntry, setSelectedEntry] = useState<OpeningBalanceEntry | null>(null);
  const [loading, setLoading] = useState(false);

  // Helper function to format numbers
  const formatNumber = (num: number): string => {
    return num.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  // Calculate totals
  const totals = useMemo(() => {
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

  const loadOpeningBalances = useCallback(async () => {
    setLoading(true);
    try {
      const today = new Date();
      const fromDate = `${today.getFullYear()}-01-01`;
      const toDate = today.toISOString().split('T')[0];
      const response = await apiService.getFinancialSummary(fromDate, toDate, true, true, false);
      if (response.success && Array.isArray(response.data)) {
        setEntries(response.data.map((row: any) => ({
          code: row.headCode,
          headName: row.headName,
          opening: row.openingBalance ?? 0,
          debit: row.periodDebit ?? 0,
          credit: row.periodCredit ?? 0,
          balance: row.closingBalance ?? 0,
        })));
      } else {
        message.error('Failed to load opening balances');
      }
    } catch {
      message.error('Failed to load opening balances');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOpeningBalances();
  }, [loadOpeningBalances]);

  const handleBuildTree = () => {
    loadOpeningBalances();
  };

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#4f46e5', // indigo-600
          borderRadius: 12,
        },
      }}
    >
      <div className={`min-h-screen flex flex-col bg-gradient-to-br from-slate-50 via-white to-slate-50 font-sans selection:bg-indigo-100 ${className}`}>

        {/* Ultra-Compact Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-900 to-slate-900 border-b border-slate-700 px-2 py-1 flex flex-col md:flex-row md:items-center justify-between gap-1.5 sticky top-0 z-10 shadow-lg transition-all duration-300">
          <div className="flex items-center gap-2">
            <div className="bg-white/10 p-1 rounded-lg text-white backdrop-blur-sm">
              <Database size={14} />
            </div>
            <div>
              <h1 className="text-[9px] font-black text-white tracking-tight leading-none uppercase">Opening Balances</h1>
              <div className="flex items-center gap-1.5 mt-0.5">
                <p className="text-slate-300 text-[7px] font-bold uppercase tracking-wider opacity-70 flex items-center gap-0.5">
                  <Building2 size={8} /> Trust Nagpur
                </p>
                <span className="w-0.5 h-0.5 bg-slate-400 rounded-full"></span>
                <p className="text-indigo-300 text-[7px] font-black uppercase tracking-wider">Master Ledger Initializer</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={loadOpeningBalances}
              disabled={loading}
              className="px-2 py-0.5 h-5 text-slate-300 hover:text-white hover:bg-white/10 rounded text-[7px] font-bold transition-all flex items-center gap-1 disabled:opacity-50"
            >
              <RotateCcw size={10} className={loading ? 'animate-spin' : ''} />
              Refresh
            </button>
            <button
              onClick={handleBuildTree}
              className="px-2 py-0.5 h-5 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-[7px] font-black shadow-md transition-all flex items-center gap-1 transform active:scale-95"
            >
              <TreePine size={10} />
              BUILD TREE
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-2">
          <div className="max-w-7xl mx-auto space-y-2">

            {/* Ultra-Compact Summary Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-1.5 animate-in fade-in slide-in-from-top-2 duration-300">
              <MetricBadge
                icon={Wallet}
                label="Opening Aggregate"
                value={`₹${formatNumber(totals.totalOpening)}`}
              />
              <MetricBadge
                icon={ArrowUpRight}
                label="Total Debits"
                value={`₹${formatNumber(totals.totalDebit)}`}
              />
              <MetricBadge
                icon={ArrowDownLeft}
                label="Total Credits"
                value={`₹${formatNumber(totals.totalCredit)}`}
              />
              <MetricBadge
                icon={CheckCircle2}
                label="Net Balance"
                value={`₹${formatNumber(totals.totalBalance)}`}
              />
            </div>

            {/* Ultra-Compact Account Ledger Matrix */}
            <div className="bg-white border-2 border-slate-200 rounded-lg shadow-md overflow-hidden flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="bg-gradient-to-r from-slate-50 to-slate-100 border-b border-slate-200 px-2 py-1 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <div className="bg-white p-1 rounded-md shadow-sm text-slate-600 ring-1 ring-slate-200">
                    <LayoutDashboard size={12} />
                  </div>
                  <div>
                    <h3 className="text-[8px] font-black text-slate-900 tracking-tight uppercase">
                      Opening Balance Matrix
                    </h3>
                    <p className="text-[6px] text-slate-500 font-bold uppercase tracking-wider flex items-center gap-0.5 mt-0.5">
                      <ListTree size={8} /> Initial Account Setup
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <div className="hidden sm:flex items-center gap-1 px-1.5 py-0.5 bg-white border border-slate-200 rounded-full text-[6px] font-black text-slate-600">
                    <div className="w-1 h-1 bg-indigo-500 rounded-full animate-pulse"></div>
                    REAL-TIME
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-auto max-h-[480px] scrollbar-thin scrollbar-thumb-indigo-500 scrollbar-track-slate-100">
                {loading ? (
                  <div className="flex flex-col items-center justify-center h-[280px] space-y-3">
                    <Loader2 size={28} className="text-indigo-400 animate-spin" />
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-wider">Loading opening balances...</p>
                  </div>
                ) : entries.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-[280px] space-y-3">
                    <div className="relative group">
                      <div className="absolute inset-0 bg-indigo-100 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
                      <div className="relative bg-white p-4 rounded-full border-2 border-slate-100 shadow-inner transform group-hover:rotate-12 transition-transform">
                        <Database size={32} className="text-slate-200" strokeWidth={1} />
                      </div>
                    </div>
                    <div className="text-center">
                      <h4 className="text-[9px] font-black text-slate-900 tracking-tight uppercase">No Entries Detected</h4>
                      <p className="text-[7px] font-bold text-slate-500 uppercase tracking-wider mt-0.5 opacity-60">Click 'Refresh' to load account heads</p>
                    </div>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead className="bg-slate-50/50 text-[7px] font-black uppercase text-slate-600 tracking-wider border-b border-slate-200 sticky top-0">
                        <tr>
                          <th className="px-2 py-1">Account Code & Head Name</th>
                          <th className="px-2 py-1 text-right border-l border-slate-100">Opening</th>
                          <th className="px-2 py-1 text-right border-l border-slate-100">Debit</th>
                          <th className="px-2 py-1 text-right border-l border-slate-100">Credit</th>
                          <th className="px-2 py-1 text-right border-l border-slate-100 bg-slate-100">Current Balance</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-[9px] font-bold">
                        {entries.map((entry, i) => (
                          <tr
                            key={i}
                            onClick={() => setSelectedEntry(entry)}
                            className={`group hover:bg-slate-50 transition-all cursor-pointer ${selectedEntry === entry ? 'bg-slate-100' : ''}`}
                          >
                            <td className="px-2 py-1">
                              <div className="flex flex-col">
                                <span className="text-slate-700 font-black text-[8px] group-hover:underline">{entry.code}</span>
                                <span className="text-slate-900 font-black tracking-tight mt-0.5">{entry.headName}</span>
                              </div>
                            </td>
                            <td className="px-2 py-1 text-right border-l border-slate-100 font-mono text-slate-900 font-black">
                              {formatNumber(entry.opening)}
                            </td>
                            <td className="px-2 py-1 text-right border-l border-slate-100 font-mono text-slate-900 font-black">
                              {formatNumber(entry.debit)}
                            </td>
                            <td className="px-2 py-1 text-right border-l border-slate-100 font-mono text-slate-900 font-black">
                              {formatNumber(entry.credit)}
                            </td>
                            <td className="px-2 py-1 text-right border-l border-slate-100 bg-slate-50 font-mono font-black text-slate-900">
                              <div className="flex items-center justify-end gap-1">
                                {formatNumber(entry.balance)}
                                <ChevronRight size={10} className="text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      {/* Totals Row */}
                      <tfoot className="bg-slate-800 text-white font-black uppercase text-[7px] tracking-wider sticky bottom-0">
                        <tr>
                          <th className="px-2 py-1">AGGREGATE TOTALS</th>
                          <th className="px-2 py-1 text-right border-l border-slate-700">
                            ₹{formatNumber(totals.totalOpening)}
                          </th>
                          <th className="px-2 py-1 text-right border-l border-slate-700">
                            ₹{formatNumber(totals.totalDebit)}
                          </th>
                          <th className="px-2 py-1 text-right border-l border-slate-700">
                            ₹{formatNumber(totals.totalCredit)}
                          </th>
                          <th className="px-2 py-1 text-right border-l border-slate-700 bg-slate-700">
                            <div className="flex items-center justify-end gap-1">
                              <IndianRupee size={10} />
                              {formatNumber(totals.totalBalance)}
                            </div>
                          </th>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                )}
              </div>
            </div>

            {/* Ultra-Compact Guidelines */}
            <div className="bg-white border-2 border-slate-200 rounded-lg p-2 shadow-sm relative overflow-hidden group">
              <div className="flex items-center gap-1.5 mb-1.5">
                <div className="bg-slate-50 p-1 rounded-md text-slate-600">
                  <Database size={12} />
                </div>
                <h4 className="text-[8px] font-black tracking-tight uppercase text-slate-900">Setup Guidelines</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <div className="space-y-0.5">
                  <p className="text-[6px] font-black text-slate-600 uppercase tracking-wider">Opening Balance</p>
                  <p className="text-[8px] text-slate-600 leading-tight font-bold">Opening figures represent the starting position for the current fiscal period.</p>
                </div>
                <div className="space-y-0.5">
                  <p className="text-[6px] font-black text-slate-600 uppercase tracking-wider">Historical Data</p>
                  <p className="text-[8px] text-slate-600 leading-tight font-bold">Ensure all master heads are synchronized before applying opening balance modifications.</p>
                </div>
                <div className="space-y-0.5">
                  <p className="text-[6px] font-black text-slate-600 uppercase tracking-wider">Verification</p>
                  <p className="text-[8px] text-slate-600 leading-tight font-bold">Double-check the cumulative totals to ensure the initial trial balance remains consistent.</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </ConfigProvider>
  );
};

export default HeadOpeningBalance;

// Ultra-Compact Scrollbar Styles
const styles = `
  .scrollbar-thin::-webkit-scrollbar {
    width: 6px;
    height: 6px;
  }
  .scrollbar-thin::-webkit-scrollbar-track {
    background: #f1f5f9;
    border-radius: 3px;
  }
  .scrollbar-thin::-webkit-scrollbar-thumb {
    background: #6366f1;
    border-radius: 3px;
  }
  .scrollbar-thin::-webkit-scrollbar-thumb:hover {
    background: #4f46e5;
  }
  .scrollbar-track-slate-100::-webkit-scrollbar-track {
    background: #f1f5f9;
  }
  .scrollbar-thumb-indigo-500::-webkit-scrollbar-thumb {
    background: #6366f1;
  }
`;

// Inject styles
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement('style');
  styleSheet.textContent = styles;
  document.head.appendChild(styleSheet);
}
