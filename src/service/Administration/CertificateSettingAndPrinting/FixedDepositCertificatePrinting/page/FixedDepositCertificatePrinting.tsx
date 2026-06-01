// page/FixedDepositCertificatePrinting.tsx

import React, { useState } from 'react';
import {
  ConfigProvider,
  Input,
  DatePicker,
  message,
  Spin,
  Select
} from 'antd';
import {
  Printer,
  User,
  Building2,
  Calendar,
  DollarSign,
  FileText,
  RotateCcw,
  X,
  CreditCard,
  Hash,
  Percent,
  CheckCircle2,
  Building,
  ShieldCheck,
  Layout,
  Search
} from 'lucide-react';
import { motion } from 'framer-motion';
import dayjs from 'dayjs';
import apiService from '../../../../../services/api';
import { API_BASE_URL, getApiBaseUrl } from '../../../../../services/apiVersionConfig';

const { Option } = Select;

interface FormData {
  id?: number;
  memberNo: string;
  accountNumber: string;
  depositAmount: number;
  depositPeriod: string;
  interestRate: number;
  maturityDate: string;
  certificateNo: string;
}

const FixedDepositCertificatePrinting: React.FC = () => {
  const [form, setForm] = useState<FormData>({
    memberNo: '',
    accountNumber: '',
    depositAmount: 0,
    depositPeriod: '',
    interestRate: 0,
    maturityDate: '',
    certificateNo: ''
  });

  const [loading, setLoading] = useState(false);
  const [printing, setPrinting] = useState(false);
  const [fdAccounts, setFdAccounts] = useState<any[]>([]);

  const handleSearchMember = async () => {
    if (!form.memberNo) {
      message.warning('Please enter a member number');
      return;
    }

    setLoading(true);
    try {
      const resp = await apiService.getMemberDeposits(form.memberNo);
      if (resp.success) {
        setFdAccounts(resp.data.fixedDeposits || []);
        if ((resp.data.fixedDeposits || []).length === 0) {
          message.info('No active fixed deposits found for this member');
        } else {
          message.success(`${resp.data.fixedDeposits.length} FD accounts found`);
        }
      } else {
        message.error(resp.message || 'Member not found');
      }
    } catch (e) {
      message.error('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  const handleAccountSelect = (accountId: number) => {
    const account = fdAccounts.find(a => a.id === accountId);
    if (account) {
      setForm(prev => ({
        ...prev,
        id: account.id,
        accountNumber: account.accountNumber,
        depositAmount: Number(account.principalAmount),
        interestRate: Number(account.interestRate),
        depositPeriod: `${account.tenureMonths} Months`,
        maturityDate: account.maturityDate,
        certificateNo: account.accountNumber.replace('FD', 'CERT') // Mock cert no mapping
      }));
    }
  };

  const updateField = (field: keyof FormData, value: string | number) => {
    setForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handlePrint = async () => {
    if (!form.id) {
      message.warning('Please select an account first');
      return;
    }

    setPrinting(true);
    try {
      const resp = await apiService.generateFDCertificate(form.id);
      if (resp.success) {
        message.success('Certificate generated successfully');
        if (resp.data.downloadUrl) {
          // Trigger download
          const link = document.createElement('a');
          // Strip /api/v1 from base URL to get the server origin for direct file downloads
          const serverOrigin = (await getApiBaseUrl()).replace(/\/api\/v\d+$/, '');
          link.href = `${serverOrigin}${resp.data.downloadUrl}`;
          link.setAttribute('download', resp.data.fileName);
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }
      } else {
        message.error(resp.message || 'Printing failed');
      }
    } catch (e) {
      message.error('Printing protocol error');
    } finally {
      setPrinting(false);
    }
  };

  const handleClear = () => {
    setForm({
      memberNo: '',
      accountNumber: '',
      depositAmount: 0,
      depositPeriod: '',
      interestRate: 0,
      maturityDate: '',
      certificateNo: ''
    });
    setFdAccounts([]);
  };

  const handleExit = () => {
    if (window.electron?.ipcRenderer) {
      window.electron.ipcRenderer.send('close-window');
    }
  };

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#6366f1',
          borderRadius: 10,
        },
      }}
    >
      <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 overflow-hidden">

        {/* Balanced Premium Header */}
        <div className="bg-slate-900 px-4 py-3 flex items-center justify-between z-10 shrink-0 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-lg shadow-indigo-500/20">
              <Printer size={18} />
            </div>
            <div>
              <h1 className="text-sm font-black text-white tracking-tight leading-none uppercase">FD Printing Terminal</h1>
              <div className="flex items-center gap-1.5 mt-1 text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                <ShieldCheck size={10} className="text-indigo-400" /> Secure Protocol v2.4
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={handleClear}
              className="h-9 px-4 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[10px] font-black transition-all flex items-center gap-2 transform active:scale-95 uppercase tracking-widest border border-white/5"
            >
              <RotateCcw size={14} /> Clear
            </button>
            <button
              onClick={handlePrint}
              disabled={printing || !form.id}
              className="h-9 px-5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[10px] font-black shadow-lg shadow-indigo-600/20 transition-all flex items-center gap-2 transform active:scale-95 uppercase tracking-widest disabled:opacity-50"
            >
              <Printer size={14} /> {printing ? 'Generating...' : 'Print'}
            </button>
            <div className="h-4 w-px bg-slate-700 mx-1" />
            <button
              onClick={handleExit}
              className="h-9 px-4 bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white rounded-lg text-[10px] font-black transition-all flex items-center gap-2 transform active:scale-95 uppercase tracking-widest border border-rose-500/10"
            >
              <X size={14} /> Exit
            </button>
          </div>
        </div>

        {/* Workspace - Balanced Spacing */}
        <div className="flex-1 overflow-hidden flex flex-col md:flex-row p-4 gap-4">

          {/* Data Entry Matrix */}
          <div className="md:w-5/12 overflow-auto space-y-4 pr-1 scrollbar-thin scrollbar-thumb-slate-200">
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden text-slate-900">
              <div className="bg-slate-50/50 border-b border-slate-100 px-5 py-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <FileText size={16} className="text-indigo-600" />
                  <h2 className="text-[11px] font-black text-slate-700 uppercase tracking-widest">Entry Parameters</h2>
                </div>
                <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-600 px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider border border-emerald-100">
                  <CheckCircle2 size={10} /> Active
                </div>
              </div>

              <div className="p-5 space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Member ID</label>
                  <div className="flex gap-2">
                    <div className="relative flex-1 group">
                      <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                      <Input
                        value={form.memberNo}
                        onChange={(e) => updateField('memberNo', e.target.value)}
                        onPressEnter={handleSearchMember}
                        className="h-10 pl-10 bg-slate-50 border-slate-100 rounded-xl text-xs font-bold text-slate-700 focus:bg-white focus:border-indigo-500 transition-all shadow-inner"
                        placeholder="M-0000"
                      />
                    </div>
                    <button
                      onClick={handleSearchMember}
                      disabled={loading}
                      className="h-10 px-4 bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition-all flex items-center gap-2 text-[10px] font-black uppercase tracking-widest shadow-lg shadow-slate-900/10 disabled:opacity-50"
                    >
                      {loading ? <Spin size="small" /> : <Search size={14} />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Account Select</label>
                  <div className="relative group">
                    <CreditCard size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors z-10" />
                    <Select
                      value={form.id}
                      onChange={handleAccountSelect}
                      className="w-full h-10 balanced-select-v4"
                      placeholder="Select Ledger"
                      loading={loading}
                    >
                      {fdAccounts.map(acc => (
                        <Option key={acc.id} value={acc.id}>{acc.accountNumber} - ₹{Number(acc.principalAmount).toLocaleString()}</Option>
                      ))}
                    </Select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Certificate Number</label>
                  <div className="relative group">
                    <Hash size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                    <Input
                      value={form.certificateNo}
                      onChange={(e) => updateField('certificateNo', e.target.value)}
                      className="h-10 pl-10 bg-slate-50 border-slate-100 rounded-xl text-xs font-bold text-slate-700 focus:bg-white focus:border-indigo-500 transition-all shadow-inner"
                      placeholder="CERT-0000"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Principal Amount</label>
                    <div className="relative group">
                      <DollarSign size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                      <Input
                        type="number"
                        value={form.depositAmount}
                        onChange={(e) => updateField('depositAmount', parseFloat(e.target.value) || 0)}
                        className="h-10 pl-10 bg-slate-50 border-slate-100 rounded-xl text-xs font-black text-indigo-600 focus:bg-white transition-all shadow-inner"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Rate of Intt. (%)</label>
                    <div className="relative group">
                      <Percent size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                      <Input
                        type="number"
                        value={form.interestRate}
                        onChange={(e) => updateField('interestRate', parseFloat(e.target.value) || 0)}
                        className="h-10 pl-10 bg-slate-50 border-slate-100 rounded-xl text-xs font-bold text-slate-800 text-right pr-4"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Tenure / Period</label>
                    <Input
                      value={form.depositPeriod}
                      onChange={(e) => updateField('depositPeriod', e.target.value)}
                      className="h-10 bg-slate-50 border-slate-100 rounded-xl text-xs font-bold text-slate-700 px-4"
                      placeholder="e.g. 12 Months"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Maturity Date</label>
                    <div className="relative group">
                      <Calendar size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 z-10" />
                      <DatePicker
                        value={form.maturityDate ? dayjs(form.maturityDate) : null}
                        onChange={(date) => updateField('maturityDate', date ? date.format('YYYY-MM-DD') : '')}
                        className="w-full h-10 pl-10 bg-slate-50 border-slate-100 rounded-xl font-bold text-xs"
                        format="DD-MMM-YYYY"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-indigo-50/50 border border-indigo-100 rounded-2xl p-4 flex items-start gap-3 shadow-sm shadow-indigo-100/30">
              <div className="bg-white p-2 rounded-xl text-indigo-600 shadow-sm">
                <Layout size={18} />
              </div>
              <p className="text-[10px] text-slate-500 font-medium leading-relaxed">
                <strong className="uppercase tracking-widest font-black mr-2 text-indigo-600">Verification:</strong>
                Cross-verify certificate data with central registry before final authorization.
              </p>
            </div>
          </div>

          {/* Balanced Preview Side */}
          <div className="md:w-7/12 flex-1 flex flex-col items-center justify-center p-6 bg-slate-200/40 rounded-[2rem] border-2 border-white shadow-inner overflow-hidden relative">
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-full max-w-md bg-white shadow-xl rounded-lg overflow-hidden p-10 border-[10px] border-double border-slate-900 relative print:shadow-none print:border-none"
            >
              <div className="absolute inset-0 border-[2px] border-slate-50 m-2 pointer-events-none opacity-50" />

              <div className="relative z-10 text-slate-900">
                <div className="text-center mb-6 pb-6 border-b border-slate-100">
                  <div className="bg-slate-900 w-10 h-10 rounded-full flex items-center justify-center mx-auto mb-3 text-white shadow-lg">
                    <Building size={20} />
                  </div>
                  <h1 className="text-lg font-black text-slate-900 tracking-widest uppercase mb-1">Deposit Certificate</h1>
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Cooperative Credit Society</p>
                </div>

                <div className="grid grid-cols-2 gap-y-6 text-[11px]">
                  <div className="space-y-4">
                    <div>
                      <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Cert No</span>
                      <p className="font-mono font-black text-slate-900 text-sm">{form.certificateNo || '—— ——'}</p>
                    </div>
                    <div>
                      <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Member ID</span>
                      <p className="font-bold text-slate-700 italic border-b border-slate-100 w-fit">{form.memberNo || '—— ——'}</p>
                    </div>
                  </div>

                  <div className="space-y-4 pl-6 border-l border-slate-50">
                    <div>
                      <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Principal Amount</span>
                      <p className="text-xl font-black text-indigo-600 tracking-tight">₹ {form.depositAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                    </div>
                    <div className="flex gap-4">
                      <div>
                        <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Rate</span>
                        <p className="font-black text-slate-900">{form.interestRate}%</p>
                      </div>
                      <div>
                        <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Maturity Date</span>
                        <p className="font-black text-slate-900 uppercase">{form.maturityDate ? dayjs(form.maturityDate).format('DD MMM YY') : '—— ——'}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-12 flex justify-between px-2">
                  <div className="text-center space-y-2">
                    <div className="w-24 h-px bg-slate-200" />
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Secretary Seal</span>
                  </div>
                  <div className="text-center space-y-2">
                    <div className="w-24 h-px bg-slate-900" />
                    <span className="text-[8px] font-black text-slate-900 uppercase tracking-widest">Authorized</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Global Footer Row */}
        <div className="px-5 py-2.5 bg-white border-t border-slate-100 flex items-center justify-between opacity-70 shrink-0">
          <div className="flex items-center gap-2">
            <Building2 size={11} className="text-slate-400" />
            <div className="flex items-center gap-2.5">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">Trust Ledger Proxy</span>
              <div className="w-px h-3 bg-slate-200" />
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none">FD Management Engine</span>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-indigo-500">
            <ShieldCheck size={12} />
            <span className="text-[9px] font-black uppercase tracking-widest">SECURE_ACTIVE_CHANNEL</span>
          </div>
        </div>
      </div>

      <style>{`
        .balanced-select-v4 .ant-select-selector {
          background-color: #f8fafc !important;
          border: 1px solid #f1f5f9 !important;
          padding-left: 36px !important;
          height: 40px !important;
          display: flex !important;
          align-items: center !important;
          border-radius: 12px !important;
          font-weight: 700 !important;
          font-size: 13px !important;
          color: #334155 !important;
          box-shadow: none !important;
        }
        
        .balanced-select-v4.ant-select-focused .ant-select-selector {
          background-color: white !important;
          border: 1px solid #6366f1 !important;
        }

        .balanced-select-v4 .ant-select-selection-search-input {
          padding-left: 36px !important;
        }
      `}</style>
    </ConfigProvider>
  );
};

export default FixedDepositCertificatePrinting;
