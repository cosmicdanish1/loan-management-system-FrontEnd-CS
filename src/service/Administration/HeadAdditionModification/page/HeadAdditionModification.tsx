// page/HeadAdditionModification.tsx

import React, { useState, useMemo, useEffect } from 'react';
import {
  TreePine,
  Search,
  RotateCcw,
  Database,
  ArrowUpRight,
  ArrowDownLeft,
  Wallet,
  ChevronRight,
  CheckCircle2,
  Building2,
  ListTree,
  FileText,
  IndianRupee,
  LayoutDashboard,
  LucideIcon,
  Loader2
} from 'lucide-react';
import { ConfigProvider, message } from 'antd';
import apiService from '../../../../services/api';

// Interface for account entries
interface AccountEntry {
  code: string;
  parentCode: string;
  headName: string;
  headType: string;
  interest: string;
  pflag: string;
  opBal: number;
  opening: number;
  debit: number;
  credit: number;
  balance: number;
}

interface HeadAdditionModificationProps {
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

const HeadAdditionModification: React.FC<HeadAdditionModificationProps> = ({
  className = ''
}) => {
  const [entries, setEntries] = useState<AccountEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<AccountEntry | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const loadHeads = async () => {
    setLoading(true);
    try {
      const response = await apiService.getHeadMaster();
      if (response.success && Array.isArray(response.data)) {
        setEntries(response.data as AccountEntry[]);
      } else {
        setEntries([]);
      }
    } catch (err) {
      console.error('Error loading head master:', err);
      message.error('Failed to load account heads');
      setEntries([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHeads();
  }, []);

  // Helper function to format numbers
  const formatNumber = (num: number): string => {
    return num.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  const handleBuildTree = () => {
    loadHeads();
  };

  // Filter entries by search term
  const filteredEntries = useMemo(() => {
    if (!searchTerm) return entries;
    const term = searchTerm.toLowerCase();
    return entries.filter(e =>
      e.code.toLowerCase().includes(term) ||
      e.headName.toLowerCase().includes(term) ||
      (e.parentCode || '').toLowerCase().includes(term)
    );
  }, [entries, searchTerm]);

  // Calculate totals from filtered entries
  const totals = useMemo(() => {
    return filteredEntries.reduce(
      (acc, entry) => ({
        totalOpening: acc.totalOpening + entry.opening,
        totalDebit: acc.totalDebit + entry.debit,
        totalCredit: acc.totalCredit + entry.credit,
        totalBalance: acc.totalBalance + entry.balance,
      }),
      { totalOpening: 0, totalDebit: 0, totalCredit: 0, totalBalance: 0 }
    );
  }, [filteredEntries]);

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
              <ListTree size={20} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800 tracking-tight leading-none uppercase">Chart of Accounts</h1>
              <div className="flex items-center gap-2 mt-1.5">
                <p className="text-slate-500 text-[10px] font-semibold uppercase tracking-widest opacity-70 flex items-center gap-1">
                  <Building2 size={10} /> Trust Nagpur
                </p>
                <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                <p className="text-indigo-600 text-[10px] font-bold uppercase tracking-widest">Head Modification</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={loadHeads}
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
                label="Total Opening"
                value={`₹${formatNumber(totals.totalOpening)}`}
                colorClass="bg-indigo-50 text-indigo-600 border-indigo-400"
              />
              <MetricBadge
                icon={ArrowUpRight}
                label="Aggregate Debits"
                value={`₹${formatNumber(totals.totalDebit)}`}
                colorClass="bg-rose-50 text-rose-600 border-rose-400"
              />
              <MetricBadge
                icon={ArrowDownLeft}
                label="Aggregate Credits"
                value={`₹${formatNumber(totals.totalCredit)}`}
                colorClass="bg-emerald-50 text-emerald-600 border-emerald-400"
              />
              <MetricBadge
                icon={CheckCircle2}
                label="Final Balance"
                value={`₹${formatNumber(totals.totalBalance)}`}
                colorClass="bg-blue-50 text-blue-600 border-blue-400"
              />
            </div>

            {/* Matrix Filters & Search */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row items-center gap-4 animate-in fade-in slide-in-from-left-4 duration-700">
              <div className="flex-1 w-full relative">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Filter by Head Name or Account Code..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full h-11 bg-slate-50 border-2 border-slate-50 rounded-xl pl-12 pr-4 text-sm font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                />
              </div>
              <div className="flex items-center gap-2">
                <button className="h-11 px-6 bg-slate-100 text-slate-600 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-slate-200 transition-all flex items-center gap-2">
                  <FileText size={16} /> Export Data
                </button>
              </div>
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
                      Account Head Matrix
                    </h3>
                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest flex items-center gap-1 mt-0.5">
                      <Database size={10} /> Master Ledger Data
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-white border border-slate-200 rounded-full text-[10px] font-black text-slate-500">
                    <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse"></div>
                    REAL-TIME ANALYSIS
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-auto min-h-[400px]">
                {loading ? (
                  <div className="flex flex-col items-center justify-center h-[400px] space-y-4">
                    <Loader2 size={40} className="text-indigo-400 animate-spin" />
                    <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Loading account heads...</p>
                  </div>
                ) : filteredEntries.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-[400px] space-y-6">
                    <div className="relative group">
                      <div className="absolute inset-0 bg-indigo-100 blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
                      <div className="relative bg-white p-8 rounded-full border-4 border-slate-50 shadow-inner transform group-hover:rotate-12 transition-transform">
                        <Database size={64} className="text-slate-100" strokeWidth={1} />
                      </div>
                    </div>
                    <div className="text-center">
                      <h4 className="text-xl font-black text-slate-800 tracking-tighter uppercase">No Master Heads Found</h4>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1 opacity-60">Click 'Refresh' to load account hierarchy</p>
                    </div>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead className="bg-slate-50/50 text-[10px] font-black uppercase text-slate-400 tracking-widest border-b border-slate-100">
                        <tr>
                          <th className="px-6 py-4">Account Code & Head Name</th>
                          <th className="px-6 py-4 text-right border-l border-slate-50">Opening</th>
                          <th className="px-6 py-4 text-right border-l border-slate-50 text-indigo-600">Debit</th>
                          <th className="px-6 py-4 text-right border-l border-slate-50 text-emerald-600">Credit</th>
                          <th className="px-6 py-4 text-right border-l border-slate-50 bg-indigo-50/30">Net Balance</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50 text-sm font-medium">
                        {filteredEntries.map((entry, i) => (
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
                            <td className="px-6 py-4 text-right border-l border-slate-50 font-mono text-slate-500">
                              {formatNumber(entry.opening)}
                            </td>
                            <td className="px-6 py-4 text-right border-l border-slate-50 font-mono text-rose-600 font-bold">
                              {formatNumber(entry.debit)}
                            </td>
                            <td className="px-6 py-4 text-right border-l border-slate-50 font-mono text-emerald-600 font-bold">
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
                          <th className="px-6 py-4">GRAND AGGREGATE</th>
                          <th className="px-6 py-4 text-right border-l border-slate-800">
                            ₹{formatNumber(totals.totalOpening)}
                          </th>
                          <th className="px-6 py-4 text-right border-l border-slate-800 text-rose-400">
                            ₹{formatNumber(totals.totalDebit)}
                          </th>
                          <th className="px-6 py-4 text-right border-l border-slate-800 text-emerald-400">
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

            {/* Matrix Legend */}
            <div className="bg-white border-2 border-slate-100 rounded-3xl p-6 shadow-md relative overflow-hidden group border-b-8 border-b-indigo-600">
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-indigo-50 p-2 rounded-xl text-indigo-600">
                  <Database size={24} />
                </div>
                <h4 className="text-lg font-black tracking-tight uppercase text-slate-800">System Integration Guidelines</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">Hierarchy Control</p>
                  <p className="text-xs text-slate-500 leading-relaxed font-semibold">The 'Build Tree Structure' action synchronizes the flat head list with the organizational hierarchy defined in Master Settings.</p>
                </div>
                <div className="space-y-2">
                  <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Transaction Balance</p>
                  <p className="text-xs text-slate-500 leading-relaxed font-semibold">Balances are computed dynamically from Voucher entries. Opening balances must be verified from the previous fiscal year's audit.</p>
                </div>
                <div className="space-y-2">
                  <p className="text-[10px] font-black text-rose-600 uppercase tracking-widest">Global Aggregate</p>
                  <p className="text-xs text-slate-500 leading-relaxed font-semibold">The grand totals provided in the matrix footer represent the consolidated health of the entire Chart of Accounts.</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </ConfigProvider>
  );
};

export default HeadAdditionModification;
