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
import { API_BASE_URL, getApiBaseUrl } from '../../../../../services/apiVersionConfig';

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
      const response = await fetch(`${await getApiBaseUrl()}/admin/rd-accounts?memberNo=${memberNo}`, {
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

        {/* Ultra-Compact Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-900 to-slate-900 px-2 py-1 flex items-center justify-between z-10 shrink-0 shadow-lg border-b-2 border-indigo-600">
          <div className="flex items-center gap-1.5">
            <div className="bg-indigo-600 p-1 rounded border border-indigo-400 shadow-lg">
              <Lock size={12} className="text-white" />
            </div>
            <div>
              <h1 className="text-[9px] font-black text-white tracking-wide leading-none uppercase">RD Account Verification</h1>
              <div className="flex items-center gap-1 mt-0.5 text-[6px] font-black text-indigo-300 uppercase tracking-wide leading-none">
                <ShieldCheck size={7} className="text-indigo-400" /> Security Terminal
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button onClick={handleClear} className="h-5 px-2 bg-white/10 hover:bg-white/20 text-white rounded text-[7px] font-black transition-all flex items-center gap-1 transform active:scale-95 uppercase tracking-wide border border-white/20">
              <RotateCcw size={10} /> Purge
            </button>
            <button onClick={save} className="h-5 px-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-[7px] font-black transition-all flex items-center gap-1 transform active:scale-95 uppercase tracking-wide shadow-lg border border-indigo-400">
              <ShieldCheck size={10} /> Save
            </button>
            <div className="h-3 w-px bg-slate-700" />
            <button onClick={handleExit} className="h-5 px-2 bg-rose-600/20 hover:bg-rose-600 text-rose-400 hover:text-white rounded text-[7px] font-black transition-all flex items-center gap-1 transform active:scale-95 uppercase tracking-wide border border-rose-500/30">
              <X size={10} /> Exit
            </button>
          </div>
        </div>

        {/* Workspace - Ultra-Compact */}
        <div className="flex-1 overflow-auto p-1.5 bg-slate-50">
          <div className="max-w-4xl mx-auto space-y-1.5 pb-2">

            {/* Master Identity Strip - Compact */}
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white border-2 border-slate-200 rounded shadow-sm overflow-hidden flex flex-col md:flex-row"
            >
              <div className="md:w-1/6 bg-gradient-to-br from-slate-900 to-indigo-900 p-2 text-white flex flex-col justify-center items-center text-center relative overflow-hidden">
                <div className="absolute top-0 right-0 p-2 opacity-5 pointer-events-none">
                  <User size={60} strokeWidth={1} />
                </div>
                <div className="bg-indigo-500/20 w-fit p-1.5 rounded border border-indigo-400/30 text-indigo-300 relative z-10 mb-1">
                  <User size={16} />
                </div>
                <div className="flex items-center gap-0.5 text-emerald-400 text-[6px] font-black uppercase tracking-wide relative z-10">
                  <CheckCircle2 size={7} /> Live
                </div>
              </div>
              <div className="md:w-5/6 p-1.5 grid grid-cols-1 md:grid-cols-2 gap-1.5 items-end bg-white">
                <div className="space-y-0.5">
                  <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Member Reference</label>
                  <div className="flex gap-1">
                    <div className="relative flex-1 group">
                      <Hash size={11} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
                      <Input
                        value={formData.memberNo}
                        onChange={(e) => updateField('memberNo', e.target.value)}
                        onPressEnter={() => {
                          updateField('accountNo', '');
                          setMemberAccounts([]);
                        }}
                        placeholder="Member..."
                        className="h-6 pl-8 bg-slate-50 border-2 border-slate-300 rounded text-[9px] font-mono font-black text-indigo-700 focus:bg-white focus:border-indigo-500 px-1.5"
                      />
                    </div>
                    <button
                      onClick={() => setShowMemberLookup(true)}
                      className="h-6 w-6 bg-slate-100 hover:bg-indigo-600 hover:text-white rounded flex items-center justify-center text-slate-400 transition-all active:scale-90 flex-shrink-0"
                    >
                      <Search size={12} />
                    </button>
                  </div>
                </div>
                <div className="space-y-0.5">
                  <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">
                    Account No {loadingAccounts && <span className="text-indigo-500 ml-0.5">Loading...</span>}
                  </label>
                  <Select
                    value={formData.accountNo || undefined}
                    onChange={handleAccountSelect}
                    className="w-full h-6 ultra-compact-pass-select"
                    placeholder={formData.memberNo ? (loadingAccounts ? 'Loading...' : 'Select RD...') : 'Select member...'}
                    disabled={!formData.memberNo || loadingAccounts}
                    showSearch
                    filterOption={(input, option) =>
                      String(option?.value || '').toLowerCase().includes(input.toLowerCase())
                    }
                    notFoundContent={
                      formData.memberNo
                        ? <span className="text-[8px] text-slate-400">No RD accounts</span>
                        : <span className="text-[8px] text-slate-400">Select member first</span>
                    }
                  >
                    {memberAccounts.map((acc: any) => (
                      <Option key={acc.account_number || acc.accountNumber} value={String(acc.account_number || acc.accountNumber)}>
                        <span className="text-[8px] font-black">{acc.account_number || acc.accountNumber} — ₹{Number(acc.fdamount || acc.amount || 0).toLocaleString()}</span>
                      </Option>
                    ))}
                  </Select>
                </div>
              </div>
            </motion.div>

            {/* Financial Parameters Matrix - Compact */}
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white border-2 border-slate-200 rounded shadow-sm overflow-hidden"
            >
              <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-2 py-0.5 border-b-2 border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <Database size={11} className="text-slate-600" />
                  <h3 className="text-[7px] font-black text-slate-900 uppercase tracking-wide leading-none">Parameter Matrix</h3>
                </div>
                <span className="text-[6px] font-black text-slate-500 uppercase">Active</span>
              </div>

              <div className="p-1.5 grid grid-cols-1 md:grid-cols-3 gap-2">
                <div className="space-y-1.5">
                  <div className="space-y-0.5">
                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Initial Date</label>
                    <DatePicker
                      value={formData.depositDate ? dayjs(formData.depositDate) : null}
                      onChange={(date) => updateField('depositDate', date ? date.format('YYYY-MM-DD') : '')}
                      className="w-full h-6 bg-slate-50 border-2 border-slate-300 rounded text-[9px] font-black ultra-compact-datepicker"
                      format="DD-MMM-YY"
                    />
                  </div>
                  <div className="space-y-0.5">
                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Deposit Period</label>
                    <Input value={formData.depositPeriod} onChange={(e) => updateField('depositPeriod', e.target.value)} className="h-6 bg-slate-50 border-2 border-slate-300 rounded text-[9px] font-black text-center px-1.5" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="space-y-0.5">
                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Unit Hierarchy</label>
                    <Select value={formData.depositUnit} onChange={(value) => updateField('depositUnit', value)} className="w-full h-6 ultra-compact-pass-select">
                      <Option value="Months">Months</Option>
                      <Option value="Years">Years</Option>
                    </Select>
                  </div>
                  <div className="space-y-0.5">
                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Interest Rate (%)</label>
                    <Input value={formData.rate} onChange={(e) => updateField('rate', e.target.value)} className="h-6 border-2 border-slate-300 rounded text-[9px] font-black text-slate-700 text-center bg-slate-50 px-1.5" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="space-y-0.5">
                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Ledger Amount</label>
                    <div className="relative group">
                      <DollarSign size={11} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400" />
                      <Input value={formData.amount} onChange={(e) => updateField('amount', e.target.value)} className="h-6 pl-7 bg-slate-50 border-2 border-slate-300 rounded text-[9px] font-black text-right px-1.5" />
                    </div>
                  </div>
                  <div className="space-y-0.5">
                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Maturity Expectancy</label>
                    <Input value={formData.maturityAmount} onChange={(e) => updateField('maturityAmount', e.target.value)} className="h-6 border-2 border-slate-300 bg-slate-50 rounded text-[9px] font-black text-slate-700 text-right px-1.5" />
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Instruction & Status - Compact */}
            <div className="flex flex-col lg:flex-row gap-1.5">
              <div className="flex-1 bg-white border-2 border-slate-200 rounded p-1.5 space-y-1 shadow-sm">
                <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5 flex items-center gap-1">
                  <Info size={10} className="text-slate-600" /> Special Directives
                </label>
                <TextArea
                  value={formData.specialInstructions}
                  onChange={(e) => updateField('specialInstructions', e.target.value)}
                  rows={2}
                  className="bg-slate-50 border-2 border-slate-300 rounded text-[8px] font-bold p-1 resize-none"
                  placeholder="Security notes..."
                />
              </div>
              <div className="w-full lg:w-[160px] bg-gradient-to-br from-slate-900 to-indigo-900 rounded p-1.5 flex flex-col justify-center border-2 border-slate-700 shadow-xl">
                <div className="flex items-center gap-1 mb-1.5">
                  <ShieldCheck size={11} className="text-indigo-400" />
                  <span className="text-[7px] font-black text-indigo-300 uppercase tracking-wide">Passing Status</span>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-[7px]">
                    <span className="text-slate-400 font-black uppercase tracking-tight">Member:</span>
                    <span className="font-black text-white tracking-wide">{formData.memberNo || '——'}</span>
                  </div>
                  <div className="flex justify-between items-center text-[7px]">
                    <span className="text-slate-400 font-black uppercase tracking-tight">Account:</span>
                    <span className="font-black text-indigo-400 tracking-wide">{formData.accountNo || '——'}</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Compact Footer */}
        <div className="px-2 py-0.5 bg-white border-t-2 border-slate-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-1.5">
            <Building2 size={9} className="text-slate-400" />
            <div className="flex items-center gap-1.5">
              <span className="text-[8px] font-black text-slate-700 uppercase tracking-tight leading-none">Pass RD Registry</span>
              <div className="w-px h-2 bg-slate-300" />
              <span className="text-[6px] font-black text-slate-500 uppercase tracking-wide leading-none">Authorized</span>
            </div>
          </div>
          <div className="flex items-center gap-1 text-indigo-600">
            <Calendar size={9} />
            <span className="text-[6px] font-black uppercase tracking-wide">{dayjs().format('DD-MMM-YY')}</span>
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

      <style>{`
        /* Ultra-Compact Select Styles */
        .ultra-compact-pass-select .ant-select-selector {
          background-color: #f8fafc !important;
          border: 2px solid #cbd5e1 !important;
          height: 24px !important;
          display: flex !important;
          align-items: center !important;
          border-radius: 4px !important;
          font-weight: 900 !important;
          font-size: 9px !important;
          color: #0f172a !important;
          box-shadow: inset 0 1px 2px 0 rgba(0, 0, 0, 0.05) !important;
          padding: 0 6px !important;
        }
        
        .ultra-compact-pass-select.ant-select-focused .ant-select-selector {
           background-color: white !important;
           border: 2px solid #6366f1 !important;
           box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.1) !important;
        }
        
        .ultra-compact-pass-select .ant-select-selection-item {
          line-height: 20px !important;
          font-weight: 900 !important;
        }
        
        .ultra-compact-pass-select .ant-select-arrow {
          font-size: 10px !important;
        }
        
        .ultra-compact-pass-select .ant-select-selection-placeholder {
          font-size: 8px !important;
          font-weight: 700 !important;
        }

        /* Ultra-Compact DatePicker */
        .ultra-compact-datepicker .ant-picker-input > input {
          font-size: 9px !important;
          font-weight: 900 !important;
        }
        
        .ultra-compact-datepicker .ant-picker-suffix {
          font-size: 10px !important;
        }

        /* Input Styles */
        .ant-input, .ant-picker, .ant-select-selector {
          box-shadow: inset 0 1px 2px 0 rgba(0, 0, 0, 0.05) !important;
          font-weight: 900 !important;
        }
        
        .ant-input:focus, .ant-picker-focused, .ant-select-focused .ant-select-selector {
          box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.1) !important;
        }
        
        .ant-input::placeholder {
          font-weight: 700 !important;
          font-size: 8px !important;
        }
        
        /* TextArea */
        .ant-input-textarea textarea {
          font-weight: 900 !important;
        }
        
        .ant-input-textarea textarea::placeholder {
          font-weight: 700 !important;
          font-size: 7px !important;
        }
      `}</style>
    </ConfigProvider>
  );
};

export default PassRdAccount;
