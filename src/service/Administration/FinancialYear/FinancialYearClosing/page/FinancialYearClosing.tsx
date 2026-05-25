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
  ArrowRight,
  Lock
} from 'lucide-react';
import { ConfigProvider, App, Spin, Modal } from 'antd';
import { apiService } from '../../../../../services/api';

const FinancialYearClosingContent = () => {
  const { message } = App.useApp();
  const [startDate, setStartDate] = React.useState<string>('Loading...');
  const [endDate, setEndDate] = React.useState<string>('Loading...');
  const [isLoading, setIsLoading] = React.useState(true);
  // BUG FIX 4a: Track yearCode so the close action knows which year to finalize.
  const [yearCode, setYearCode] = React.useState<number | null>(null);
  const [isAlreadyClosed, setIsAlreadyClosed] = React.useState(false);
  const [isClosing, setIsClosing] = React.useState(false);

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
          setYearCode(fy.yearCode ?? fy.yearcode ?? null);
          setIsAlreadyClosed(!!(fy.closedAt || fy.closed_at));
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

  // BUG FIX 4b: Added close-year action — was missing entirely, making this page display-only.
  const handleCloseYear = () => {
    if (!yearCode) {
      message.warning('No active financial year found to close.');
      return;
    }
    Modal.confirm({
      title: 'Close Financial Year',
      content: `This will formally lock Financial Year ${yearCode} (${startDate} → ${endDate}). This action cannot be undone. Proceed?`,
      okText: 'Close Year',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: async () => {
        setIsClosing(true);
        try {
          const response = await apiService.closeFinancialYear(yearCode);
          if (response.success) {
            message.success(`Financial Year ${yearCode} has been formally closed.`);
            setIsAlreadyClosed(true);
          } else {
            message.error(response.error || 'Failed to close financial year.');
          }
        } catch (error) {
          message.error('System Error: Unable to close financial year.');
        } finally {
          setIsClosing(false);
        }
      },
    });
  };

  const handleClose = () => {
    if (window.electron?.ipcRenderer) {
      window.electron.ipcRenderer.send('close-window');
    }
  };
  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 via-white to-slate-50 font-sans selection:bg-indigo-100 overflow-hidden">

      {/* Ultra-Compact Minimal Header */}
      <div
        className="bg-gradient-to-r from-slate-900 via-indigo-900 to-slate-900 px-2 py-1 flex items-center justify-between z-10 shadow-lg"
        style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
      >
        <div className="flex items-center gap-1.5">
          <div className="bg-white/10 p-1 rounded-lg text-white backdrop-blur-sm">
            <TrendingDown size={12} />
          </div>
          <div>
            <h1 className="text-[10px] font-black text-white tracking-tight leading-none uppercase">
              Year Ending
            </h1>
            <div className="flex items-center gap-1 mt-0.5">
              <p className="text-[7px] font-bold text-slate-300 uppercase tracking-wider leading-none">
                Fiscal Period Finalization
              </p>
            </div>
          </div>
        </div>
        <button
          onClick={handleClose}
          className="text-slate-300 hover:text-white hover:bg-white/10 p-1 rounded-md transition-all"
          style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
        >
          <X size={12} />
        </button>
      </div>

      {/* Ultra-Compact Content Area */}
      <div className="flex-1 flex flex-col p-2 justify-center relative">
        <Spin spinning={isLoading} tip="Loading Fiscal Matrix...">
          <div className="max-w-md w-full mx-auto space-y-2 animate-in fade-in slide-in-from-bottom-2 duration-300">

            <div className="bg-white border-2 border-slate-200 rounded-lg shadow-md overflow-hidden">
              <div className="bg-gradient-to-r from-slate-50 to-slate-100 border-b border-slate-200 px-2 py-1">
                <h2 className="text-[8px] font-black text-slate-600 uppercase tracking-wider flex items-center gap-1">
                  <CalendarRange size={10} className="text-slate-600" />
                  Financial Year Ending
                </h2>
              </div>

              <div className="p-2 space-y-2">
                {/* Ultra-Compact Date Matrix */}
                <div className="grid grid-cols-1 gap-2">
                  {/* Start Date */}
                  <div className="flex items-center justify-between p-1.5 bg-slate-50 rounded-lg border-2 border-slate-200 group hover:border-slate-300 transition-all">
                    <div className="flex items-center gap-1.5">
                      <div className="bg-white p-1 rounded-md shadow-sm text-slate-500 group-hover:text-slate-700 transition-colors">
                        <Clock size={10} />
                      </div>
                      <label className="text-[8px] font-black text-slate-600 uppercase tracking-tight">
                        Start Date
                      </label>
                    </div>
                    <span className="text-[9px] font-black text-slate-900 font-mono tracking-tight bg-white px-1.5 py-0.5 rounded-md shadow-inner ring-1 ring-slate-200">
                      {startDate}
                    </span>
                  </div>

                  <div className="flex justify-center -my-1 opacity-20">
                    <ArrowRight size={10} className="rotate-90 text-slate-400" />
                  </div>

                  {/* End Date */}
                  <div className="flex items-center justify-between p-1.5 bg-slate-50 rounded-lg border-2 border-slate-200 group hover:border-slate-300 transition-all">
                    <div className="flex items-center gap-1.5">
                      <div className="bg-white p-1 rounded-md shadow-sm text-slate-500 group-hover:text-slate-700 transition-colors">
                        <Calendar size={10} />
                      </div>
                      <label className="text-[8px] font-black text-slate-600 uppercase tracking-tight">
                        End Date
                      </label>
                    </div>
                    <span className="text-[9px] font-black text-slate-900 font-mono tracking-tight bg-white px-1.5 py-0.5 rounded-md shadow-inner ring-1 ring-slate-200">
                      {endDate}
                    </span>
                  </div>
                </div>
              </div>

              {/* Ultra-Compact Status Indicator */}
              <div className="px-2 py-1 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <div className="w-1 h-1 bg-slate-600 rounded-full animate-pulse" />
                  <span className="text-[7px] font-black text-slate-700 uppercase tracking-tight">Period Locked</span>
                </div>
                <div className="flex items-center gap-0.5">
                  <ShieldCheck size={9} className="text-slate-600" />
                  <span className="text-[7px] font-bold text-slate-600 uppercase">Audit Verified</span>
                </div>
              </div>
            </div>

            {/* Ultra-Compact Info Section */}
            <div className="bg-white border-2 border-slate-200 rounded-lg p-2 shadow-sm relative overflow-hidden">
              <div className="flex items-start gap-1.5">
                <div className="bg-slate-50 p-1 rounded-md h-fit">
                  <Calendar size={12} className="text-slate-600" />
                </div>
                <div className="space-y-0.5">
                  <h4 className="text-[7px] font-black text-slate-600 uppercase tracking-wider leading-none">
                    Financial Year Period:
                  </h4>
                  <p className="text-[9px] text-slate-600 font-bold leading-tight">
                    This shows the current financial year period for year-end closing operations.
                  </p>
                </div>
              </div>
            </div>

            {/* BUG FIX 4b: Close Year action — was missing; page was display-only */}
            <div className="flex gap-1.5 pt-1">
              <button
                onClick={handleClose}
                disabled={isClosing}
                className="flex-1 h-6 bg-white border-2 border-slate-200 text-slate-600 hover:bg-slate-50 font-black rounded-lg text-[8px] transition-all flex items-center justify-center"
              >
                Cancel
              </button>
              <button
                onClick={handleCloseYear}
                disabled={isLoading || isAlreadyClosed || isClosing || !yearCode}
                className="flex-[2] h-6 bg-slate-700 hover:bg-slate-600 disabled:bg-slate-300 disabled:text-slate-500 text-white font-black rounded-lg text-[8px] shadow-md transition-all flex items-center justify-center gap-1 transform active:scale-95 disabled:cursor-not-allowed"
              >
                {isClosing ? (
                  <div className="flex items-center gap-1">
                    <div className="animate-spin rounded-full h-2 w-2 border border-white border-t-transparent" />
                    <span className="uppercase tracking-wider text-[7px]">Closing...</span>
                  </div>
                ) : (
                  <>
                    <Lock size={9} />
                    <span className="uppercase tracking-wider">
                      {isAlreadyClosed ? 'Year Already Closed' : 'Close Financial Year'}
                    </span>
                  </>
                )}
              </button>
            </div>

          </div>
        </Spin>
      </div>

      {/* Ultra-Compact Entity Footer */}
      <div className="px-2 py-1 bg-white border-t border-slate-200 flex items-center justify-between opacity-60">
        <div className="flex items-center gap-1">
          <Building2 size={9} className="text-slate-500" />
          <span className="text-[7px] font-bold text-slate-600 uppercase tracking-tight">Trust Nagpur - Financial Systems</span>
        </div>
        <div className="flex items-center gap-1.5">
          <ShieldCheck size={9} className="text-slate-600" />
          <span className="text-[7px] font-bold text-slate-500 uppercase tracking-tight">Verified Protocol</span>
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
