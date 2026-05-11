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
  <div className="bg-white border-2 border-slate-200 rounded p-1 shadow-sm flex items-center gap-1.5 transition-all hover:shadow-md group">
    <div className={`p-1 rounded bg-slate-50 text-slate-600 group-hover:scale-110 transition-transform`}>
      <Icon size={11} />
    </div>
    <div>
      <p className="text-[6px] font-black text-slate-600 uppercase tracking-wider leading-none mb-0.5">{label}</p>
      <p className="text-[9px] font-black text-slate-900">{value}</p>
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
          borderRadius: 6,
        },
      }}
    >
      <style>{`
        /* Custom Scrollbar */
        .scrollbar-thin::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        .scrollbar-thin::-webkit-scrollbar-track {
          background: #f1f5f9;
          border-radius: 4px;
        }
        .scrollbar-thin::-webkit-scrollbar-thumb {
          background: #818cf8;
          border-radius: 4px;
        }
        .scrollbar-thin::-webkit-scrollbar-thumb:hover {
          background: #6366f1;
        }
      `}</style>
      <div className={`min-h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 ${className}`}>

        {/* Ultra-Compact Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-900 to-slate-900 px-2 py-1 flex flex-col md:flex-row md:items-center justify-between gap-2 sticky top-0 z-10 shadow-lg">
          <div className="flex items-center gap-1.5">
            <div className="bg-indigo-600 p-1 rounded text-white shadow-lg shadow-indigo-100">
              <ListTree size={12} />
            </div>
            <div>
              <h1 className="text-[9px] font-black text-white tracking-tight leading-none uppercase">Chart of Accounts</h1>
              <div className="flex items-center gap-1 mt-0.5">
                <p className="text-[6px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-0.5">
                  <Building2 size={7} /> Trust Nagpur
                </p>
                <span className="w-0.5 h-0.5 bg-slate-400 rounded-full"></span>
                <p className="text-[6px] font-black text-indigo-400 uppercase tracking-wider">Head Modification</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={loadHeads}
              className="px-2 py-1 text-white hover:text-white hover:bg-white/10 rounded text-[7px] font-black transition-all flex items-center gap-1 uppercase tracking-wider"
            >
              <RotateCcw size={10} />
              Refresh
            </button>
            <button
              onClick={handleBuildTree}
              className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-[7px] font-black shadow-md shadow-indigo-100 transition-all flex items-center gap-1 transform active:scale-95 uppercase tracking-wider"
            >
              <TreePine size={10} />
              BUILD TREE
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-1.5">
          <div className="max-w-7xl mx-auto space-y-1.5">

            {/* Ultra-Compact Summary Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-1.5 animate-in fade-in slide-in-from-top-4 duration-500">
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

            {/* Ultra-Compact Filters & Search */}
            <div className="bg-white border-2 border-slate-200 rounded p-1.5 shadow-sm flex flex-col md:flex-row items-center gap-1.5 animate-in fade-in slide-in-from-left-4 duration-700">
              <div className="flex-1 w-full relative">
                <Search size={12} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Filter by Head Name or Account Code..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full h-6 bg-white border-2 border-slate-300 rounded pl-8 pr-2 text-[9px] font-black text-slate-900 outline-none focus:border-slate-400 transition-all"
                />
              </div>
              <div className="flex items-center gap-1">
                <button className="h-6 px-3 bg-slate-100 text-slate-600 rounded font-black text-[7px] uppercase tracking-wider hover:bg-slate-200 transition-all flex items-center gap-1">
                  <FileText size={10} /> Export
                </button>
              </div>
            </div>

            {/* Ultra-Compact Account Ledger Matrix with Scroll */}
            <div className="bg-white border-2 border-slate-200 rounded shadow-xl overflow-hidden flex flex-col animate-in fade-in slide-in-from-bottom-6 duration-1000 max-h-[480px]">
              <div className="bg-gradient-to-r from-slate-50 to-slate-100 border-b-2 border-slate-200 px-2 py-0.5 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-1.5">
                  <div className="bg-white p-1 rounded shadow-sm text-slate-600">
                    <LayoutDashboard size={11} />
                  </div>
                  <div>
                    <h3 className="text-[8px] font-black text-slate-800 tracking-tight uppercase leading-none">
                      Account Head Matrix
                    </h3>
                    <p className="text-[6px] text-slate-600 font-black uppercase tracking-wider flex items-center gap-0.5 mt-0.5">
                      <Database size={7} /> Master Ledger Data
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <div className="hidden sm:flex items-center gap-1 px-1.5 py-0.5 bg-white border border-slate-200 rounded-full text-[6px] font-black text-slate-600">
                    <div className="w-1 h-1 bg-slate-600 rounded-full animate-pulse"></div>
                    REAL-TIME
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-auto scrollbar-thin scrollbar-thumb-indigo-400 scrollbar-track-slate-100">
                {loading ? (
                  <div className="flex flex-col items-center justify-center h-80 space-y-2">
                    <Loader2 size={28} className="text-slate-400 animate-spin" />
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-wider">Loading account heads...</p>
                  </div>
                ) : filteredEntries.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-80 space-y-4">
                    <div className="relative group">
                      <div className="relative bg-white p-6 rounded-full border-4 border-slate-50 shadow-inner transform group-hover:rotate-12 transition-transform">
                        <Database size={48} className="text-slate-100" strokeWidth={1} />
                      </div>
                    </div>
                    <div className="text-center">
                      <h4 className="text-[11px] font-black text-slate-800 tracking-tighter uppercase">No Master Heads Found</h4>
                      <p className="text-[7px] font-black text-slate-400 uppercase tracking-wider mt-0.5 opacity-60">Click 'Refresh' to load account hierarchy</p>
                    </div>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead className="bg-slate-50/50 text-[7px] font-black uppercase text-slate-600 tracking-wider border-b border-slate-200">
                        <tr>
                          <th className="px-2 py-1">Account Code & Head Name</th>
                          <th className="px-2 py-1 text-right border-l border-slate-100">Opening</th>
                          <th className="px-2 py-1 text-right border-l border-slate-100">Debit</th>
                          <th className="px-2 py-1 text-right border-l border-slate-100">Credit</th>
                          <th className="px-2 py-1 text-right border-l border-slate-100 bg-slate-50">Net Balance</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-[9px] font-black">
                        {filteredEntries.map((entry, i) => (
                          <tr
                            key={i}
                            onClick={() => setSelectedEntry(entry)}
                            className={`group hover:bg-slate-50 transition-all cursor-pointer ${selectedEntry === entry ? 'bg-slate-50' : ''}`}
                          >
                            <td className="px-2 py-1.5">
                              <div className="flex flex-col">
                                <span className="text-slate-900 font-black text-[8px] group-hover:underline">{entry.code}</span>
                                <span className="text-slate-900 font-black tracking-tight mt-0.5">{entry.headName}</span>
                              </div>
                            </td>
                            <td className="px-2 py-1.5 text-right border-l border-slate-100 font-mono text-slate-600">
                              {formatNumber(entry.opening)}
                            </td>
                            <td className="px-2 py-1.5 text-right border-l border-slate-100 font-mono text-slate-900">
                              {formatNumber(entry.debit)}
                            </td>
                            <td className="px-2 py-1.5 text-right border-l border-slate-100 font-mono text-slate-900">
                              {formatNumber(entry.credit)}
                            </td>
                            <td className="px-2 py-1.5 text-right border-l border-slate-100 bg-slate-50 font-mono font-black text-slate-900">
                              <div className="flex items-center justify-end gap-1">
                                {formatNumber(entry.balance)}
                                <ChevronRight size={10} className="text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity" />
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      {/* Totals Row */}
                      <tfoot className="bg-slate-900 text-white font-black uppercase text-[7px] tracking-wider">
                        <tr>
                          <th className="px-2 py-1">GRAND AGGREGATE</th>
                          <th className="px-2 py-1 text-right border-l border-slate-800">
                            ₹{formatNumber(totals.totalOpening)}
                          </th>
                          <th className="px-2 py-1 text-right border-l border-slate-800">
                            ₹{formatNumber(totals.totalDebit)}
                          </th>
                          <th className="px-2 py-1 text-right border-l border-slate-800">
                            ₹{formatNumber(totals.totalCredit)}
                          </th>
                          <th className="px-2 py-1 text-right border-l border-slate-800 bg-slate-800">
                            <div className="flex items-center justify-end gap-1">
                              <IndianRupee size={8} />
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

            {/* Ultra-Compact Legend */}
            <div className="bg-white border-2 border-slate-200 rounded p-1.5 shadow-md relative overflow-hidden group">
              <div className="flex items-center gap-1.5 mb-1">
                <div className="bg-slate-50 p-1 rounded text-slate-600">
                  <Database size={14} />
                </div>
                <h4 className="text-[8px] font-black tracking-tight uppercase text-slate-800">System Integration Guidelines</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-1.5">
                <div className="space-y-0.5">
                  <p className="text-[6px] font-black text-slate-600 uppercase tracking-wider">Hierarchy Control</p>
                  <p className="text-[7px] text-slate-600 leading-relaxed font-black">The 'Build Tree Structure' action synchronizes the flat head list with the organizational hierarchy defined in Master Settings.</p>
                </div>
                <div className="space-y-0.5">
                  <p className="text-[6px] font-black text-slate-600 uppercase tracking-wider">Transaction Balance</p>
                  <p className="text-[7px] text-slate-600 leading-relaxed font-black">Balances are computed dynamically from Voucher entries. Opening balances must be verified from the previous fiscal year's audit.</p>
                </div>
                <div className="space-y-0.5">
                  <p className="text-[6px] font-black text-slate-600 uppercase tracking-wider">Global Aggregate</p>
                  <p className="text-[7px] text-slate-600 leading-relaxed font-black">The grand totals provided in the matrix footer represent the consolidated health of the entire Chart of Accounts.</p>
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
