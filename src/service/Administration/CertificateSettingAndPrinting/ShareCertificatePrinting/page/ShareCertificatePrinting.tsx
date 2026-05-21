// page/ShareCertificatePrinting.tsx

import React, { useState } from 'react';
import {
  ConfigProvider,
  Input,
  DatePicker,
  message,
  Spin
} from 'antd';
import apiService from '../../../../../services/api';
import {
  Printer,
  User,
  Building2,
  Calendar,
  DollarSign,
  RotateCcw,
  X,
  Hash,
  ShieldCheck,
  Building,
  Share2,
  Database,
  ArrowRightLeft,
  Layout,
  CheckCircle2
} from 'lucide-react';
import { motion } from 'framer-motion';
import dayjs from 'dayjs';

interface ShareCertificateForm {
  memberNo: string;
  transactionDate: string;
  certificateDate: string;
  shareAmount: number;
  shareValue: number;
  noOfShares: number;
  certificateNo: string;
  distFromNo: string;
  distUptoNo: string;
}

const ShareCertificatePrinting: React.FC = () => {
  const [form, setForm] = useState<ShareCertificateForm>({
    memberNo: '',
    transactionDate: '',
    certificateDate: '',
    shareAmount: 0,
    shareValue: 0,
    noOfShares: 0,
    certificateNo: '',
    distFromNo: '',
    distUptoNo: ''
  });
  const [memberName, setMemberName] = useState('');
  const [fetching, setFetching] = useState(false);

  const updateField = (field: keyof ShareCertificateForm, value: string | number) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const fetchMemberData = async () => {
    if (!form.memberNo.trim()) return;
    setFetching(true);
    try {
      const response = await apiService.getShareCertificate({
        memberNo: form.memberNo.trim(),
        certificateNo: form.certificateNo || undefined,
      });
      if (response.success && response.data) {
        const data = response.data as any;
        setMemberName(data.memberName || '');
        setForm(prev => ({
          ...prev,
          shareAmount: data.shareBalance ?? prev.shareAmount,
        }));
      } else {
        message.warning('Member not found');
        setMemberName('');
      }
    } catch {
      message.error('Failed to fetch member data');
    } finally {
      setFetching(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleCancel = () => {
    setForm({
      memberNo: '',
      transactionDate: '',
      certificateDate: '',
      shareAmount: 0,
      shareValue: 0,
      noOfShares: 0,
      certificateNo: '',
      distFromNo: '',
      distUptoNo: ''
    });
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
              <Share2 size={18} />
            </div>
            <div>
              <h1 className="text-sm font-black text-white tracking-tight leading-none uppercase">Share Ledger Registry</h1>
              <div className="flex items-center gap-1.5 mt-1 text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                <Database size={10} className="text-indigo-400" /> Capital Allocation Terminal v4.0
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={handleCancel}
              className="h-9 px-4 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[10px] font-black transition-all flex items-center gap-2 transform active:scale-95 uppercase tracking-widest border border-white/5"
            >
              <RotateCcw size={14} /> Purge
            </button>
            <button
              onClick={handlePrint}
              className="h-9 px-5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[10px] font-black shadow-lg shadow-indigo-600/20 transition-all flex items-center gap-2 transform active:scale-95 uppercase tracking-widest"
            >
              <Printer size={14} /> Execute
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

        {/* Workspace - Balanced Layout */}
        <div className="flex-1 overflow-hidden flex flex-col md:flex-row p-4 gap-4">

          {/* Form Side */}
          <div className="md:w-[42%] overflow-auto space-y-4 pr-1 scrollbar-thin scrollbar-thumb-slate-200">
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden text-slate-900">
              <div className="bg-slate-50/50 border-b border-slate-100 px-5 py-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Database size={16} className="text-indigo-600" />
                  <h2 className="text-[11px] font-black text-slate-700 uppercase tracking-widest">Registry Schema</h2>
                </div>
                <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-600 px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider border border-emerald-100">
                  <CheckCircle2 size={10} /> Active
                </div>
              </div>

              <div className="p-6 space-y-5">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Member Reference</label>
                  <div className="relative group">
                    <User size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                    <Input
                      value={form.memberNo}
                      onChange={(e) => updateField('memberNo', e.target.value)}
                      onBlur={fetchMemberData}
                      suffix={fetching ? <Spin size="small" /> : null}
                      className="h-11 pl-11 bg-slate-50 border-slate-100 rounded-xl text-sm font-bold text-slate-800 focus:bg-white focus:border-indigo-500 transition-all shadow-inner"
                      placeholder="MBR-0000X"
                    />
                  </div>
                  {memberName && (
                    <p className="text-[10px] font-black text-indigo-600 ml-1 uppercase tracking-wide">{memberName}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Transaction Date</label>
                    <DatePicker
                      value={form.transactionDate ? dayjs(form.transactionDate) : null}
                      onChange={(date) => updateField('transactionDate', date ? date.format('YYYY-MM-DD') : '')}
                      format="DD-MMM-YYYY"
                      className="w-full h-11 bg-slate-50 border-slate-100 rounded-xl font-bold text-sm hover:border-indigo-400"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Certificate Date</label>
                    <DatePicker
                      value={form.certificateDate ? dayjs(form.certificateDate) : null}
                      onChange={(date) => updateField('certificateDate', date ? date.format('YYYY-MM-DD') : '')}
                      format="DD-MMM-YYYY"
                      className="w-full h-11 bg-slate-50 border-slate-100 rounded-xl font-bold text-sm hover:border-indigo-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Capital Amount</label>
                    <div className="relative group">
                      <DollarSign size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                      <Input
                        type="number"
                        value={form.shareAmount}
                        onChange={(e) => updateField('shareAmount', parseFloat(e.target.value) || 0)}
                        className="h-11 pl-11 bg-slate-50 border-slate-100 rounded-xl text-base font-bold text-slate-800 focus:bg-white transition-all shadow-inner"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Unit Face Value</label>
                    <Input
                      type="number"
                      value={form.shareValue}
                      onChange={(e) => updateField('shareValue', parseFloat(e.target.value) || 0)}
                      className="h-11 bg-slate-50 border-slate-100 rounded-xl text-sm font-bold text-slate-800 px-4 text-center"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Share Quantity</label>
                    <Input
                      type="number"
                      value={form.noOfShares}
                      onChange={(e) => updateField('noOfShares', parseFloat(e.target.value) || 0)}
                      className="h-11 bg-slate-50 border-slate-100 rounded-xl text-sm font-bold text-slate-800 px-4 text-center"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Certificate #</label>
                    <div className="relative group">
                      <Hash size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-300 transition-colors" />
                      <Input
                        value={form.certificateNo}
                        onChange={(e) => updateField('certificateNo', e.target.value)}
                        className="h-11 pl-11 bg-slate-50 border-slate-100 rounded-xl text-sm font-mono font-black text-indigo-600 shadow-inner"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 border-dashed">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Seq From</label>
                      <Input
                        value={form.distFromNo}
                        onChange={(e) => updateField('distFromNo', e.target.value)}
                        className="h-10 bg-slate-50 border-slate-200 rounded-lg text-xs font-bold text-slate-600 px-4"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Seq Upto</label>
                      <Input
                        value={form.distUptoNo}
                        onChange={(e) => updateField('distUptoNo', e.target.value)}
                        className="h-10 bg-slate-50 border-slate-200 rounded-lg text-xs font-bold text-slate-600 px-4"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-slate-900 rounded-2xl p-5 flex items-center gap-4 shadow-xl">
              <div className="bg-white/10 p-3 rounded-xl text-white">
                <ShieldCheck size={20} />
              </div>
              <div>
                <h3 className="text-white font-black uppercase tracking-widest text-[11px]">Secure Asset Link</h3>
                <p className="text-slate-400 text-[10px] mt-0.5 font-medium leading-relaxed uppercase tracking-tighter opacity-80">Encryption layer active over registry terminal.</p>
              </div>
            </div>
          </div>

          {/* Preview Side */}
          <div className="md:w-[58%] flex-1 flex flex-col items-center justify-center p-8 bg-slate-200/40 rounded-[2rem] border-2 border-white shadow-inner overflow-hidden relative">

            <div className="absolute top-6 left-8 flex items-center gap-3">
              <Layout size={18} className="text-indigo-400" />
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Document Manifest Preview</span>
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-full max-w-md bg-white shadow-2xl rounded-sm overflow-hidden p-12 border-[10px] border-double border-slate-900 relative print:shadow-none print:border-none"
            >
              <div className="absolute inset-2 border-[1px] border-slate-100 pointer-events-none opacity-50" />

              <div className="relative z-10 text-slate-900">
                <div className="text-center mb-8 pb-8 border-b border-slate-100">
                  <div className="bg-slate-900 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 text-white shadow-xl">
                    <Building size={24} />
                  </div>
                  <h1 className="text-xl font-black text-slate-900 tracking-[0.2em] uppercase mb-1">Share Certificate</h1>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Trust Cooperative Society Ltd</p>
                </div>

                <div className="grid grid-cols-2 gap-y-8 gap-x-10 text-[11px]">
                  <div className="col-span-2 flex justify-between items-end border-b border-slate-100 pb-3">
                    <div className="space-y-1">
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Serial Number</span>
                      <p className="font-mono text-lg font-black text-slate-900">{form.certificateNo || 'SH-REF-000'}</p>
                    </div>
                    <div className="text-right space-y-1">
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Member Ref</span>
                      <p className="font-black text-indigo-600 italic text-sm">{form.memberNo || '—— ——'}</p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="space-y-1">
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Total Capital</span>
                      <p className="text-2xl font-black text-slate-900 tracking-tighter">₹ {form.shareAmount.toLocaleString()}</p>
                    </div>
                    <div className="flex gap-6">
                      <div className="space-y-1">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Units</span>
                        <p className="font-black text-slate-900 text-base">{form.noOfShares}</p>
                      </div>
                      <div className="space-y-1">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">FV</span>
                        <p className="font-black text-slate-900 text-base">₹ {form.shareValue}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6 pl-8 border-l border-slate-50">
                    <div className="space-y-1">
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Allocation</span>
                      <div className="flex items-center gap-2 font-black text-indigo-600 text-sm">
                        {form.distFromNo || '000'} <ArrowRightLeft size={12} /> {form.distUptoNo || '000'}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Certified On</span>
                      <p className="font-black text-slate-900 uppercase text-xs">{form.certificateDate ? dayjs(form.certificateDate).format('DD MMM YYYY') : 'PENDING'}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-16 flex justify-between px-4">
                  <div className="text-center space-y-2">
                    <div className="w-32 h-px bg-slate-200" />
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Official Seal</span>
                  </div>
                  <div className="text-center space-y-2">
                    <div className="w-32 h-px bg-slate-900" />
                    <span className="text-[8px] font-black text-slate-900 uppercase tracking-widest underline decoration-indigo-200 underline-offset-8">Managing Director</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Status Bar */}
        <div className="px-6 py-3 bg-white border-t border-slate-200 flex items-center justify-between shadow-inner shrink-0">
          <div className="flex items-center gap-2.5">
            <Building2 size={12} className="text-slate-400" />
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-black text-slate-800 uppercase tracking-tight">Trust Ledger v4.2</span>
              <div className="w-px h-3 bg-slate-200" />
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none text-indigo-500">Authorized Terminal</span>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-indigo-600">
              <ShieldCheck size={14} />
              <span className="text-[9px] font-black uppercase tracking-widest">TLS_ENC_READY</span>
            </div>
          </div>
        </div>
      </div>
    </ConfigProvider>
  );
};

export default ShareCertificatePrinting;
