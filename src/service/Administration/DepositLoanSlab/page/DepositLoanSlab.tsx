// page/DepositLoanSlab.tsx

import React, { useState } from 'react';
import {
  X,
  Layers,
  TrendingUp,
  Calendar,
  Info,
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
  LucideIcon
} from 'lucide-react';
import { DatePicker, ConfigProvider } from 'antd';
import dayjs from 'dayjs';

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
  const [selectedType, setSelectedType] = useState<DepositType>('loan');
  const [filterStartDate, setFilterStartDate] = useState<dayjs.Dayjs | null>(dayjs());
  const [filterEndDate, setFilterEndDate] = useState<dayjs.Dayjs | null>(null);

  // Mock data - in a real app, this would come from a service/hook
  const [slabData] = useState<SlabRow[]>([]);

  const handleTypeChange = (type: DepositType) => {
    setSelectedType(type);
  };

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
              <h1 className="text-xl font-bold text-slate-800 tracking-tight leading-none">Interest Slab Matrix</h1>
              <p className="text-slate-500 text-[10px] font-semibold uppercase tracking-widest mt-1.5 opacity-70 flex items-center gap-1">
                <Database size={10} /> Configuration Management
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center bg-slate-100 rounded-full p-1 border border-slate-200">
              {(['fixed', 'recurring', 'loan'] as DepositType[]).map((type) => (
                <button
                  key={type}
                  onClick={() => handleTypeChange(type)}
                  className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-tighter transition-all ${selectedType === type
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'text-slate-500 hover:text-indigo-600'
                    }`}
                >
                  {type} {type === 'loan' ? '' : 'Deposit'}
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

        <div className="flex-1 overflow-auto p-4 lg:p-6">
          <div className="max-w-7xl mx-auto space-y-4">

            {/* Quick Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 animate-in fade-in slide-in-from-top-4 duration-500">
              <MetricBadge
                icon={TrendingUp}
                label="Active Slabs"
                value="12 Configurations"
                colorClass="bg-indigo-50 text-indigo-600 border-indigo-400"
              />
              <MetricBadge
                icon={Clock}
                label="Latest Update"
                value="24 Oct 2025"
                colorClass="bg-emerald-50 text-emerald-600 border-emerald-400"
              />
              <MetricBadge
                icon={Percent}
                label="Avg. Interest"
                value="8.45% PA"
                colorClass="bg-amber-50 text-amber-600 border-amber-400"
              />
              <MetricBadge
                icon={CheckCircle2}
                label="System Status"
                value="Synchronized"
                colorClass="bg-blue-50 text-blue-600 border-blue-400"
              />
            </div>

            {/* Matrix Filters */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row items-end gap-4 animate-in fade-in slide-in-from-left-4 duration-700">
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
                  <option value="fixed">Fixed Deposit</option>
                  <option value="recurring">Recurring Deposit</option>
                  <option value="loan">Loan Portfolio</option>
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
                {slabData.length === 0 ? (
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
                          <th className="px-6 py-4 border-l border-slate-50">Amount Range (₹)</th>
                          <th className="px-6 py-4 border-l border-slate-50">Period Range</th>
                          <th className="px-6 py-4 border-l border-slate-50 text-center">Unit</th>
                          <th className="px-6 py-4 border-l border-slate-50 text-center">Base Rate</th>
                          <th className="px-6 py-4 border-l border-slate-50 text-center">Premature</th>
                          <th className="px-6 py-4 border-l border-slate-50">Applicability</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50 text-sm font-medium">
                        {slabData.map((row, i) => (
                          <tr key={i} className="group hover:bg-indigo-50/30 transition-all cursor-default relative overflow-hidden">
                            <td className="px-6 py-4 text-center">
                              <span className="bg-slate-100 text-slate-500 w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-black">{row.srNo}</span>
                            </td>
                            <td className="px-6 py-4 border-l border-slate-50">
                              <div className="flex flex-col">
                                <span className="text-slate-800 font-black tracking-tight">{row.amountFrom} <span className="text-slate-300 font-medium">to</span> {row.amountUpTo}</span>
                                <span className="text-[9px] text-slate-400 font-black uppercase tracking-tighter flex items-center gap-1 mt-0.5">
                                  <IndianRupee size={8} /> Principal Bracket
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4 border-l border-slate-50">
                              <div className="flex flex-col">
                                <span className="text-slate-800 font-black tracking-tight">{row.periodFrom} <span className="text-slate-300 font-medium">to</span> {row.periodUpTo}</span>
                                <span className="text-[9px] text-slate-400 font-black uppercase tracking-tighter flex items-center gap-1 mt-0.5">
                                  <Timer size={10} /> Duration Scan
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4 border-l border-slate-50 text-center">
                              <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded text-[9px] font-black uppercase tracking-widest">{row.unit}</span>
                            </td>
                            <td className="px-6 py-4 border-l border-slate-50 text-center">
                              <span className="text-indigo-600 font-black text-base">{row.rate}<span className="text-xs opacity-60">%</span></span>
                            </td>
                            <td className="px-6 py-4 border-l border-slate-50 text-center">
                              <span className="text-rose-500 font-black">{row.prematureRate}<span className="text-[10px] opacity-60">%</span></span>
                            </td>
                            <td className="px-6 py-4 border-l border-slate-50">
                              <div className="flex items-center gap-2 group-hover:translate-x-1 transition-transform">
                                <div className="space-y-1">
                                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-600">
                                    <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></div>
                                    {row.applicableFrom}
                                  </div>
                                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400">
                                    <div className="w-1.5 h-1.5 bg-slate-200 rounded-full"></div>
                                    {row.applicableUpTo}
                                  </div>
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
            <div className="bg-indigo-900 rounded-3xl p-6 text-indigo-100 shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-8 transform translate-x-1/4 -translate-y-1/4 opacity-10 group-hover:scale-110 transition-transform duration-1000">
                <Info size={160} strokeWidth={1} />
              </div>
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-indigo-800 p-2 rounded-xl text-indigo-100">
                    <Info size={24} />
                  </div>
                  <h4 className="text-lg font-black tracking-tight uppercase">MATRIX GUIDELINES</h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Base Rate Policy</p>
                    <p className="text-xs leading-relaxed opacity-80">All rates specified are per-annum and calculated on the day-end closing balance of the respective accounts.</p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Premature Closure</p>
                    <p className="text-xs leading-relaxed opacity-80">Premature withdrawal rates apply if the investment period is less than the committed duration in the slab setup.</p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Auto-Renewal</p>
                    <p className="text-xs leading-relaxed opacity-80">Upon maturity, the latest applicable slab for that date will be used for auto-reinvestment calculation.</p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </ConfigProvider>
  );
};

export default DepositLoanSlab;
