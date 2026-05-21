// page/BalanceTransfer.tsx

import React, { useState } from 'react';
import {
  ArrowRightLeft,
  X,
  Building2,
  DollarSign,
  Calendar,
  CheckCircle,
  ShieldCheck,
  Send,
  RotateCcw,
  Database,
  Info,
  ChevronRight,
  ShieldAlert,
  ArrowRight
} from 'lucide-react';
import { ConfigProvider, DatePicker, App, Modal } from 'antd';
import dayjs from 'dayjs';
import { apiService } from '../../../../../services/api';
import MemberLookup from '../../../../../components/shared/MemberLookup/MemberLookup';
import { Search } from 'lucide-react';

interface BalanceTransferProps {
  className?: string;
}

interface TransferData {
  fromAccount: string;
  toAccount: string;
  amount: string;
  transferDate: string;
  description: string;
}

interface FormErrors {
  fromAccount?: string;
  toAccount?: string;
  amount?: string;
  transferDate?: string;
  description?: string;
  general?: string;
}

const BalanceTransferContent: React.FC<BalanceTransferProps> = ({
  className = ''
}) => {
  const { message } = App.useApp();
  const [transferData, setTransferData] = useState<TransferData>({
    fromAccount: '',
    toAccount: '',
    amount: '',
    transferDate: dayjs().format('YYYY-MM-DD'),
    description: ''
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [lookupTarget, setLookupTarget] = useState<'from' | 'to' | null>(null);

  const updateField = (field: keyof TransferData, value: string) => {
    setTransferData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};
    if (!transferData.fromAccount.trim()) newErrors.fromAccount = 'From account is required';
    if (!transferData.toAccount.trim()) newErrors.toAccount = 'To account is required';
    if (transferData.fromAccount && transferData.toAccount && transferData.fromAccount === transferData.toAccount) {
      newErrors.toAccount = 'To account must be different';
    }
    if (!transferData.amount.trim()) {
      newErrors.amount = 'Amount is required';
    } else if (isNaN(Number(transferData.amount)) || Number(transferData.amount) <= 0) {
      newErrors.amount = 'Invalid amount';
    }
    if (!transferData.transferDate) newErrors.transferDate = 'Date required';
    if (!transferData.description.trim()) newErrors.description = 'Description is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleTransfer = async () => {
    if (!validateForm()) return;
    setIsLoading(true);
    try {
      const response = await apiService.manualBalanceTransfer({
        ...transferData,
        amount: parseFloat(transferData.amount)
      });

      if (response.success) {
        setShowConfirmation(true);
        setTimeout(() => {
          setShowConfirmation(false);
          handleReset();
        }, 3000);
      } else {
        setErrors({ general: response.error || 'Failed to process. Please try again.' });
      }
    } catch (error) {
      setErrors({ general: 'Critical System Error: Balance server unreachable.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setTransferData({
      fromAccount: '',
      toAccount: '',
      amount: '',
      transferDate: dayjs().format('YYYY-MM-DD'),
      description: ''
    });
    setErrors({});
  };

  const isFormValid = (): boolean => {
    return !!(transferData.fromAccount.trim() &&
      transferData.toAccount.trim() &&
      transferData.amount.trim() &&
      transferData.transferDate &&
      transferData.description.trim() &&
      transferData.fromAccount !== transferData.toAccount &&
      !isNaN(Number(transferData.amount)) &&
      Number(transferData.amount) > 0);
  };

  const handleClose = () => {
    if (window.electron?.ipcRenderer) {
      window.electron.ipcRenderer.send('close-window');
    }
  };

  if (showConfirmation) {
    return (
      <div className={`h-screen flex items-center justify-center bg-slate-50 p-4 ${className}`}>
        <div className="max-w-md w-full animate-in zoom-in duration-300">
          <div className="bg-white rounded-2xl shadow-2xl border border-emerald-100 overflow-hidden text-center">
            <div className="bg-emerald-500 p-8">
              <CheckCircle className="w-16 h-16 text-white mx-auto animate-bounce" />
            </div>
            <div className="p-8 space-y-4">
              <h1 className="text-xl font-black text-slate-800 uppercase tracking-tight">Transfer Successful!</h1>
              <p className="text-sm text-slate-500 font-medium">
                Amount <span className="text-emerald-600 font-bold">₹{transferData.amount}</span> has been transferred.
              </p>
              <div className="bg-slate-50 p-4 rounded-xl flex items-center justify-center gap-3 text-xs font-bold text-slate-600 border border-slate-100">
                <span>{transferData.fromAccount}</span>
                <ChevronRight size={14} className="text-slate-300" />
                <span>{transferData.toAccount}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`h-screen flex flex-col bg-gradient-to-br from-slate-50 via-white to-slate-50 font-sans selection:bg-indigo-100 overflow-hidden ${className}`}>

      {/* Ultra-Compact Minimal Header */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-900 to-slate-900 border-b border-slate-700 px-2 py-1 flex items-center justify-between z-10 shadow-lg">
        <div className="flex items-center gap-1.5">
          <div className="bg-white/10 p-1 rounded-lg text-white backdrop-blur-sm">
            <ArrowRightLeft size={12} />
          </div>
          <div>
            <h1 className="text-[10px] font-black text-white tracking-tight leading-none uppercase">Balance Transfer</h1>
            <div className="flex items-center gap-1 mt-0.5 text-[7px] font-bold text-slate-300 uppercase tracking-wider leading-none">
              <Building2 size={7} className="text-indigo-300" /> Fiscal System Ledger
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={handleReset}
            disabled={isLoading}
            className="px-2 py-0.5 h-5 text-slate-300 hover:text-white hover:bg-white/10 rounded text-[7px] font-bold transition-all flex items-center gap-1 uppercase"
          >
            <RotateCcw size={10} />
            Reset
          </button>
          <button
            onClick={handleTransfer}
            disabled={!isFormValid() || isLoading}
            className="px-2 py-0.5 h-5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-600 disabled:text-slate-400 text-white rounded text-[7px] font-black shadow-md transition-all flex items-center gap-1 transform active:scale-95 disabled:cursor-not-allowed uppercase"
          >
            {isLoading ? (
              <div className="animate-spin rounded-full h-2 w-2 border border-white border-t-transparent"></div>
            ) : (
              <Send size={10} />
            )}
            Process
          </button>
          <button
            onClick={handleClose}
            className="text-slate-300 hover:text-white p-1 rounded-md transition-all"
          >
            <X size={12} />
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-auto p-2 bg-slate-50/50 flex flex-col items-center">
        <div className="max-w-4xl w-full space-y-2 animate-in fade-in slide-in-from-bottom-2 duration-500">

          <div className="bg-white border-2 border-slate-200 rounded-xl shadow-xl overflow-hidden">
            <div className="bg-gradient-to-r from-slate-50 to-slate-100 border-b border-slate-200 px-2 py-1 flex items-center justify-between">
              <div className="flex items-center gap-1">
                <Database size={10} className="text-slate-600" />
                <h2 className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Transfer Details</h2>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-pulse" />
                <span className="text-[7px] font-bold text-slate-400 uppercase">System Ready</span>
              </div>
            </div>

            <div className="p-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 items-start">

                {/* Ledger Interaction Visualization */}
                <div className="flex flex-col items-center justify-center p-2 bg-slate-50 rounded-lg border-2 border-dashed border-slate-200 space-y-2 relative overflow-hidden group">
                  <div className="absolute inset-0 bg-slate-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />

                  <div className="flex items-center gap-2 relative z-10 w-full justify-around">
                    <div className="flex flex-col items-center gap-1">
                      <div className="w-8 h-8 bg-white rounded-lg shadow-md flex items-center justify-center text-slate-600 border-2 border-slate-200">
                        <Database size={12} />
                      </div>
                      <span className="text-[7px] font-black text-slate-400 uppercase">Source</span>
                    </div>

                    <div className="flex flex-col items-center gap-0.5">
                      <ArrowRight size={12} className="text-slate-400 animate-pulse" />
                      <div className="px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded-full text-[7px] font-black uppercase">Transit</div>
                    </div>

                    <div className="flex flex-col items-center gap-1">
                      <div className="w-8 h-8 bg-white rounded-lg shadow-md flex items-center justify-center text-slate-600 border-2 border-slate-200">
                        <Database size={12} />
                      </div>
                      <span className="text-[7px] font-black text-slate-400 uppercase">Destination</span>
                    </div>
                  </div>

                  <div className="w-full h-px bg-slate-200" />

                  <div className="w-full space-y-1">
                    <div className="flex justify-between items-center text-[7px] font-bold text-slate-400 uppercase px-1">
                      <span>Verification Status</span>
                      <span className="text-slate-600">Active</span>
                    </div>
                    <div className="w-full h-1 bg-slate-200 rounded-full overflow-hidden">
                      <div className="h-full bg-slate-500 w-2/3 rounded-full" />
                    </div>
                  </div>
                </div>

                {/* Inputs */}
                <div className="space-y-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {/* From Account */}
                    <div className="space-y-0.5">
                      <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1 ml-0.5">
                        From Account
                      </label>
                      <div className="relative group">
                        <Database size={10} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-slate-600 transition-colors" />
                        <input
                          type="text"
                          value={transferData.fromAccount}
                          onChange={(e) => updateField('fromAccount', e.target.value)}
                          className={`w-full h-6 bg-slate-50 border-2 border-slate-200 rounded-lg pl-7 pr-7 text-[9px] font-bold text-slate-700 outline-none transition-all focus:bg-white focus:border-slate-400 focus:ring-2 focus:ring-slate-400 ${errors.fromAccount ? 'border-rose-300' : ''}`}
                          placeholder="Source account"
                        />
                        <button
                          type="button"
                          onClick={() => setLookupTarget('from')}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-600 transition-colors"
                        >
                          <Search size={10} />
                        </button>
                      </div>
                      {errors.fromAccount && <p className="text-[7px] font-bold text-rose-500 uppercase ml-0.5">{errors.fromAccount}</p>}
                    </div>

                    {/* To Account */}
                    <div className="space-y-0.5">
                      <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1 ml-0.5">
                        To Account
                      </label>
                      <div className="relative group">
                        <Database size={10} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-slate-600 transition-colors" />
                        <input
                          type="text"
                          value={transferData.toAccount}
                          onChange={(e) => updateField('toAccount', e.target.value)}
                          className={`w-full h-6 bg-slate-50 border-2 border-slate-200 rounded-lg pl-7 pr-7 text-[9px] font-bold text-slate-700 outline-none transition-all focus:bg-white focus:border-slate-400 focus:ring-2 focus:ring-slate-400 ${errors.toAccount ? 'border-rose-300' : ''}`}
                          placeholder="Destination account"
                        />
                        <button
                          type="button"
                          onClick={() => setLookupTarget('to')}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-600 transition-colors"
                        >
                          <Search size={10} />
                        </button>
                      </div>
                      {errors.toAccount && <p className="text-[7px] font-bold text-rose-500 uppercase ml-0.5">{errors.toAccount}</p>}
                    </div>

                    {/* Amount */}
                    <div className="space-y-0.5">
                      <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1 ml-0.5">
                        Amount
                      </label>
                      <div className="relative group">
                        <DollarSign size={10} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-slate-600 transition-colors" />
                        <input
                          type="number"
                          step="0.01"
                          value={transferData.amount}
                          onChange={(e) => updateField('amount', e.target.value)}
                          className={`w-full h-6 bg-slate-50 border-2 border-slate-200 rounded-lg pl-7 pr-2 text-[9px] font-bold text-slate-700 outline-none transition-all focus:bg-white focus:border-slate-400 focus:ring-2 focus:ring-slate-400 ${errors.amount ? 'border-rose-300' : ''}`}
                          placeholder="0.00"
                        />
                      </div>
                      {errors.amount && <p className="text-[7px] font-bold text-rose-500 uppercase ml-0.5">{errors.amount}</p>}
                    </div>

                    {/* Transfer Date */}
                    <div className="space-y-0.5">
                      <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1 ml-0.5">
                        Transfer Date
                      </label>
                      <DatePicker
                        value={transferData.transferDate ? dayjs(transferData.transferDate) : null}
                        onChange={(date) => updateField('transferDate', date ? date.format('YYYY-MM-DD') : '')}
                        className="w-full h-6 bg-slate-50 border-2 border-slate-200 rounded-lg px-2 text-[9px] font-bold text-slate-700 outline-none transition-all hover:border-slate-400 focus:bg-white focus:border-slate-400 focus:ring-2 focus:ring-slate-400"
                        placeholder="Select date"
                        format="DD-MMM-YYYY"
                        suffixIcon={<Calendar size={10} className="text-slate-300" />}
                      />
                    </div>

                    {/* Description */}
                    <div className="sm:col-span-2 space-y-0.5">
                      <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1 ml-0.5">
                        Description
                      </label>
                      <textarea
                        value={transferData.description}
                        onChange={(e) => updateField('description', e.target.value)}
                        rows={2}
                        className={`w-full p-2 bg-slate-50 border-2 border-slate-200 rounded-lg text-[9px] font-bold text-slate-700 outline-none transition-all resize-none focus:bg-white focus:border-slate-400 focus:ring-2 focus:ring-slate-400 ${errors.description ? 'border-rose-300' : ''}`}
                        placeholder="Purpose of transfer..."
                      />
                      {errors.description && <p className="text-[7px] font-bold text-rose-500 uppercase ml-0.5">{errors.description}</p>}
                    </div>
                  </div>
                </div>
              </div>

              {errors.general && (
                <div className="mt-2 bg-rose-50 border-2 border-rose-200 rounded-lg p-2 flex items-center gap-2">
                  <ShieldAlert size={10} className="text-rose-500" />
                  <p className="text-[7px] text-rose-700 font-bold uppercase tracking-tight">{errors.general}</p>
                </div>
              )}
            </div>
          </div>

          {/* Note Section */}
          <div className="bg-white border-2 border-slate-200 rounded-lg p-2 flex items-center gap-2 shadow-sm border-l-4 border-l-slate-600">
            <div className="bg-slate-50 p-1 rounded-lg text-slate-600">
              <Info size={10} />
            </div>
            <p className="text-[8px] text-slate-500 font-semibold leading-relaxed">
              <strong className="text-slate-900 uppercase tracking-widest font-black mr-1">Note:</strong>
              Balance transfers are processed immediately. Please ensure all account details are correct before proceeding.
            </p>
          </div>

        </div>
      </div>

      {/* Footer */}
      <div className="px-2 py-1 bg-white border-t border-slate-100 flex items-center justify-between opacity-60">
        <div className="flex items-center gap-1">
          <Building2 size={9} className="text-slate-400" />
          <span className="text-[7px] font-bold text-slate-500 uppercase tracking-tight">Trust Nagpur - Financial Systems</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 text-slate-600">
            <ShieldCheck size={9} />
            <span className="text-[7px] font-bold uppercase tracking-tighter">Verified Protocol</span>
          </div>
        </div>
      </div>

      <Modal
        open={!!lookupTarget}
        onCancel={() => setLookupTarget(null)}
        footer={null}
        width={800}
        styles={{ body: { padding: 0 } }}
        closable={false}
        centered
      >
        <MemberLookup
          isModal
          onSelect={(member) => {
            if (lookupTarget === 'from') {
              updateField('fromAccount', member.memberNo);
            } else if (lookupTarget === 'to') {
              updateField('toAccount', member.memberNo);
            }
            setLookupTarget(null);
          }}
          onClose={() => setLookupTarget(null)}
        />
      </Modal>
    </div>
  );
};

const BalanceTransfer: React.FC<BalanceTransferProps> = (props) => (
  <ConfigProvider
    theme={{
      token: {
        colorPrimary: '#4f46e5',
        borderRadius: 8,
      },
    }}
  >
    <App>
      <BalanceTransferContent {...props} />
    </App>
  </ConfigProvider>
);

export default BalanceTransfer;
