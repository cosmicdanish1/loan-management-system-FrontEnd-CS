// page/TransferEntriesForClosing.tsx

import React from 'react';
import {
  X,
  Calendar,
  Lock,
  ShieldCheck,
  ChevronRight,
  Database,
  Building2
} from 'lucide-react';
import { ConfigProvider, App } from 'antd';
import { apiService } from '../../../../../services/api';

const TransferEntriesContent = () => {
  const { message } = App.useApp();
  const [code, setCode] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);

  const handleSubmit = async () => {
    if (!code.trim()) {
      message.warning('Execution Blocked: A valid Financial Year Code is required to initiate ledger transit.');
      return;
    }

    const yearCodeNum = parseInt(code, 10);
    if (isNaN(yearCodeNum)) {
      message.error('Invalid Protocol: Financial Year Code must be a numeric value.');
      return;
    }

    setIsLoading(true);
    try {
      const response = await apiService.initiateYearTransfer(yearCodeNum);
      if (response.success) {
        message.success(`Ledger Transit Successful: Transfer entries for Financial Year "${code}" have been posted.`);
        setCode('');
      } else {
        message.error(`Transit Error: ${response.error || 'System failed to finalize fiscal balances'}`);
      }
    } catch (error) {
      message.error('Critical System Error: Connection to ledger server lost during transit.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    if (window.electron?.ipcRenderer) {
      window.electron.ipcRenderer.send('close-window');
    }
  };

  const handleInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmit();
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
            <Calendar size={18} />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white tracking-tight leading-none uppercase">
              Financial Year
            </h2>
            <div className="flex items-center gap-2 mt-1">
              <p className="text-[10px] font-medium text-slate-400 uppercase tracking-widest leading-none">
                System Ledger Transit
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

      {/* Ultra-Clean Input Section */}
      <div className="flex-1 flex flex-col p-6 bg-slate-50/50">
        <div className="max-w-md w-full mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2 px-1 drop-shadow-2xl">
                <Lock size={12} className="text-indigo-500" />
                Enter Code to Open
              </label>

              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Database size={16} className="text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                </div>
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  onKeyDown={handleInputKeyDown}
                  className="w-full h-12 bg-white border border-slate-200 rounded-xl pl-12 pr-4 text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm uppercase placeholder:normal-case placeholder:font-normal"
                  placeholder="Enter financial year code"
                  autoFocus
                  disabled={isLoading}
                />
              </div>
            </div>

            {/* Status Indicator */}
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">System Ready for transit</span>
              </div>
              {code && (
                <span className="text-[10px] font-black text-indigo-500 uppercase">Input Detected</span>
              )}
            </div>
          </div>

          {/* Action Group */}
          <div className="flex gap-3 pt-2">
            <button
              onClick={handleClose}
              disabled={isLoading}
              className="flex-1 h-11 bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 font-bold rounded-xl text-xs transition-all flex items-center justify-center "
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={!code.trim() || isLoading}
              className="flex-[2] h-11 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold rounded-xl text-xs shadow-lg shadow-indigo-100 transition-all flex items-center justify-center gap-2 transform active:scale-95 disabled:cursor-not-allowed group"
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span className="uppercase tracking-widest text-[10px]">Processing</span>
                </div>
              ) : (
                <>
                  <span className="uppercase tracking-widest">OK</span>
                  <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </div>
        </div>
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

const TransferEntriesForClosing = () => (
  <ConfigProvider
    theme={{
      token: {
        colorPrimary: '#6366f1',
        borderRadius: 6,
      },
    }}
  >
    <App>
      <TransferEntriesContent />
    </App>
  </ConfigProvider>
);

export default TransferEntriesForClosing;
