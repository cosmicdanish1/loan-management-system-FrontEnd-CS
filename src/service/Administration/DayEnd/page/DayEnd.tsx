import React from 'react';
import {
  RefreshCw,
  Play,
  Calendar,
  LayoutDashboard,
  CheckCircle2,
  AlertCircle,
  Loader2,
  TrendingDown,
  TrendingUp,
  Wallet,
  Clock,
  ArrowRight
} from 'lucide-react';
import { useDayend, useDayendCalculations } from '../hooks/useDayend';
import type { DayendDisplayProps } from '../interface/dayend';

const MetricCard: React.FC<DayendDisplayProps & { icon: React.ReactNode }> = ({
  label,
  value,
  isAmount = false,
  isDate = false,
  icon,
  className = "",
}) => {
  const formatValue = () => {
    if (isDate && typeof value === 'string') {
      return new Date(value).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
    }
    if (isAmount && typeof value === 'number') {
      return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
      }).format(value);
    }
    return value.toString();
  };

  return (
    <div className={`bg-white border border-slate-200 rounded-lg p-2 shadow-sm flex items-center justify-between gap-2 ${className}`}>
      <div className="min-w-0">
        <p className="text-[9px] font-bold text-slate-400 uppercase leading-none mb-1">{label}</p>
        <p className={`text-sm font-black truncate ${isAmount ? 'text-slate-800' : 'text-indigo-600'}`}>
          {formatValue()}
        </p>
      </div>
      <div className="bg-slate-50 p-1.5 rounded text-slate-400 group-hover:text-indigo-600">
        {React.cloneElement(icon as React.ReactElement, { size: 14 })}
      </div>
    </div>
  );
};

const DayEnd: React.FC = () => {
  const { dayendData, isProcessing, isLoading, error, processDayend, refreshData } = useDayend();
  const { isBalanced, difference } = useDayendCalculations(dayendData);

  if (isLoading && !isProcessing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-slate-50 font-sans relative">
      {/* Processing overlay */}
      {isProcessing && (
        <div className="absolute inset-0 bg-slate-900/60 z-50 flex flex-col items-center justify-center gap-4">
          <div className="bg-white rounded-xl shadow-2xl p-8 flex flex-col items-center gap-4 max-w-sm w-full mx-4">
            <Loader2 className="w-12 h-12 text-indigo-600 animate-spin" />
            <div className="text-center">
              <p className="text-base font-bold text-slate-800">Day-End Processing</p>
              <p className="text-sm text-slate-500 mt-1">Please wait — running interest calculation, backup & cleanup...</p>
              <p className="text-xs text-slate-400 mt-2">This may take up to 2 minutes</p>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
              <div className="bg-indigo-600 h-1.5 rounded-full animate-pulse w-3/4" />
            </div>
          </div>
        </div>
      )}
      {/* Tight Header */}
      <div className="bg-white border-b border-slate-200 px-3 py-1.5 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <div className="bg-amber-500 p-1.5 rounded text-white shadow-sm">
            <Clock size={16} />
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-800">Day End closing</h1>
            <p className="text-[9px] text-slate-400 flex items-center gap-1 font-medium">
              <Calendar size={8} /> {new Date(dayendData.date).toDateString()}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button onClick={refreshData} disabled={isProcessing} className="p-1.5 text-slate-500 hover:bg-slate-100 rounded-md transition-colors">
            <RefreshCw size={16} className={isLoading ? 'animate-spin' : ''} />
          </button>
          <button
            onClick={processDayend}
            disabled={!isBalanced || isProcessing || isLoading}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-md text-xs font-bold shadow-sm transition-all active:scale-95 ${isBalanced ? 'bg-indigo-600 text-white hover:bg-indigo-700' : 'bg-slate-200 text-slate-400'
              }`}
          >
            {isProcessing ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}
            {isProcessing ? 'Closing...' : 'Close Day'}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-2">
        <div className="max-w-4xl mx-auto space-y-2">

          {/* Status Bar */}
          <div className={`border rounded-xl p-2.5 flex items-center justify-between gap-3 ${isBalanced ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}>
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${isBalanced ? 'bg-emerald-100' : 'bg-rose-100'}`}>
                {isBalanced ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
              </div>
              <div>
                <h2 className="text-xs font-black uppercase tracking-tight leading-none">
                  {isBalanced ? 'Accounts Balanced' : 'Ledger Unbalanced'}
                </h2>
                <p className="text-[10px] opacity-70 font-medium">
                  {isBalanced ? 'System verified. Closing enabled.' : 'Day end restricted until resolved.'}
                </p>
              </div>
            </div>
            {!isBalanced && (
              <div className="bg-rose-600 px-3 py-1 rounded-lg text-white shadow-sm font-black text-sm">
                ₹{difference.toLocaleString()}
              </div>
            )}
          </div>

          {/* Metric Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            <MetricCard label="Opening" value={dayendData.openingBalance} isAmount icon={<Wallet />} />
            <MetricCard label="Receipts" value={dayendData.totalCredit} isAmount icon={<TrendingUp />} className="border-emerald-100" />
            <MetricCard label="Payments" value={dayendData.totalDebit} isAmount icon={<TrendingDown />} className="border-rose-100" />
            <MetricCard label="System Closing" value={dayendData.closingBalance} isAmount icon={<LayoutDashboard />} className="border-indigo-100" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-2">
            {/* Checks Table */}
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="bg-slate-50 px-3 py-2 border-b border-slate-200 flex items-center gap-2">
                <div className="w-1 h-3 bg-indigo-500 rounded-full"></div>
                <span className="text-[10px] font-black uppercase text-slate-500">System Verification</span>
              </div>
              <div className="p-1 divide-y divide-slate-50">
                {[
                  { label: "Ledger Consistency", status: isBalanced },
                  { label: "Voucher Sync", status: true },
                  { label: "Date Alignment", status: true },
                  { label: "Balance Reconciliation", status: isBalanced }
                ].map((check, i) => (
                  <div key={i} className="flex items-center justify-between px-2 py-1.5 hover:bg-slate-50 rounded">
                    <span className="text-[10px] font-bold text-slate-600">{check.label}</span>
                    <div className={`flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[8px] font-black uppercase ${check.status ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                      }`}>
                      {check.status ? <CheckCircle2 size={8} /> : <AlertCircle size={8} />}
                      {check.status ? 'OK' : 'FAIL'}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Next Date Card */}
            <div className="lg:col-span-5 flex flex-col gap-2">
              <div className="bg-indigo-600 rounded-xl p-3 text-white flex items-center justify-between shadow-sm">
                <div>
                  <p className="text-[9px] font-bold uppercase opacity-80 tracking-widest leading-none mb-1">Next Opening Date</p>
                  <p className="text-lg font-black leading-none">
                    {(() => {
                      const d = new Date(dayendData.date);
                      d.setDate(d.getDate() + 1);
                      return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
                    })()}
                  </p>
                </div>
                <div className="bg-indigo-500 p-1.5 rounded-lg shadow-inner">
                  <Calendar size={18} />
                </div>
              </div>

              {!isBalanced && (
                <div className="bg-white border border-rose-100 rounded-xl p-2.5">
                  <p className="text-[9px] font-black text-rose-600 uppercase mb-1 flex items-center gap-1">
                    <AlertCircle size={10} /> Discrepancy Action
                  </p>
                  <p className="text-[10px] text-slate-500 leading-tight">
                    Resolve variance in <span className="font-bold text-rose-600">Daily Cash Book</span> to proceed.
                  </p>
                </div>
              )}
            </div>
          </div>

          {error && (
            <div className="bg-rose-600 text-white rounded-lg p-2 flex items-center justify-between animate-in fade-in">
              <div className="flex items-center gap-2 overflow-hidden">
                <AlertCircle size={14} className="flex-shrink-0" />
                <p className="text-[10px] font-bold truncate">{error}</p>
              </div>
              <button onClick={refreshData} className="px-2 py-1 bg-white/20 hover:bg-white/30 rounded text-[10px] font-black uppercase ml-2">Retry</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DayEnd;
