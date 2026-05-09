// page/DepositLoanSlab.tsx

import React, { useState, useEffect } from 'react';
import {
  X,
  Layers,
  TrendingUp,
  Calendar,
  Search,
  FileText,
  IndianRupee,
  ChevronRight,
  Database,
  CheckCircle2,
  Clock,
  LayoutDashboard,
  Percent,
  List,
  Timer,
  LucideIcon,
  Loader2
} from 'lucide-react';
import { DatePicker, ConfigProvider, message } from 'antd';
import dayjs from 'dayjs';
import apiService from '../../../../services/api';

interface SlabRow {
  id?: number;
  srNo: number;
  fdrd: string;
  schemeCode: string;
  fromAmount: number;
  uptoAmount: number;
  fromPeriod: number;
  uptoPeriod: number;
  periodUnit: string;
  interestRate: number;
  prematureInterestRate: number;
  applicableFromDate: string;
  applicableUptoDate: string;
}

type DepositType = 'FD' | 'RD' | 'LN';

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

const DepositLoanSlab: React.FC<{ onClose?: () => void }> = ({ onClose }) => {
  const [selectedType, setSelectedType] = useState<DepositType>('FD');
  const [filterStartDate, setFilterStartDate] = useState<dayjs.Dayjs | null>(null);
  const [filterEndDate, setFilterEndDate] = useState<dayjs.Dayjs | null>(null);
  const [slabData, setSlabData] = useState<SlabRow[]>([]);
  const [loading, setLoading] = useState(false);

  const loadSlabs = async (type: DepositType) => {
    setLoading(true);
    try {
      const response = await apiService.getDepositLoanSlabs(type);
      if (response.success && response.data) {
        const rows = (response.data as any[]).map((row: any, i: number) => ({
          ...row,
          srNo: i + 1,
        }));
        setSlabData(rows);
      } else {
        setSlabData([]);
      }
    } catch (err) {
      console.error('Error loading slabs:', err);
      message.error('Failed to load slab data');
      setSlabData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSlabs(selectedType);
  }, [selectedType]);

  const handleTypeChange = (type: DepositType) => {
    setSelectedType(type);
  };

  // Filter by date if set
  const filteredData = slabData.filter(row => {
    if (filterStartDate && row.applicableFromDate) {
      if (dayjs(row.applicableFromDate).isBefore(filterStartDate, 'day')) return false;
    }
    if (filterEndDate && row.applicableUptoDate) {
      if (dayjs(row.applicableUptoDate).isAfter(filterEndDate, 'day')) return false;
    }
    return true;
  });

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#6366f1', // indigo-500
          borderRadius: 8,
        },
      }}
    >
      <div className="min-h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 overflow-hidden">

        {/* Premium Header */}
        <div className="bg-white border-b border-slate-200 px-4 py-2 flex flex-col md:flex-row md:items-center justify-between gap-3 sticky top-0 z-10 shadow-sm transition-all duration-300">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-indigo-600 to-blue-500 p-2 rounded-xl text-white shadow-lg shadow-indigo-100 ring-4 ring-indigo-50">
              <Layers size={20} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800 tracking-tight leading-none">Deposit Interest Slab</h1>
              <p className="text-slate-500 text-[10px] font-semibold uppercase tracking-widest mt-1.5 opacity-70 flex items-center gap-1">
                <Database size={10} /> Configuration Management
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center bg-slate-100 rounded-full p-1 border border-slate-200">
              {(['FD', 'RD', 'LN'] as DepositType[]).map((type) => (
                <button
                  key={type}
                  onClick={() => handleTypeChange(type)}
                  className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-tighter transition-all ${selectedType === type
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-500 hover:text-indigo-600'
                    }`}
                >
                  {type === 'FD' ? 'Fixed Deposit' : type === 'RD' ? 'Recurring Deposit' : 'Loan'}
                </button>
              ))}
            </div>
            {onClose && (
              <button
                onClick={onClose}
                className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-full transition-all"
              >
                <X size={20} />
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-auto p-4 lg:p-1">
          <div className="max-w-7xl mx-auto space-y-1">

            {/* Quick Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 animate-in fade-in slide-in-from-top-4 duration-500">
              <MetricBadge
                icon={TrendingUp}
                label="Active Slabs"
                value={`${filteredData.length} Configurations`}
                colorClass="bg-indigo-50 text-indigo-600 border-indigo-400"
              />
              <MetricBadge
                icon={Clock}
                label="Type"
                value={selectedType === 'FD' ? 'Fixed Deposit' : selectedType === 'RD' ? 'Recurring Deposit' : 'Loan'}
                colorClass="bg-emerald-50 text-emerald-600 border-emerald-400"
              />
              <MetricBadge
                icon={Percent}
                label="Avg. Interest"
                value={filteredData.length > 0
                  ? `${(filteredData.reduce((s, r) => s + Number(r.interestRate), 0) / filteredData.length).toFixed(2)}% PA`
                  : '—'}
                colorClass="bg-amber-50 text-amber-600 border-amber-400"
              />
              <MetricBadge
                icon={CheckCircle2}
                label="System Status"
                value={loading ? 'Loading...' : 'Synchronized'}
                colorClass="bg-blue-50 text-blue-600 border-blue-400"
              />
            </div>

            {/* Matrix Filters */}
            <div className="bg-white border border-slate-200 rounded-2xl p-2 shadow-sm flex flex-col md:flex-row items-end gap-4 animate-in fade-in slide-in-from-left-4 duration-700">
              <div className="flex-1 w-full space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
                  <Calendar size={12} /> Validity Period Range
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <DatePicker
                    placeholder="Effective From"
                    value={filterStartDate}
                    onChange={setFilterStartDate}
                    className="w-full h-11 border-2 border-slate-50 rounded-xl font-bold text-slate-700"
                  />
                  <DatePicker
                    placeholder="Effective UpTo"
                    value={filterEndDate}
                    onChange={setFilterEndDate}
                    className="w-full h-11 border-2 border-slate-50 rounded-xl font-bold text-slate-700"
                  />
                </div>
              </div>

              <div className="flex-[0.5] w-full space-y-2 lg:hidden">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Type Selector</label>
                <select
                  value={selectedType}
                  onChange={(e) => handleTypeChange(e.target.value as DepositType)}
                  className="w-full h-11 bg-slate-50 border-2 border-slate-50 rounded-xl px-4 text-sm font-black uppercase tracking-tighter outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                >
                  <option value="FD">Fixed Deposit</option>
                  <option value="RD">Recurring Deposit</option>
                  <option value="LN">Loan</option>
                </select>
              </div>

              <button className="h-11 px-8 bg-indigo-600 text-white rounded-xl font-black text-xs uppercase tracking-widest shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-2">
                <Search size={16} /> Filter Results
              </button>
            </div>

            {/* Matrix Table */}
            <div className="bg-white border-2 border-slate-100 rounded-3xl shadow-xl overflow-hidden flex flex-col animate-in fade-in slide-in-from-bottom-6 duration-1000">
              <div className="bg-slate-50 border-b border-slate-100 px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="bg-white p-2 rounded-xl shadow-sm text-indigo-600 ring-1 ring-slate-100">
                    <LayoutDashboard size={18} />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-slate-800 tracking-tight uppercase">
                      {selectedType} Slab Table
                    </h3>
                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest flex items-center gap-1 mt-0.5">
                      <List size={10} /> Detailed Interest Structure
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-white border border-slate-200 rounded-full text-[10px] font-black text-slate-500">
                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
                    REAL-TIME SYNC
                  </div>
                  <button className="p-2 hover:bg-slate-200 rounded-lg text-slate-400 transition-colors">
                    <FileText size={18} />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-auto min-h-[450px]">
                {loading ? (
                  <div className="flex flex-col items-center justify-center h-[450px] space-y-4">
                    <Loader2 size={40} className="text-indigo-400 animate-spin" />
                    <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Loading slabs...</p>
                  </div>
                ) : filteredData.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-[450px] space-y-6">
                    <div className="relative group">
                      <div className="absolute inset-0 bg-indigo-100 blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
                      <div className="relative bg-white p-8 rounded-full border-4 border-slate-50 shadow-inner transform group-hover:rotate-12 transition-transform">
                        <Database size={64} className="text-slate-200" strokeWidth={1} />
                      </div>
                    </div>
                    <div className="text-center">
                      <h4 className="text-xl font-black text-slate-800 tracking-tighter">EMPTY DATA REPOSITORY</h4>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1 opacity-60">No interest slabs detected for this category</p>
                    </div>
                    <button className="px-6 py-2.5 bg-slate-100 text-slate-600 rounded-full text-xs font-black uppercase tracking-widest hover:bg-slate-200 transition-all">
                      Initialize Default Slabs
                    </button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead className="bg-slate-50/50 text-[10px] font-black uppercase text-slate-400 tracking-widest border-b border-slate-100">
                        <tr>
                          <th className="px-6 py-4 text-center">Sr.</th>
                          <th className="px-6 py-4 border-l border-slate-50">Scheme</th>
                          <th className="px-6 py-4 border-l border-slate-50">Amount Range (₹)</th>
                          <th className="px-6 py-4 border-l border-slate-50">Period Range</th>
                          <th className="px-6 py-4 border-l border-slate-50 text-center">Unit</th>
                          <th className="px-6 py-4 border-l border-slate-50 text-center">Base Rate</th>
                          <th className="px-6 py-4 border-l border-slate-50 text-center">Premature</th>
                          <th className="px-6 py-4 border-l border-slate-50">Applicable From</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50 text-sm font-medium">
                        {filteredData.map((row, i) => (
                          <tr key={i} className="group hover:bg-indigo-50/30 transition-all cursor-default relative overflow-hidden">
                            <td className="px-6 py-4 text-center">
                              <span className="bg-slate-100 text-slate-500 w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-black">{row.srNo}</span>
                            </td>
                            <td className="px-6 py-4 border-l border-slate-50">
                              <span className="font-mono text-[11px] font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">{row.schemeCode || '—'}</span>
                            </td>
                            <td className="px-6 py-4 border-l border-slate-50">
                              <div className="flex flex-col">
                                <span className="text-slate-800 font-black tracking-tight">
                                  ₹{Number(row.fromAmount).toLocaleString()} <span className="text-slate-300 font-medium">to</span> ₹{Number(row.uptoAmount).toLocaleString()}
                                </span>
                                <span className="text-[9px] text-slate-400 font-black uppercase tracking-tighter flex items-center gap-1 mt-0.5">
                                  <IndianRupee size={8} /> Principal Bracket
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4 border-l border-slate-50">
                              <div className="flex flex-col">
                                <span className="text-slate-800 font-black tracking-tight">
                                  {row.fromPeriod} <span className="text-slate-300 font-medium">to</span> {row.uptoPeriod}
                                </span>
                                <span className="text-[9px] text-slate-400 font-black uppercase tracking-tighter flex items-center gap-1 mt-0.5">
                                  <Timer size={10} /> Duration
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4 border-l border-slate-50 text-center">
                              <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded text-[9px] font-black uppercase tracking-widest">{row.periodUnit}</span>
                            </td>
                            <td className="px-6 py-4 border-l border-slate-50 text-center">
                              <span className="text-indigo-600 font-black text-base">{Number(row.interestRate).toFixed(2)}<span className="text-xs opacity-60">%</span></span>
                            </td>
                            <td className="px-6 py-4 border-l border-slate-50 text-center">
                              <span className="text-rose-500 font-black">{Number(row.prematureInterestRate).toFixed(2)}<span className="text-[10px] opacity-60">%</span></span>
                            </td>
                            <td className="px-6 py-4 border-l border-slate-50">
                              <div className="flex items-center gap-2 group-hover:translate-x-1 transition-transform">
                                <div className="space-y-1">
                                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-600">
                                    <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></div>
                                    {row.applicableFromDate ? dayjs(row.applicableFromDate).format('DD-MMM-YYYY') : '—'}
                                  </div>
                                  {row.applicableUptoDate && (
                                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400">
                                      <div className="w-1.5 h-1.5 bg-slate-200 rounded-full"></div>
                                      {dayjs(row.applicableUptoDate).format('DD-MMM-YYYY')}
                                    </div>
                                  )}
                                </div>
                                <ChevronRight size={14} className="text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity ml-auto" />
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            {/* Matrix Legend */}
         

          </div>
        </div>
      </div>
    </ConfigProvider>
  );
};

export default DepositLoanSlab;
