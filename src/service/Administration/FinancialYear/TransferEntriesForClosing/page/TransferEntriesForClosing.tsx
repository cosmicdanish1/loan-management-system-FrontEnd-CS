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
    <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 via-white to-slate-50 font-sans selection:bg-indigo-100 overflow-hidden">

      {/* Ultra-Compact Minimal Header */}
      <div
        className="bg-gradient-to-r from-slate-900 via-indigo-900 to-slate-900 px-2 py-1 flex items-center justify-between z-10 shadow-lg"
        style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
      >
        <div className="flex items-center gap-1.5">
          <div className="bg-white/10 p-1 rounded-lg text-white backdrop-blur-sm">
            <Calendar size={12} />
          </div>
          <div>
            <h2 className="text-[10px] font-black text-white tracking-tight leading-none uppercase">
              Financial Year
            </h2>
            <div className="flex items-center gap-1 mt-0.5">
              <p className="text-[7px] font-bold text-slate-300 uppercase tracking-wider leading-none">
                System Ledger Transit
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

      {/* Ultra-Compact Input Section */}
      <div className="flex-1 flex flex-col p-2">
        <div className="max-w-md w-full mx-auto space-y-2 animate-in fade-in slide-in-from-bottom-2 duration-300">

          <div className="space-y-2">
            <div className="space-y-0.5">
              <label className="text-[8px] font-black text-slate-600 uppercase tracking-wider flex items-center gap-1 px-0.5">
                <Lock size={9} className="text-slate-600" />
                Enter Code to Open
              </label>

              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
                  <Database size={12} className="text-slate-400 group-focus-within:text-slate-600 transition-colors" />
                </div>
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  onKeyDown={handleInputKeyDown}
                  className="w-full h-6 bg-slate-50 border-2 border-slate-200 rounded-lg pl-8 pr-2 text-[10px] font-black text-slate-900 outline-none focus:ring-2 focus:ring-slate-400 focus:border-slate-400 focus:bg-white transition-all uppercase placeholder:normal-case placeholder:font-normal"
                  placeholder="Enter financial year code"
                  autoFocus
                  disabled={isLoading}
                />
              </div>
            </div>

            {/* Ultra-Compact Status Indicator */}
            <div className="flex items-center justify-between px-0.5">
              <div className="flex items-center gap-1">
                <div className="w-1 h-1 bg-slate-500 rounded-full animate-pulse" />
                <span className="text-[7px] font-bold text-slate-500 uppercase tracking-tight">System Ready for transit</span>
              </div>
              {code && (
                <span className="text-[7px] font-black text-slate-700 uppercase">Input Detected</span>
              )}
            </div>
          </div>

          {/* Ultra-Compact Action Group */}
          <div className="flex gap-1.5 pt-1">
            <button
              onClick={handleClose}
              disabled={isLoading}
              className="flex-1 h-6 bg-white border-2 border-slate-200 text-slate-600 hover:bg-slate-50 font-black rounded-lg text-[8px] transition-all flex items-center justify-center"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={!code.trim() || isLoading}
              className="flex-[2] h-6 bg-slate-700 hover:bg-slate-600 disabled:bg-slate-300 disabled:text-slate-500 text-white font-black rounded-lg text-[8px] shadow-md transition-all flex items-center justify-center gap-1 transform active:scale-95 disabled:cursor-not-allowed group"
            >
              {isLoading ? (
                <div className="flex items-center gap-1">
                  <div className="animate-spin rounded-full h-2 w-2 border border-white border-t-transparent"></div>
                  <span className="uppercase tracking-wider text-[7px]">Processing</span>
                </div>
              ) : (
                <>
                  <span className="uppercase tracking-wider">OK</span>
                  <ChevronRight size={10} className="group-hover:translate-x-0.5 transition-transform" />
                </>
              )}
            </button>
          </div>
        </div>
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
