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
  App.useApp();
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
    <div className={`h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 overflow-hidden ${className}`}>

      {/* Sleek Minimal Header */}
      <div className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-lg shadow-indigo-100 ring-2 ring-indigo-50">
            <ArrowRightLeft size={18} />
          </div>
          <div>
            <h1 className="text-sm font-black text-slate-800 tracking-tight leading-none uppercase">Balance Transfer</h1>
            <div className="flex items-center gap-1.5 mt-1 text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">
              <Building2 size={10} className="text-indigo-500" /> Fiscal System Ledger
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleReset}
            disabled={isLoading}
            className="px-3 py-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 uppercase"
          >
            <RotateCcw size={14} />
            Reset Form
          </button>
          <button
            onClick={handleTransfer}
            disabled={!isFormValid() || isLoading}
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-xl text-xs font-black shadow-md shadow-indigo-100 transition-all flex items-center gap-2 transform active:scale-95 disabled:cursor-not-allowed uppercase"
          >
            {isLoading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            ) : (
              <Send size={14} />
            )}
            Process Transfer
          </button>
          <button
            onClick={handleClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg transition-all"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-auto p-4 lg:p-6 bg-slate-50/50 flex flex-col items-center">
        <div className="max-w-4xl w-full space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-500">

          <div className="bg-white border border-slate-200 rounded-3xl shadow-xl overflow-hidden">
            <div className="bg-slate-50/50 border-b border-slate-100 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Database size={16} className="text-indigo-500" />
                <h2 className="text-xs font-black text-slate-700 uppercase tracking-widest">Transfer Details</h2>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                <span className="text-[10px] font-bold text-slate-400 uppercase">System Ready</span>
              </div>
            </div>

            <div className="p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">

                {/* Ledger Interaction Visualization */}
                <div className="flex flex-col items-center justify-center p-6 bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200 space-y-6 relative overflow-hidden group">
                  <div className="absolute inset-0 bg-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />

                  <div className="flex items-center gap-4 relative z-10 w-full justify-around">
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-12 h-12 bg-white rounded-2xl shadow-md flex items-center justify-center text-indigo-600 border border-indigo-50">
                        <Database size={24} />
                      </div>
                      <span className="text-[10px] font-black text-slate-400 uppercase">Source</span>
                    </div>

                    <div className="flex flex-col items-center gap-1">
                      <ArrowRight size={20} className="text-indigo-400 animate-pulse" />
                      <div className="px-3 py-1 bg-indigo-100 text-indigo-600 rounded-full text-[9px] font-black uppercase">Transit</div>
                    </div>

                    <div className="flex flex-col items-center gap-2">
                      <div className="w-12 h-12 bg-white rounded-2xl shadow-md flex items-center justify-center text-emerald-600 border border-emerald-50">
                        <Database size={24} />
                      </div>
                      <span className="text-[10px] font-black text-slate-400 uppercase">Destination</span>
                    </div>
                  </div>

                  <div className="w-full h-px bg-slate-200" />

                  <div className="w-full space-y-3">
                    <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase px-2">
                      <span>Verification Status</span>
                      <span className="text-emerald-600">Active</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                      <div className="h-full bg-indigo-500 w-2/3 rounded-full shadow-[0_0_10px_rgba(79,70,229,0.5)]" />
                    </div>
                  </div>
                </div>

                {/* Inputs */}
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* From Account */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 ml-1">
                        From Account
                      </label>
                      <div className="relative group">
                        <Database size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                        <input
                          type="text"
                          value={transferData.fromAccount}
                          onChange={(e) => updateField('fromAccount', e.target.value)}
                          className={`w-full h-10 bg-slate-50 border border-slate-100 rounded-xl pl-10 pr-10 text-xs font-bold text-slate-700 outline-none transition-all focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/5 ${errors.fromAccount ? 'border-rose-300' : ''
                            }`}
                          placeholder="Source account"
                        />
                        <button
                          type="button"
                          onClick={() => setLookupTarget('from')}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300 hover:text-indigo-500 transition-colors"
                        >
                          <Search size={14} />
                        </button>
                      </div>
                      {errors.fromAccount && <p className="text-[10px] font-bold text-rose-500 uppercase ml-1">{errors.fromAccount}</p>}
                    </div>

                    {/* To Account */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 ml-1">
                        To Account
                      </label>
                      <div className="relative group">
                        <Database size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                        <input
                          type="text"
                          value={transferData.toAccount}
                          onChange={(e) => updateField('toAccount', e.target.value)}
                          className={`w-full h-10 bg-slate-50 border border-slate-100 rounded-xl pl-10 pr-10 text-xs font-bold text-slate-700 outline-none transition-all focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/5 ${errors.toAccount ? 'border-rose-300' : ''
                            }`}
                          placeholder="Destination account"
                        />
                        <button
                          type="button"
                          onClick={() => setLookupTarget('to')}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300 hover:text-indigo-500 transition-colors"
                        >
                          <Search size={14} />
                        </button>
                      </div>
                      {errors.toAccount && <p className="text-[10px] font-bold text-rose-500 uppercase ml-1">{errors.toAccount}</p>}
                    </div>

                    {/* Amount */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 ml-1">
                        Amount
                      </label>
                      <div className="relative group">
                        <DollarSign size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-emerald-500 transition-colors" />
                        <input
                          type="number"
                          step="0.01"
                          value={transferData.amount}
                          onChange={(e) => updateField('amount', e.target.value)}
                          className={`w-full h-10 bg-slate-50 border border-slate-100 rounded-xl pl-10 pr-4 text-xs font-bold text-slate-700 outline-none transition-all focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/5 ${errors.amount ? 'border-rose-300' : ''
                            }`}
                          placeholder="0.00"
                        />
                      </div>
                      {errors.amount && <p className="text-[10px] font-bold text-rose-500 uppercase ml-1">{errors.amount}</p>}
                    </div>

                    {/* Transfer Date */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 ml-1">
                        Transfer Date
                      </label>
                      <DatePicker
                        value={transferData.transferDate ? dayjs(transferData.transferDate) : null}
                        onChange={(date) => updateField('transferDate', date ? date.format('YYYY-MM-DD') : '')}
                        className={`w-full h-10 bg-slate-50 border border-slate-100 rounded-xl px-4 text-xs font-bold text-slate-700 outline-none transition-all hover:border-indigo-500 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/5`}
                        placeholder="Select date"
                        format="DD-MMM-YYYY"
                        suffixIcon={<Calendar size={14} className="text-slate-300" />}
                      />
                    </div>

                    {/* Description */}
                    <div className="sm:col-span-2 space-y-1.5">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 ml-1">
                        Description
                      </label>
                      <textarea
                        value={transferData.description}
                        onChange={(e) => updateField('description', e.target.value)}
                        rows={2}
                        className={`w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-bold text-slate-700 outline-none transition-all resize-none focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/5 ${errors.description ? 'border-rose-300' : ''
                          }`}
                        placeholder="Purpose of transfer..."
                      />
                      {errors.description && <p className="text-[10px] font-bold text-rose-500 uppercase ml-1">{errors.description}</p>}
                    </div>
                  </div>
                </div>
              </div>

              {errors.general && (
                <div className="mt-6 bg-rose-50 border border-rose-100 rounded-2xl p-4 flex items-center gap-3">
                  <ShieldAlert size={18} className="text-rose-500" />
                  <p className="text-xs text-rose-700 font-bold uppercase tracking-tight">{errors.general}</p>
                </div>
              )}
            </div>
          </div>

          {/* Note Section */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center gap-4 shadow-sm border-l-4 border-l-indigo-600">
            <div className="bg-indigo-50 p-2 rounded-xl text-indigo-600">
              <Info size={18} />
            </div>
            <p className="text-[11px] text-slate-500 font-semibold leading-relaxed">
              <strong className="text-indigo-900 uppercase tracking-widest font-black mr-2">Note:</strong>
              Balance transfers are processed immediately. Please ensure all account details are correct before proceeding. Identity verification and ledger locks are automatically applied during transit.
            </p>
          </div>

        </div>
      </div>

      {/* Unified Footer */}
      <div className="px-6 py-4 bg-white border-t border-slate-100 flex items-center justify-between opacity-60">
        <div className="flex items-center gap-2">
          <Building2 size={14} className="text-slate-400" />
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">Trust Nagpur - Financial Systems</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-emerald-600">
            <ShieldCheck size={14} />
            <span className="text-[10px] font-bold uppercase tracking-tighter">Verified Protocol</span>
          </div>
          <div className="w-px h-4 bg-slate-200"></div>
          <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">v2.4.0</span>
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
        className="premium-modal"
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

      <style dangerouslySetInnerHTML={{
        __html: `
        .premium-modal .ant-modal-content {
          border-radius: 24px;
          overflow: hidden;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
        }
      `}} />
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
