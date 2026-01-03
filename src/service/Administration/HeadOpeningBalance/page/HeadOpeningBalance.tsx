// page/HeadOpeningBalance.tsx

import React, { useState, useMemo } from 'react';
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
  ChevronRight
} from 'lucide-react';
import { ConfigProvider } from 'antd';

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

const MetricBadge: React.FC<{ icon: LucideIcon, label: string, value: string, colorClass: string }> = ({
  icon: Icon, label, value, colorClass
}) => (
  <div className="bg-white border border-slate-100 rounded-xl p-3 shadow-sm flex items-center gap-3 transition-all hover:shadow-md border-b-4 group">
    <div className={`p-2 rounded-lg ${colorClass} group-hover:scale-110 transition-transform`}>
      <Icon size={18} />
    </div>
    <div>
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider leading-none mb-1">{label}</p>
      <p className="text-sm font-black text-slate-800">{value}</p>
    </div>
  </div>
);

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

  const handleBuildTree = () => {
    console.log('Building tree structure for opening balances...');
    // Tree building logic would go here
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
      <div className={`min-h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 ${className}`}>

        {/* Premium Header */}
        <div className="bg-white border-b border-slate-200 px-4 py-2 flex flex-col md:flex-row md:items-center justify-between gap-3 sticky top-0 z-10 shadow-sm transition-all duration-300">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-lg shadow-indigo-100 ring-4 ring-indigo-50">
              <Database size={20} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800 tracking-tight leading-none uppercase">Opening Balances</h1>
              <div className="flex items-center gap-2 mt-1.5">
                <p className="text-slate-500 text-[10px] font-semibold uppercase tracking-widest opacity-70 flex items-center gap-1">
                  <Building2 size={10} /> Trust Nagpur
                </p>
                <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                <p className="text-indigo-600 text-[10px] font-bold uppercase tracking-widest">Master Ledger Initializer</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => console.log('Refresh')}
              className="px-4 py-2 text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg text-sm font-semibold transition-all flex items-center gap-2"
            >
              <RotateCcw size={16} />
              Refresh
            </button>
            <button
              onClick={handleBuildTree}
              className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-bold shadow-md shadow-indigo-100 transition-all flex items-center gap-2 transform active:scale-95"
            >
              <TreePine size={16} />
              BUILD TREE STRUCTURE
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-4 lg:p-6">
          <div className="max-w-7xl mx-auto space-y-4">

            {/* Quick Summary Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 animate-in fade-in slide-in-from-top-4 duration-500">
              <MetricBadge
                icon={Wallet}
                label="Opening Aggregate"
                value={`₹${formatNumber(totals.totalOpening)}`}
                colorClass="bg-indigo-50 text-indigo-600 border-indigo-400"
              />
              <MetricBadge
                icon={ArrowUpRight}
                label="Total Debits"
                value={`₹${formatNumber(totals.totalDebit)}`}
                colorClass="bg-rose-50 text-rose-600 border-rose-400"
              />
              <MetricBadge
                icon={ArrowDownLeft}
                label="Total Credits"
                value={`₹${formatNumber(totals.totalCredit)}`}
                colorClass="bg-emerald-50 text-emerald-600 border-emerald-400"
              />
              <MetricBadge
                icon={CheckCircle2}
                label="Net Balance"
                value={`₹${formatNumber(totals.totalBalance)}`}
                colorClass="bg-blue-50 text-blue-600 border-blue-400"
              />
            </div>

            {/* Account Ledger Matrix */}
            <div className="bg-white border-2 border-slate-100 rounded-3xl shadow-xl overflow-hidden flex flex-col animate-in fade-in slide-in-from-bottom-6 duration-1000">
              <div className="bg-slate-50 border-b border-slate-100 px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="bg-white p-2 rounded-xl shadow-sm text-indigo-600 ring-1 ring-slate-100">
                    <LayoutDashboard size={18} />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-slate-800 tracking-tight uppercase">
                      Opening Balance Matrix
                    </h3>
                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest flex items-center gap-1 mt-0.5">
                      <ListTree size={10} /> Initial Account Setup
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-white border border-slate-200 rounded-full text-[10px] font-black text-slate-500">
                    <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse"></div>
                    REAL-TIME SYNC
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-auto min-h-[400px]">
                {entries.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-[400px] space-y-6">
                    <div className="relative group">
                      <div className="absolute inset-0 bg-indigo-100 blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
                      <div className="relative bg-white p-8 rounded-full border-4 border-slate-50 shadow-inner transform group-hover:rotate-12 transition-transform">
                        <Database size={64} className="text-slate-100" strokeWidth={1} />
                      </div>
                    </div>
                    <div className="text-center">
                      <h4 className="text-xl font-black text-slate-800 tracking-tighter uppercase">No Entries Detected</h4>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1 opacity-60">Run 'Build Tree Structure' to load account heads</p>
                    </div>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead className="bg-slate-50/50 text-[10px] font-black uppercase text-slate-400 tracking-widest border-b border-slate-100">
                        <tr>
                          <th className="px-6 py-4">Account Code & Head Name</th>
                          <th className="px-6 py-4 text-right border-l border-slate-50">Opening</th>
                          <th className="px-6 py-4 text-right border-l border-slate-50">Debit</th>
                          <th className="px-6 py-4 text-right border-l border-slate-50">Credit</th>
                          <th className="px-6 py-4 text-right border-l border-slate-50 bg-indigo-50/30">Current Balance</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50 text-sm font-medium">
                        {entries.map((entry, i) => (
                          <tr
                            key={i}
                            onClick={() => setSelectedEntry(entry)}
                            className={`group hover:bg-slate-50 transition-all cursor-pointer ${selectedEntry === entry ? 'bg-indigo-50/50' : ''}`}
                          >
                            <td className="px-6 py-4">
                              <div className="flex flex-col">
                                <span className="text-indigo-600 font-black text-xs group-hover:underline">{entry.code}</span>
                                <span className="text-slate-800 font-bold tracking-tight mt-0.5">{entry.headName}</span>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-right border-l border-slate-50 font-mono text-slate-600 font-bold">
                              {formatNumber(entry.opening)}
                            </td>
                            <td className="px-6 py-4 text-right border-l border-slate-50 font-mono text-slate-500">
                              {formatNumber(entry.debit)}
                            </td>
                            <td className="px-6 py-4 text-right border-l border-slate-50 font-mono text-slate-500">
                              {formatNumber(entry.credit)}
                            </td>
                            <td className="px-6 py-4 text-right border-l border-slate-50 bg-indigo-50/20 font-mono font-black text-indigo-700">
                              <div className="flex items-center justify-end gap-2">
                                {formatNumber(entry.balance)}
                                <ChevronRight size={14} className="text-indigo-300 opacity-0 group-hover:opacity-100 transition-opacity" />
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      {/* Totals Row */}
                      <tfoot className="bg-slate-900 text-white font-black uppercase text-[10px] tracking-widest">
                        <tr>
                          <th className="px-6 py-4">AGGREGATE TOTALS</th>
                          <th className="px-6 py-4 text-right border-l border-slate-800">
                            ₹{formatNumber(totals.totalOpening)}
                          </th>
                          <th className="px-6 py-4 text-right border-l border-slate-800">
                            ₹{formatNumber(totals.totalDebit)}
                          </th>
                          <th className="px-6 py-4 text-right border-l border-slate-800">
                            ₹{formatNumber(totals.totalCredit)}
                          </th>
                          <th className="px-6 py-4 text-right border-l border-slate-800 bg-indigo-900">
                            <div className="flex items-center justify-end gap-2">
                              <IndianRupee size={12} />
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

            {/* Matrix Guidelines */}
            <div className="bg-white border-2 border-slate-100 rounded-3xl p-6 shadow-md relative overflow-hidden group border-b-8 border-b-indigo-600">
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-indigo-50 p-2 rounded-xl text-indigo-600">
                  <Database size={24} />
                </div>
                <h4 className="text-lg font-black tracking-tight uppercase text-slate-800">Setup Guidelines</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">Opening Balance</p>
                  <p className="text-xs text-slate-500 leading-relaxed font-semibold">Opening figures represent the starting position for the current fiscal period.</p>
                </div>
                <div className="space-y-2">
                  <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Historical Data</p>
                  <p className="text-xs text-slate-500 leading-relaxed font-semibold">Ensure all master heads are synchronized before applying opening balance modifications.</p>
                </div>
                <div className="space-y-2">
                  <p className="text-[10px] font-black text-rose-600 uppercase tracking-widest">Verification</p>
                  <p className="text-xs text-slate-500 leading-relaxed font-semibold">Double-check the cumulative totals to ensure the initial trial balance remains consistent.</p>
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
