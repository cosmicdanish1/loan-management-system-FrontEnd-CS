// components/FdRdSbEntryForm.tsx

import React from 'react';
import {
    ConfigProvider,
    Input,
    DatePicker,
    Row,
    Col
} from 'antd';
import {
    Database,
    User,
    Calendar,
    DollarSign,
    Save,
    RotateCcw,
    X,
    ShieldCheck,
    Building2,
    Hash,
    Activity,
    FileText,
    TrendingUp,
    Percent,
    Clock,
    Briefcase
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import dayjs from 'dayjs';
import { FdRdSbEntryHookReturn } from '../interface/FdRdSbEntryInterfaces';

const { TextArea } = Input;

const FdRdSbEntryForm: React.FC<FdRdSbEntryHookReturn> = ({
    formData,
    updateField,
    handleSave,
    handleClear,
    handleExit
}) => {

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
                <div className="bg-slate-900 px-4 py-2 flex items-center justify-between z-10 shrink-0 shadow-lg border-b border-white/5">
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2.5">
                            <div className="bg-indigo-600 p-1.5 rounded-lg text-white shadow-lg shadow-indigo-600/20">
                                <Database size={16} />
                            </div>
                            <div>
                                <h1 className="text-[11px] font-black text-white tracking-tight leading-none uppercase">Recording Unit</h1>
                                <div className="flex items-center gap-1.5 mt-0.5 text-[7px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                    <ShieldCheck size={8} className="text-indigo-400" /> Transactional Ledger
                                </div>
                            </div>
                        </div>

                        {/* Premium Animated Tabs */}
                        <div className="flex bg-white/5 p-1 rounded-xl border border-white/5 ml-2">
                            {[
                                { id: 'FD', label: 'Fixed Deposit' },
                                { id: 'RD', label: 'Recurring Deposit' },
                                { id: 'SB', label: 'Savings Bank' }
                            ].map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => updateField('entryType', tab.id)}
                                    className={`relative px-4 h-7 flex items-center gap-2 text-[9px] font-black uppercase tracking-widest transition-colors duration-200 z-10 ${formData.entryType === tab.id ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                                        }`}
                                >
                                    {tab.label}
                                    {formData.entryType === tab.id && (
                                        <motion.div
                                            layoutId="activeTabMode"
                                            className="absolute inset-0 bg-indigo-600 rounded-lg -z-10 shadow-lg shadow-indigo-600/20"
                                            transition={{ type: "spring", bounce: 0.2, duration: 0.3 }}
                                        />
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button onClick={handleClear} className="h-7 px-3 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
                            <RotateCcw size={12} /> Clear Form
                        </button>
                        <button onClick={handleSave} className="h-7 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest shadow-lg shadow-indigo-600/20">
                            <Save size={12} /> Commit Entry
                        </button>
                        <div className="h-4 w-px bg-slate-700 mx-1" />
                        <button onClick={handleExit} className="h-7 px-3 bg-rose-600/10 hover:bg-rose-600 text-rose-500 hover:text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
                            <X size={12} /> Exit
                        </button>
                    </div>
                </div>

                {/* Workspace */}
                <div className="flex-1 overflow-auto p-3 bg-slate-50/50">
                    <div className="max-w-5xl mx-auto space-y-3 pb-4">

                        {/* Core Attribution Matrix */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">

                            {/* Identity & Account Genesis */}
                            <motion.div
                                initial={{ opacity: 0, x: -5 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                            >
                                <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                    <User size={12} className="text-indigo-600" />
                                    <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Ownership Metadata</span>
                                </div>
                                <div className="p-4 space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-1">
                                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Member Reference</label>
                                            <div className="relative group">
                                                <Hash size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                                                <Input
                                                    value={formData.memberNo}
                                                    onChange={(e) => updateField('memberNo', e.target.value)}
                                                    placeholder="MEM-000"
                                                    className="h-8 pl-9 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-mono font-black text-indigo-600 focus:bg-white inset-shadow-input"
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Ledger Account No.</label>
                                            <div className="relative group">
                                                <FileText size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                                                <Input
                                                    value={formData.accountNo}
                                                    onChange={(e) => updateField('accountNo', e.target.value)}
                                                    placeholder="ACC-XXXXX"
                                                    className="h-8 pl-9 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-mono font-bold text-slate-700 focus:bg-white inset-shadow-input"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Member Official Designation</label>
                                        <div className="relative group">
                                            <Briefcase size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                                            <Input
                                                value={formData.memberName}
                                                onChange={(e) => updateField('memberName', e.target.value)}
                                                placeholder="Full Legal Name..."
                                                className="h-8 pl-9 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold text-slate-700 focus:bg-white inset-shadow-input"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Financial Logic Control */}
                            <motion.div
                                initial={{ opacity: 0, x: 5 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                            >
                                <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                    <TrendingUp size={12} className="text-indigo-600" />
                                    <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Financial Logic Matrix</span>
                                </div>
                                <div className="p-4 grid grid-cols-2 gap-x-4 gap-y-3">
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Deposit Timestamp</label>
                                        <DatePicker
                                            value={formData.depositDate ? dayjs(formData.depositDate) : null}
                                            onChange={(date) => updateField('depositDate', date ? date.format('YYYY-MM-DD') : '')}
                                            className="w-full h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold"
                                            format="DD-MMM-YYYY"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Capital Investment</label>
                                        <div className="relative group">
                                            <DollarSign size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                                            <Input
                                                value={formData.amount}
                                                onChange={(e) => updateField('amount', e.target.value)}
                                                placeholder="0.00"
                                                className="h-8 pl-9 bg-indigo-50/20 border-indigo-100 rounded-lg text-[11px] font-black text-indigo-600 focus:bg-white inset-shadow-input text-right pr-3"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Interest Protocol (%)</label>
                                        <div className="relative group">
                                            <Percent size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                                            <Input
                                                value={formData.rate}
                                                onChange={(e) => updateField('rate', e.target.value)}
                                                placeholder="0.00%"
                                                className="h-8 pl-9 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-black text-center text-indigo-600 focus:bg-white inset-shadow-input"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-1 opacity-60">
                                        <div className="h-full flex items-end pb-1.5 italic text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                                            * Applied Variable Rate Protocol
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        </div>

                        {/* Maturity & Projection Block */}
                        <AnimatePresence mode="wait">
                            {formData.entryType !== 'SB' && (
                                <motion.div
                                    key="maturity-block"
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                                >
                                    <div className="bg-slate-900 px-4 py-1.5 flex items-center gap-2">
                                        <Clock size={12} className="text-indigo-400" />
                                        <span className="text-[9px] font-black text-white uppercase tracking-widest leading-none mt-0.5">Maturity & Growth Projection</span>
                                    </div>
                                    <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div className="space-y-1">
                                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Term Duration (Months)</label>
                                            <Input
                                                value={formData.period}
                                                onChange={(e) => updateField('period', e.target.value)}
                                                placeholder="Term..."
                                                className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold text-center inset-shadow-input"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Maturity Pivot Date</label>
                                            <DatePicker
                                                value={formData.maturityDate ? dayjs(formData.maturityDate) : null}
                                                onChange={(date) => updateField('maturityDate', date ? date.format('YYYY-MM-DD') : '')}
                                                className="w-full h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold"
                                                format="DD-MMM-YYYY"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Projected Maturity Value</label>
                                            <Input
                                                value={formData.maturityAmount}
                                                onChange={(e) => updateField('maturityAmount', e.target.value)}
                                                placeholder="0.00"
                                                className="h-8 bg-emerald-50/20 border-emerald-100 rounded-lg text-[11px] font-black text-emerald-600 text-right pr-3 inset-shadow-input"
                                            />
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Technical Directives Area */}
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.25 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                        >
                            <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                <FileText size={12} className="text-indigo-600" />
                                <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Administrative Remarks & Directives</span>
                            </div>
                            <div className="p-1">
                                <TextArea
                                    value={formData.remarks}
                                    onChange={(e) => updateField('remarks', e.target.value)}
                                    placeholder="Enter special technical instructions, operational memos, or system overrides..."
                                    rows={3}
                                    className="bg-white border-none text-[11px] font-bold p-3 resize-none focus:shadow-none inset-shadow-input rounded-lg"
                                />
                            </div>
                        </motion.div>

                    </div>
                </div>

                {/* Global Footer Metadata */}
                <div className="px-5 py-2 bg-white border-t border-slate-100 flex items-center justify-between opacity-60 shrink-0">
                    <div className="flex items-center gap-3">
                        <Building2 size={11} className="text-slate-400" />
                        <div className="flex items-center gap-3">
                            <span className="text-[10px] font-black text-slate-800 uppercase tracking-tight leading-none">Financial Recording Unit</span>
                            <div className="w-px h-3 bg-slate-200" />
                            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                Registry: {formData.entryType} Core Ledger
                            </span>
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-indigo-500 text-[8px] font-black uppercase tracking-widest">
                        <ShieldCheck size={12} /> Secure Entry Terminal
                    </div>
                </div>
            </div>

            <style>{`
        .inset-shadow-input {
          box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.05) !important;
        }
        
        .ant-input:focus, .ant-picker-focused {
          box-shadow: none !important;
        }

        .ant-picker {
           box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.05) !important;
        }
      `}</style>
        </ConfigProvider>
    );
};

export default FdRdSbEntryForm;
