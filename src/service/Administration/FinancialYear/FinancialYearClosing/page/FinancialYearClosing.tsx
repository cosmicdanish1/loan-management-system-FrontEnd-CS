// page/FinancialYearClosing.tsx

import React from 'react';
import {
  X,
  Calendar,
  TrendingDown,
  Building2,
  ShieldCheck,
  CalendarRange,
  Clock,
  ArrowRight
} from 'lucide-react';
import { ConfigProvider, App, Spin } from 'antd';
import { apiService } from '../../../../../services/api';

const FinancialYearClosingContent = () => {
  const { message } = App.useApp();
  const [startDate, setStartDate] = React.useState<string>('Loading...');
  const [endDate, setEndDate] = React.useState<string>('Loading...');
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchCurrentYear = async () => {
      try {
        const response = await apiService.getCurrentFinancialYear();
        if (response.success && response.data) {
          const fy = response.data;
          const rawStart = fy.startDate || fy.start_date;
          const rawEnd = fy.endDate || fy.end_date;

          const formatDate = (raw: string | null | undefined) => {
            if (!raw) return 'Not Set';
            const d = new Date(raw);
            if (isNaN(d.getTime())) return 'Not Set';
            return d.toLocaleDateString('en-GB', {
              day: '2-digit',
              month: 'short',
              year: 'numeric'
            }).replace(/ /g, '-');
          };

          setStartDate(formatDate(rawStart));
          setEndDate(formatDate(rawEnd));
        } else {
          message.error('Fiscal Error: Unable to determine currently active financial year.');
        }
      } catch (error) {
        message.error('System Connectivity Error: Identity server unreachable.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchCurrentYear();
  }, []);

  const handleClose = () => {
    if (window.electron?.ipcRenderer) {
      window.electron.ipcRenderer.send('close-window');
    }
  };
  return (
    <div className="h-screen flex flex-col bg-white font-sans selection:bg-indigo-100 overflow-hidden">

      {/* Sleek Minimal Header */}
      <div
        className="bg-slate-900 px-4 py-3 flex items-center justify-between z-10"
        style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
      >
        <div className="flex items-center gap-3">
          <div className="bg-indigo-500/20 p-2 rounded-lg text-indigo-400">
            <TrendingDown size={18} />
          </div>
          <div>
            <h1 className="text-sm font-bold text-white tracking-tight leading-none uppercase">
              Year Ending
            </h1>
            <div className="flex items-center gap-2 mt-1">
              <p className="text-[10px] font-medium text-slate-400 uppercase tracking-widest leading-none">
                Fiscal Period Finalization
              </p>
            </div>
          </div>
        </div>
        <button
          onClick={handleClose}
          className="text-slate-400 hover:text-white hover:bg-white/10 p-1.5 rounded-lg transition-all"
          style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
        >
          <X size={18} />
        </button>
      </div>

      {/* Ultra-Clean Content Area */}
      <div className="flex-1 flex flex-col p-6 bg-slate-50/50 justify-center relative">
        <Spin spinning={isLoading} tip="Loading Fiscal Matrix...">
          <div className="max-w-md w-full mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">

            <div className="bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden">
              <div className="bg-slate-50 border-b border-slate-100 px-5 py-3">
                <h2 className="text-[11px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                  <CalendarRange size={14} className="text-indigo-500" />
                  Financial Year Ending
                </h2>
              </div>

              <div className="p-6 space-y-4">
                {/* Date Matrix */}
                <div className="grid grid-cols-1 gap-4">
                  {/* Start Date */}
                  <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100 group hover:border-indigo-200 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="bg-white p-2 rounded-lg shadow-sm text-slate-400 group-hover:text-indigo-500 transition-colors">
                        <Clock size={16} />
                      </div>
                      <label className="text-[11px] font-bold text-slate-500 uppercase tracking-tight">
                        Start Date
                      </label>
                    </div>
                    <span className="text-sm font-black text-indigo-600 font-mono tracking-tight bg-white px-3 py-1 rounded-lg shadow-inner ring-1 ring-slate-100">
                      {startDate}
                    </span>
                  </div>

                  <div className="flex justify-center -my-2 opacity-20">
                    <ArrowRight size={14} className="rotate-90 text-slate-400" />
                  </div>

                  {/* End Date */}
                  <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100 group hover:border-indigo-200 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="bg-white p-2 rounded-lg shadow-sm text-slate-400 group-hover:text-indigo-500 transition-colors">
                        <Calendar size={16} />
                      </div>
                      <label className="text-[11px] font-bold text-slate-500 uppercase tracking-tight">
                        End Date
                      </label>
                    </div>
                    <span className="text-sm font-black text-indigo-600 font-mono tracking-tight bg-white px-3 py-1 rounded-lg shadow-inner ring-1 ring-slate-100">
                      {endDate}
                    </span>
                  </div>
                </div>
              </div>

              {/* Status Indicator */}
              <div className="px-6 py-3 bg-indigo-50 border-t border-indigo-100/50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse" />
                  <span className="text-[10px] font-black text-indigo-600 uppercase tracking-tight">Period Locked</span>
                </div>
                <div className="flex items-center gap-1">
                  <ShieldCheck size={12} className="text-indigo-400" />
                  <span className="text-[9px] font-bold text-indigo-400 uppercase">Audit Verified</span>
                </div>
              </div>
            </div>

            {/* Info Section */}
            <div className="bg-indigo-900 rounded-2xl p-4 text-white shadow-lg relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-transparent pointer-events-none"></div>
              <div className="relative z-10 flex items-start gap-3">
                <div className="bg-white/10 p-2 rounded-xl h-fit">
                  <Calendar size={18} className="text-indigo-300" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest leading-none">
                    Financial Year Period:
                  </h4>
                  <p className="text-[11px] text-slate-300 font-medium leading-relaxed">
                    This shows the current financial year period for year-end closing operations.
                  </p>
                </div>
              </div>
            </div>

          </div>
        </Spin>
      </div>

      {/* Minimal Entity Footer */}
      <div className="px-6 py-4 bg-white border-t border-slate-100 flex items-center justify-between opacity-60">
        <div className="flex items-center gap-2">
          <Building2 size={12} className="text-slate-400" />
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">Trust Nagpur - Financial Systems</span>
        </div>
        <div className="flex items-center gap-3">
          <ShieldCheck size={12} className="text-emerald-500" />
          <span className="text-[9px] font-medium text-slate-400 uppercase tracking-tighter">Verified Protocol</span>
        </div>
      </div>
    </div>
  );
};

const FinancialYearClosing = () => (
  <ConfigProvider
    theme={{
      token: {
        colorPrimary: '#6366f1',
        borderRadius: 6,
      },
    }}
  >
    <App>
      <FinancialYearClosingContent />
    </App>
  </ConfigProvider>
);

export default FinancialYearClosing;
