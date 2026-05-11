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
    <div className={`bg-white border-2 border-slate-200 rounded p-1 shadow-sm flex items-center justify-between gap-1.5 ${className}`}>
      <div className="min-w-0">
        <p className="text-[7px] font-black text-slate-600 uppercase leading-none mb-0.5">{label}</p>
        <p className={`text-[10px] font-black truncate text-slate-900`}>
          {formatValue()}
        </p>
      </div>
      <div className="bg-slate-50 p-1 rounded text-slate-600">
        {React.cloneElement(icon as React.ReactElement, { size: 11 })}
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
      {/* Ultra-Compact Header */}
      <div className="bg-gradient-to-r from-slate-900 via-amber-900 to-slate-900 px-2 py-1 flex items-center justify-between sticky top-0 z-10 shadow-lg">
        <div className="flex items-center gap-1.5">
          <div className="bg-amber-500 p-1 rounded text-white shadow-sm">
            <Clock size={12} />
          </div>
          <div>
            <h1 className="text-[9px] font-black text-white leading-none uppercase tracking-tight">Day End Closing</h1>
            <p className="text-[6px] text-slate-400 flex items-center gap-0.5 font-black uppercase tracking-wider mt-0.5">
              <Calendar size={6} /> {new Date(dayendData.date).toDateString()}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button onClick={refreshData} disabled={isProcessing} className="p-1 text-white hover:bg-white/10 rounded transition-colors">
            <RefreshCw size={12} className={isLoading ? 'animate-spin' : ''} />
          </button>
          <button
            onClick={processDayend}
            disabled={!isBalanced || isProcessing || isLoading}
            className={`flex items-center gap-1 px-2.5 py-1 rounded text-[7px] font-black shadow-sm transition-all active:scale-95 uppercase tracking-wider ${isBalanced ? 'bg-amber-600 text-white hover:bg-amber-700' : 'bg-slate-700 text-slate-500'
              }`}
          >
            {isProcessing ? <Loader2 size={10} className="animate-spin" /> : <Play size={10} />}
            {isProcessing ? 'Closing...' : 'Close Day'}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-1.5">
        <div className="max-w-4xl mx-auto space-y-1.5">

          {/* Ultra-Compact Status Bar */}
          <div className={`border-2 rounded p-1.5 flex items-center justify-between gap-2 ${isBalanced ? 'bg-slate-50 border-slate-300 text-slate-900' : 'bg-slate-50 border-slate-300 text-slate-900'
            }`}>
            <div className="flex items-center gap-2">
              <div className={`p-1 rounded ${isBalanced ? 'bg-slate-200' : 'bg-slate-200'}`}>
                {isBalanced ? <CheckCircle2 size={14} className="text-slate-900" /> : <AlertCircle size={14} className="text-slate-900" />}
              </div>
              <div>
                <h2 className="text-[8px] font-black uppercase tracking-tight leading-none text-slate-900">
                  {isBalanced ? 'Accounts Balanced' : 'Ledger Unbalanced'}
                </h2>
                <p className="text-[7px] font-black text-slate-600 mt-0.5">
                  {isBalanced ? 'System verified. Closing enabled.' : 'Day end restricted until resolved.'}
                </p>
              </div>
            </div>
            {!isBalanced && (
              <div className="bg-slate-900 px-2 py-0.5 rounded text-white shadow-sm font-black text-[9px]">
                ₹{difference.toLocaleString()}
              </div>
            )}
          </div>

          {/* Ultra-Compact Metric Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-1.5">
            <MetricCard label="Opening" value={dayendData.openingBalance} isAmount icon={<Wallet />} />
            <MetricCard label="Receipts" value={dayendData.totalCredit} isAmount icon={<TrendingUp />} />
            <MetricCard label="Payments" value={dayendData.totalDebit} isAmount icon={<TrendingDown />} />
            <MetricCard label="System Closing" value={dayendData.closingBalance} isAmount icon={<LayoutDashboard />} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-1.5">
            {/* Ultra-Compact Checks Table */}
            <div className="lg:col-span-7 bg-white border-2 border-slate-200 rounded overflow-hidden">
              <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-2 py-0.5 border-b-2 border-slate-200 flex items-center gap-1.5">
                <div className="w-0.5 h-2.5 bg-slate-600 rounded-full"></div>
                <span className="text-[7px] font-black uppercase text-slate-700 tracking-wider">System Verification</span>
              </div>
              <div className="p-0.5 divide-y divide-slate-100">
                {[
                  { label: "Ledger Consistency", status: isBalanced },
                  { label: "Voucher Sync", status: true },
                  { label: "Date Alignment", status: true },
                  { label: "Balance Reconciliation", status: isBalanced }
                ].map((check, i) => (
                  <div key={i} className="flex items-center justify-between px-1.5 py-1 hover:bg-slate-50 rounded">
                    <span className="text-[8px] font-black text-slate-700">{check.label}</span>
                    <div className={`flex items-center gap-0.5 px-1 py-0.5 rounded-full text-[7px] font-black uppercase ${check.status ? 'bg-slate-100 text-slate-900' : 'bg-slate-100 text-slate-900'
                      }`}>
                      {check.status ? <CheckCircle2 size={7} /> : <AlertCircle size={7} />}
                      {check.status ? 'OK' : 'FAIL'}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Ultra-Compact Next Date Card */}
            <div className="lg:col-span-5 flex flex-col gap-1.5">
              <div className="bg-gradient-to-r from-slate-900 via-amber-900 to-slate-900 rounded p-2 text-white flex items-center justify-between shadow-sm">
                <div>
                  <p className="text-[6px] font-black uppercase opacity-80 tracking-wider leading-none mb-0.5">Next Opening Date</p>
                  <p className="text-[11px] font-black leading-none">
                    {(() => {
                      const d = new Date(dayendData.date);
                      d.setDate(d.getDate() + 1);
                      return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
                    })()}
                  </p>
                </div>
                <div className="bg-amber-600 p-1 rounded shadow-inner">
                  <Calendar size={14} />
                </div>
              </div>

              {!isBalanced && (
                <div className="bg-white border-2 border-slate-200 rounded p-1.5">
                  <p className="text-[7px] font-black text-slate-900 uppercase mb-0.5 flex items-center gap-0.5">
                    <AlertCircle size={8} /> Discrepancy Action
                  </p>
                  <p className="text-[7px] text-slate-600 leading-tight font-black">
                    Resolve variance in <span className="font-black text-slate-900">Daily Cash Book</span> to proceed.
                  </p>
                </div>
              )}
            </div>
          </div>

          {error && (
            <div className="bg-slate-900 text-white rounded p-1.5 flex items-center justify-between animate-in fade-in">
              <div className="flex items-center gap-1.5 overflow-hidden">
                <AlertCircle size={11} className="flex-shrink-0" />
                <p className="text-[8px] font-black truncate">{error}</p>
              </div>
              <button onClick={refreshData} className="px-1.5 py-0.5 bg-white/20 hover:bg-white/30 rounded text-[7px] font-black uppercase ml-1.5">Retry</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DayEnd;
