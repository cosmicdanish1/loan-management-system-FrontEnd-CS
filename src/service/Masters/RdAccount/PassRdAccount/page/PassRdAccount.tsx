// page/PassRdAccount.tsx

import React, { useState } from 'react';
import {
  ConfigProvider,
  Input,
  Select,
  DatePicker,
  Modal,
  message
} from 'antd';
import {
  User,
  Calendar,
  DollarSign,
  RotateCcw,
  X,
  ShieldCheck,
  Building2,
  Hash,
  Database,
  Info,
  CheckCircle2,
  Lock,
  Search
} from 'lucide-react';
import { motion } from 'framer-motion';
import dayjs from 'dayjs';
import { usePassRdAccount } from '../hooks/usePassRdAccount';
import MemberLookup from '../../../../../components/shared/MemberLookup/MemberLookup';
import { API_BASE_URL } from '../../../../../services/apiVersionConfig';

const { Option } = Select;
const { TextArea } = Input;

const PassRdAccount: React.FC = () => {
  const { formData, updateField, fetchAccount, save, handleClear } = usePassRdAccount();
  const [showMemberLookup, setShowMemberLookup] = useState(false);
  const [memberAccounts, setMemberAccounts] = useState<any[]>([]);
  const [loadingAccounts, setLoadingAccounts] = useState(false);

  const handleExit = () => {
    if (window.electron?.ipcRenderer) {
      window.electron.ipcRenderer.send('close-window');
    }
  };

  // When member is selected from lookup, load their RD accounts
  const handleMemberSelect = async (member: any) => {
    const memberNo = member.memberNo || member.mbno || member.memberNumber || '';
    updateField('memberNo', String(memberNo));
    updateField('accountNo', '');
    setShowMemberLookup(false);

    // Load RD accounts for this member
    setLoadingAccounts(true);
    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch(`${API_BASE_URL}/admin/rd-accounts?memberNo=${memberNo}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (response.ok) {
        const result = await response.json();
        const data = result.data || [];
        const accounts = Array.isArray(data) ? data : (data.data || []);
        setMemberAccounts(accounts);
        if (accounts.length === 0) {
          message.info('No RD accounts found for this member');
        }
      }
    } catch {
      setMemberAccounts([]);
    } finally {
      setLoadingAccounts(false);
    }
  };

  // When account is selected from dropdown, fetch its details
  const handleAccountSelect = (accountNo: string) => {
    updateField('accountNo', accountNo);
    fetchAccount(accountNo);
  };

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#6366f1',
          borderRadius: 8,
        },
      }}
    >
      <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 overflow-hidden text-slate-900">

        {/* Compact Admin Header */}
        <div className="bg-slate-900 px-4 py-2 flex items-center justify-between z-10 shrink-0 shadow-lg">
          <div className="flex items-center gap-2.5">
            <div className="bg-indigo-600 p-1.5 rounded-lg text-white shadow-lg shadow-indigo-600/20">
              <Lock size={16} />
            </div>
            <div>
              <h1 className="text-[11px] font-black text-white tracking-tight leading-none uppercase">RD Account Verification</h1>
              <div className="flex items-center gap-1.5 mt-0.5 text-[7px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                <ShieldCheck size={8} className="text-indigo-400" /> Security Passing Terminal
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={handleClear} className="h-7 px-3 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
              <RotateCcw size={12} /> Purge
            </button>
            <button onClick={save} className="h-7 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest shadow-lg shadow-indigo-600/20">
              <ShieldCheck size={12} /> Save
            </button>
            <div className="h-4 w-px bg-slate-700 mx-1" />
            <button onClick={handleExit} className="h-7 px-3 bg-rose-600/10 hover:bg-rose-600 text-rose-500 hover:text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
              <X size={12} /> Exit
            </button>
          </div>
        </div>

        {/* Workspace - Unified & High-Density */}
        <div className="flex-1 overflow-auto p-3 bg-slate-50/50">
          <div className="max-w-4xl mx-auto space-y-3 pb-4">

            {/* Master Identity Identification Strip */}
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col md:flex-row"
            >
              <div className="md:w-1/5 bg-slate-900 p-4 text-white flex flex-col justify-center items-center md:items-start text-center md:text-left relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                  <User size={100} strokeWidth={1} />
                </div>
                <div className="bg-indigo-500/10 w-fit p-2 rounded-lg mb-2 border border-indigo-500/20 text-indigo-400 relative z-10">
                  <User size={20} />
                </div>
                <div className="flex items-center gap-1.5 text-emerald-400 text-[7px] font-black uppercase tracking-widest relative z-10">
                  <CheckCircle2 size={10} /> Session Link
                </div>
              </div>
              <div className="md:w-4/5 p-4 grid grid-cols-1 md:grid-cols-2 gap-4 items-end bg-white">
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Member Reference</label>
                  <div className="flex gap-1.5">
                    <div className="relative flex-1 group">
                      <Hash size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                      <Input
                        value={formData.memberNo}
                        onChange={(e) => updateField('memberNo', e.target.value)}
                        onPressEnter={() => {
                          updateField('accountNo', '');
                          setMemberAccounts([]);
                        }}
                        placeholder="Enter member no..."
                        className="h-8 pl-9 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-mono font-bold text-indigo-600 focus:bg-white"
                      />
                    </div>
                    <button
                      onClick={() => setShowMemberLookup(true)}
                      className="h-8 w-8 bg-slate-100 hover:bg-indigo-600 hover:text-white rounded-lg flex items-center justify-center text-slate-400 transition-all active:scale-90 flex-shrink-0"
                    >
                      <Search size={14} />
                    </button>
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">
                    Account No {loadingAccounts && <span className="text-indigo-400 ml-1">Loading...</span>}
                  </label>
                  <Select
                    value={formData.accountNo || undefined}
                    onChange={handleAccountSelect}
                    className="w-full h-8 compact-pass-select"
                    placeholder={formData.memberNo ? (loadingAccounts ? 'Loading accounts...' : 'Select RD account...') : 'Select member first...'}
                    disabled={!formData.memberNo || loadingAccounts}
                    showSearch
                    filterOption={(input, option) =>
                      String(option?.value || '').toLowerCase().includes(input.toLowerCase())
                    }
                    notFoundContent={
                      formData.memberNo
                        ? <span className="text-[10px] text-slate-400">No RD accounts found</span>
                        : <span className="text-[10px] text-slate-400">Select a member first</span>
                    }
                  >
                    {memberAccounts.map((acc: any) => (
                      <Option key={acc.account_number || acc.accountNumber} value={String(acc.account_number || acc.accountNumber)}>
                        {acc.account_number || acc.accountNumber} — ₹{Number(acc.fdamount || acc.amount || 0).toLocaleString()}
                      </Option>
                    ))}
                  </Select>
                </div>
              </div>
            </motion.div>

            {/* Financial Parameters Matrix */}
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
            >
              <div className="bg-slate-50 px-5 py-1.5 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Database size={13} className="text-indigo-600" />
                  <h3 className="text-[9px] font-black text-slate-700 uppercase tracking-widest leading-none">Parameter Matrix</h3>
                </div>
                <span className="text-[8px] font-black text-slate-300 uppercase italic">Validation Active</span>
              </div>

              <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Initial Date</label>
                    <DatePicker
                      value={formData.depositDate ? dayjs(formData.depositDate) : null}
                      onChange={(date) => updateField('depositDate', date ? date.format('YYYY-MM-DD') : '')}
                      className="w-full h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold"
                      format="DD-MMM-YYYY"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Deposit Period</label>
                    <Input value={formData.depositPeriod} onChange={(e) => updateField('depositPeriod', e.target.value)} className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold text-center" />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Unit Hierarchy</label>
                    <Select value={formData.depositUnit} onChange={(value) => updateField('depositUnit', value)} className="w-full h-8 compact-pass-select">
                      <Option value="Months">Months</Option>
                      <Option value="Years">Years</Option>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Interest Rate (%)</label>
                    <Input value={formData.rate} onChange={(e) => updateField('rate', e.target.value)} className="h-8 border-slate-100 rounded-lg text-[11px] font-black text-indigo-600 text-center bg-indigo-50/10" />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Ledger Amount</label>
                    <div className="relative group">
                      <DollarSign size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 focus-within:text-indigo-500" />
                      <Input value={formData.amount} onChange={(e) => updateField('amount', e.target.value)} className="h-8 pl-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold text-right pr-3" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Maturity Expectancy</label>
                    <Input value={formData.maturityAmount} onChange={(e) => updateField('maturityAmount', e.target.value)} className="h-8 border-emerald-100 bg-emerald-50/20 rounded-lg text-[11px] font-black text-emerald-600 text-right pr-3" />
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Instruction Logic & Context */}
            <div className="flex flex-col lg:flex-row gap-3">
              <div className="flex-1 bg-white border border-slate-200 rounded-xl p-4 space-y-2 shadow-sm">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <Info size={12} className="text-indigo-400" /> Special Directives
                </label>
                <TextArea
                  value={formData.specialInstructions}
                  onChange={(e) => updateField('specialInstructions', e.target.value)}
                  rows={2}
                  className="bg-slate-50 border-slate-100 rounded-lg text-[10px] font-bold p-2 resize-none"
                  placeholder="Security notes or passing instructions..."
                />
              </div>
              <div className="w-full lg:w-[220px] bg-slate-900 rounded-xl p-4 flex flex-col justify-center border border-slate-800 shadow-xl">
                <div className="flex items-center gap-2 mb-3">
                  <ShieldCheck size={14} className="text-indigo-400" />
                  <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Passing Status</span>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-slate-500 font-bold uppercase tracking-tight">Current Member:</span>
                    <span className="font-black text-white tracking-widest">{formData.memberNo || '——'}</span>
                  </div>
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-slate-500 font-bold uppercase tracking-tight">Active Account:</span>
                    <span className="font-black text-indigo-400 tracking-widest">{formData.accountNo || '——'}</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* System Bottom Row */}
        <div className="px-5 py-2 bg-white border-t border-slate-100 flex items-center justify-between opacity-60 shrink-0">
          <div className="flex items-center gap-3">
            <Building2 size={11} className="text-slate-400" />
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-black text-slate-800 uppercase tracking-tight leading-none">Pass RD Registry</span>
              <div className="w-px h-3 bg-slate-200" />
              <span className="text-[8px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">Authorized Node</span>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-indigo-500">
            <Calendar size={11} />
            <span className="text-[8px] font-black uppercase tracking-widest italic">{dayjs().format('DD-MMM-YYYY')}</span>
          </div>
        </div>
      </div>

      {/* Member Lookup Modal */}
      <Modal
        open={showMemberLookup}
        onCancel={() => setShowMemberLookup(false)}
        footer={null}
        width={900}
        centered
        styles={{ body: { padding: 0 } }}
        destroyOnClose
      >
        <MemberLookup
          isModal={true}
          onSelect={handleMemberSelect}
          onClose={() => setShowMemberLookup(false)}
        />
      </Modal>

      <style>{`        .compact-pass-select .ant-select-selector {
          background-color: #f8fafc !important;
          border: 1px solid #f1f5f9 !important;
          height: 32px !important;
          display: flex !important;
          align-items: center !important;
          border-radius: 8px !important;
          font-weight: 700 !important;
          font-size: 11px !important;
          color: #334155 !important;
          box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.05) !important;
          padding-left: 32px !important;
        }
        
        .compact-pass-select.ant-select-focused .ant-select-selector {
           background-color: white !important;
           border: 1px solid #6366f1 !important;
           box-shadow: none !important;
        }

        .compact-pass-select .ant-select-selection-placeholder {
           left: 32px !important;
        }

        .ant-input, .ant-picker, .ant-select-selector {
          box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.05) !important;
        }
        
        .ant-input:focus, .ant-picker-focused, .ant-select-focused .ant-select-selector {
          box-shadow: none !important;
        }
      `}</style>
    </ConfigProvider>
  );
};

export default PassRdAccount;
