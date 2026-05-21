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

const DepositLoanSlab: React.FC<{ onClose?: () => void }> = ({ onClose }) => {
  const [selectedType, setSelectedType] = useState<DepositType>('FD');
  const [filterStartDate, setFilterStartDate] = useState<dayjs.Dayjs | null>(null);
  const [filterEndDate, setFilterEndDate] = useState<dayjs.Dayjs | null>(null);
  const [slabData, setSlabData] = useState<SlabRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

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

  const handleSave = async () => {
    if (slabData.length === 0) {
      message.warning('No slab data to save');
      return;
    }
    setSaving(true);
    try {
      const response = await apiService.saveDepositLoanSlabs(slabData, selectedType);
      if (response.success) {
        message.success('Slabs saved successfully');
      } else {
        message.error(response.error || 'Failed to save slabs');
      }
    } catch {
      message.error('Failed to save slabs');
    } finally {
      setSaving(false);
    }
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
          borderRadius: 6,
        },
      }}
    >
      <style>{`
        .slab-datepicker .ant-picker {
          background-color: white !important;
          border: 2px solid #cbd5e1 !important;
          height: 24px !important;
          border-radius: 6px !important;
        }
        .slab-datepicker .ant-picker-input > input {
          font-weight: 900 !important;
          font-size: 9px !important;
          color: #0f172a !important;
        }
        .slab-datepicker .ant-picker:focus,
        .slab-datepicker .ant-picker-focused {
          border-color: #94a3b8 !important;
          box-shadow: none !important;
        }
        .ant-picker-input > input::placeholder {
          color: #cbd5e1 !important;
          font-size: 8px !important;
        }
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
      <div className="min-h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 overflow-hidden">

        {/* Ultra-Compact Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-900 to-slate-900 px-2 py-1 flex flex-col md:flex-row md:items-center justify-between gap-2 sticky top-0 z-10 shadow-lg">
          <div className="flex items-center gap-1.5">
            <div className="bg-indigo-600 p-1 rounded text-white shadow-lg shadow-indigo-100">
              <Layers size={12} />
            </div>
            <div>
              <h1 className="text-[9px] font-black text-white tracking-tight leading-none uppercase">Deposit Interest Slab</h1>
              <p className="text-[6px] font-black text-slate-400 uppercase tracking-wider mt-0.5 flex items-center gap-0.5">
                <Database size={7} /> Configuration Management
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden md:flex items-center bg-white/5 rounded-full p-0.5 border border-white/10">
              {(['FD', 'RD', 'LN'] as DepositType[]).map((type) => (
                <button
                  key={type}
                  onClick={() => handleTypeChange(type)}
                  className={`px-2 py-1 rounded-full text-[7px] font-black uppercase tracking-tight transition-all ${selectedType === type
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                    }`}
                >
                  {type === 'FD' ? 'Fixed Deposit' : type === 'RD' ? 'Recurring Deposit' : 'Loan'}
                </button>
              ))}
            </div>
            {onClose && (
              <button
                onClick={onClose}
                className="p-1 text-slate-400 hover:text-rose-500 hover:bg-white/10 rounded-full transition-all"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-auto p-1.5">
          <div className="max-w-7xl mx-auto space-y-1.5">

            {/* Ultra-Compact Quick Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-1.5 animate-in fade-in slide-in-from-top-4 duration-500">
              <MetricBadge
                icon={TrendingUp}
                label="Active Slabs"
                value={`${filteredData.length} Configs`}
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

            {/* Ultra-Compact Matrix Filters */}
            <div className="bg-white border-2 border-slate-200 rounded p-1.5 shadow-sm flex flex-col md:flex-row items-end gap-1.5 animate-in fade-in slide-in-from-left-4 duration-700">
              <div className="flex-1 w-full space-y-0.5">
                <label className="text-[7px] font-black text-slate-600 uppercase tracking-wider flex items-center gap-0.5">
                  <Calendar size={8} /> Validity Period Range
                </label>
                <div className="grid grid-cols-2 gap-1">
                  <DatePicker
                    placeholder="Effective From"
                    value={filterStartDate}
                    onChange={setFilterStartDate}
                    className="w-full slab-datepicker"
                  />
                  <DatePicker
                    placeholder="Effective UpTo"
                    value={filterEndDate}
                    onChange={setFilterEndDate}
                    className="w-full slab-datepicker"
                  />
                </div>
              </div>

              <div className="flex-[0.5] w-full space-y-0.5 lg:hidden">
                <label className="text-[7px] font-black text-slate-600 uppercase tracking-wider">Type Selector</label>
                <select
                  value={selectedType}
                  onChange={(e) => handleTypeChange(e.target.value as DepositType)}
                  className="w-full h-6 bg-white border-2 border-slate-300 rounded px-2 text-[9px] font-black uppercase tracking-tight outline-none focus:border-slate-400 transition-all"
                >
                  <option value="FD">Fixed Deposit</option>
                  <option value="RD">Recurring Deposit</option>
                  <option value="LN">Loan</option>
                </select>
              </div>

              <button className="h-6 px-4 bg-slate-900 text-white rounded font-black text-[7px] uppercase tracking-wider shadow-lg hover:bg-slate-800 transition-all hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-1">
                <Search size={10} /> Filter
              </button>
            </div>

            {/* Ultra-Compact Matrix Table with Scroll */}
            <div className="bg-white border-2 border-slate-200 rounded shadow-xl overflow-hidden flex flex-col animate-in fade-in slide-in-from-bottom-6 duration-1000 max-h-[480px]">
              <div className="bg-gradient-to-r from-slate-50 to-slate-100 border-b-2 border-slate-200 px-2 py-0.5 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-1.5">
                  <div className="bg-white p-1 rounded shadow-sm text-slate-600">
                    <LayoutDashboard size={11} />
                  </div>
                  <div>
                    <h3 className="text-[8px] font-black text-slate-800 tracking-tight uppercase leading-none">
                      {selectedType} Slab Table
                    </h3>
                    <p className="text-[6px] text-slate-600 font-black uppercase tracking-wider flex items-center gap-0.5 mt-0.5">
                      <List size={7} /> Detailed Interest Structure
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <div className="hidden sm:flex items-center gap-1 px-1.5 py-0.5 bg-white border border-slate-200 rounded-full text-[6px] font-black text-slate-600">
                    <div className="w-1 h-1 bg-slate-600 rounded-full animate-pulse"></div>
                    REAL-TIME
                  </div>
                  <button
                    onClick={handleSave}
                    disabled={saving || slabData.length === 0}
                    title="Save slabs to database"
                    className="p-1 hover:bg-slate-200 rounded text-slate-400 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {saving ? <Loader2 size={11} className="animate-spin" /> : <FileText size={11} />}
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-auto scrollbar-thin scrollbar-thumb-indigo-400 scrollbar-track-slate-100">
                {loading ? (
                  <div className="flex flex-col items-center justify-center h-80 space-y-2">
                    <Loader2 size={28} className="text-slate-400 animate-spin" />
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-wider">Loading slabs...</p>
                  </div>
                ) : filteredData.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-80 space-y-4">
                    <div className="relative group">
                      <div className="relative bg-white p-6 rounded-full border-4 border-slate-50 shadow-inner transform group-hover:rotate-12 transition-transform">
                        <Database size={48} className="text-slate-200" strokeWidth={1} />
                      </div>
                    </div>
                    <div className="text-center">
                      <h4 className="text-[11px] font-black text-slate-800 tracking-tighter">EMPTY DATA REPOSITORY</h4>
                      <p className="text-[7px] font-black text-slate-400 uppercase tracking-wider mt-0.5 opacity-60">No interest slabs detected for this category</p>
                    </div>
                    <button className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-[7px] font-black uppercase tracking-wider hover:bg-slate-200 transition-all">
                      Initialize Default Slabs
                    </button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead className="bg-slate-50/50 text-[7px] font-black uppercase text-slate-600 tracking-wider border-b border-slate-200">
                        <tr>
                          <th className="px-2 py-1 text-center">Sr.</th>
                          <th className="px-2 py-1 border-l border-slate-100">Scheme</th>
                          <th className="px-2 py-1 border-l border-slate-100">Amount Range (₹)</th>
                          <th className="px-2 py-1 border-l border-slate-100">Period Range</th>
                          <th className="px-2 py-1 border-l border-slate-100 text-center">Unit</th>
                          <th className="px-2 py-1 border-l border-slate-100 text-center">Base Rate</th>
                          <th className="px-2 py-1 border-l border-slate-100 text-center">Premature</th>
                          <th className="px-2 py-1 border-l border-slate-100">Applicable From</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-[9px] font-black">
                        {filteredData.map((row, i) => (
                          <tr key={i} className="group hover:bg-slate-50/50 transition-all cursor-default relative overflow-hidden">
                            <td className="px-2 py-1.5 text-center">
                              <span className="bg-slate-100 text-slate-600 w-5 h-5 rounded flex items-center justify-center text-[7px] font-black">{row.srNo}</span>
                            </td>
                            <td className="px-2 py-1.5 border-l border-slate-100">
                              <span className="font-mono text-[8px] font-black text-slate-900 bg-slate-50 px-1 py-0.5 rounded">{row.schemeCode || '—'}</span>
                            </td>
                            <td className="px-2 py-1.5 border-l border-slate-100">
                              <div className="flex flex-col">
                                <span className="text-slate-900 font-black tracking-tight">
                                  ₹{Number(row.fromAmount).toLocaleString()} <span className="text-slate-400 font-medium">to</span> ₹{Number(row.uptoAmount).toLocaleString()}
                                </span>
                                <span className="text-[6px] text-slate-600 font-black uppercase tracking-tight flex items-center gap-0.5 mt-0.5">
                                  <IndianRupee size={6} /> Principal Bracket
                                </span>
                              </div>
                            </td>
                            <td className="px-2 py-1.5 border-l border-slate-100">
                              <div className="flex flex-col">
                                <span className="text-slate-900 font-black tracking-tight">
                                  {row.fromPeriod} <span className="text-slate-400 font-medium">to</span> {row.uptoPeriod}
                                </span>
                                <span className="text-[6px] text-slate-600 font-black uppercase tracking-tight flex items-center gap-0.5 mt-0.5">
                                  <Timer size={7} /> Duration
                                </span>
                              </div>
                            </td>
                            <td className="px-2 py-1.5 border-l border-slate-100 text-center">
                              <span className="px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded text-[7px] font-black uppercase tracking-wider">{row.periodUnit}</span>
                            </td>
                            <td className="px-2 py-1.5 border-l border-slate-100 text-center">
                              <span className="text-slate-900 font-black text-[11px]">{Number(row.interestRate).toFixed(2)}<span className="text-[8px] opacity-60">%</span></span>
                            </td>
                            <td className="px-2 py-1.5 border-l border-slate-100 text-center">
                              <span className="text-slate-900 font-black text-[10px]">{Number(row.prematureInterestRate).toFixed(2)}<span className="text-[7px] opacity-60">%</span></span>
                            </td>
                            <td className="px-2 py-1.5 border-l border-slate-100">
                              <div className="flex items-center gap-1.5 group-hover:translate-x-1 transition-transform">
                                <div className="space-y-0.5">
                                  <div className="flex items-center gap-1 text-[8px] font-black text-slate-700">
                                    <div className="w-1 h-1 bg-slate-600 rounded-full"></div>
                                    {row.applicableFromDate ? dayjs(row.applicableFromDate).format('DD-MMM-YYYY') : '—'}
                                  </div>
                                  {row.applicableUptoDate && (
                                    <div className="flex items-center gap-1 text-[8px] font-black text-slate-500">
                                      <div className="w-1 h-1 bg-slate-300 rounded-full"></div>
                                      {dayjs(row.applicableUptoDate).format('DD-MMM-YYYY')}
                                    </div>
                                  )}
                                </div>
                                <ChevronRight size={10} className="text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity ml-auto" />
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
