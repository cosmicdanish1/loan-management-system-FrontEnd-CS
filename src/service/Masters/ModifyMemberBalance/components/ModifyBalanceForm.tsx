// components/ModifyBalanceForm.tsx

import React from 'react';
import { ConfigProvider, Select } from 'antd';
import {
    Activity, Building2, ChevronsLeft, ChevronLeft, ChevronRight,
    ChevronsRight, MoreHorizontal, RotateCcw, Save, ShieldCheck,
    Users, Wallet, X, PiggyBank, Coins, TrendingDown, AlertCircle,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useSelector } from 'react-redux';
import { RootState } from '../../../../store';
import type { MemberBalanceHookReturn, MemberBalanceData } from '../interfaces/interface';
import MemberLookupInput from '../../../../components/shared/MemberLookup/MemberLookupInput';

const { Option } = Select;

const ModifyBalanceForm: React.FC<MemberBalanceHookReturn> = ({
    formData, setFormData,
    wing, setWing, wings,
    memberNo, memberName,
    memberIndex, memberTotal,
    handleMemberSelect,
    navigateMember,
    save, reset,
}) => {
    const themeState = useSelector((state: RootState) => state.theme);

    const handleExit = () => {
        if ((window as any).electron?.ipcRenderer) {
            (window as any).electron.ipcRenderer.send('close-window');
        }
    };

    const field = (key: keyof MemberBalanceData) => ({
        value: formData[key],
        onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
            setFormData(prev => ({ ...prev, [key]: e.target.value })),
    });

    const InputField: React.FC<{
        label: string;
        fieldKey: keyof MemberBalanceData;
        accent?: string;
        placeholder?: string;
    }> = ({ label, fieldKey, accent = 'slate', placeholder = '0.00' }) => (
        <div className="space-y-1">
            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">{label}</label>
            <input
                type="number"
                {...field(fieldKey)}
                placeholder={placeholder}
                className={`w-full h-8 border rounded-lg px-3 text-[11px] font-bold text-right focus:outline-none transition-all bg-slate-50 border-slate-100 focus:bg-white focus:border-${accent}-400 text-slate-700`}
            />
        </div>
    );

    return (
        <ConfigProvider
            theme={{
                token: {
                    colorPrimary: themeState.accentColor,
                    borderRadius: themeState.cornerRadius,
                },
            }}
        >
            <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 overflow-hidden text-slate-900">

                {/* Header */}
                <div className="bg-slate-900 px-4 py-2 flex items-center justify-between z-10 shrink-0 shadow-lg">
                    <div className="flex items-center gap-2.5">
                        <div className="p-1.5 rounded-lg text-white shadow-lg" style={{ backgroundColor: themeState.accentColor }}>
                            <Activity size={16} />
                        </div>
                        <div>
                            <h1 className="text-[11px] font-black text-white tracking-tight leading-none uppercase">Modify Member Balance</h1>
                            <div className="flex items-center gap-1.5 mt-0.5 text-[7px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                <ShieldCheck size={8} className="text-indigo-400" /> Writes to fundsmaster
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button onClick={reset} className="h-7 px-3 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 active:scale-95 uppercase tracking-widest">
                            <RotateCcw size={12} /> Revert
                        </button>
                        <button onClick={save} className="h-7 px-4 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 active:scale-95 uppercase tracking-widest shadow-lg" style={{ backgroundColor: themeState.accentColor }}>
                            <Save size={12} /> Save
                        </button>
                        <div className="h-4 w-px bg-slate-700 mx-1" />
                        <button onClick={handleExit} className="h-7 px-3 bg-rose-600/10 hover:bg-rose-600 text-rose-500 hover:text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 active:scale-95 uppercase tracking-widest">
                            <X size={12} /> Exit
                        </button>
                    </div>
                </div>

                {/* Workspace */}
                <div className="flex-1 overflow-auto p-3 bg-slate-50">
                    <div className="max-w-5xl mx-auto space-y-3 pb-4">

                        {/* Wing + Member row */}
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col md:flex-row"
                        >
                            {/* Left accent */}
                            <div className="md:w-[12%] bg-slate-900 p-4 text-white flex flex-col justify-center items-start relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-3 opacity-5 pointer-events-none">
                                    <Users size={80} strokeWidth={1} />
                                </div>
                                <div className="bg-indigo-500/10 w-fit p-2 rounded-lg mb-2 border border-indigo-500/20 text-indigo-400 relative z-10">
                                    <Building2 size={16} />
                                </div>
                                <span className="text-[7px] font-black text-slate-400 uppercase tracking-[0.2em] relative z-10">Member Focus</span>
                            </div>

                            {/* Controls */}
                            <div className="flex-1 p-4 grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                                {/* Wing */}
                                <div className="space-y-1">
                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Select Wing</label>
                                    <Select
                                        value={wing || undefined}
                                        onChange={setWing}
                                        placeholder="Select Wing..."
                                        className="w-full h-8 mmb-select"
                                        allowClear
                                    >
                                        {wings.map(w => (
                                            <Option key={w.id} value={w.id}>{w.name}</Option>
                                        ))}
                                    </Select>
                                </div>

                                {/* Member lookup + navigation */}
                                <div className="md:col-span-2 space-y-1">
                                    <div className="flex items-center justify-between">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Member No</label>
                                        {memberTotal > 0 && (
                                            <span className="text-[9px] font-bold text-slate-400">
                                                {memberIndex > 0 ? `Member ${memberIndex} of ${memberTotal}` : `${memberTotal} members`}
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        {/* Nav buttons */}
                                        <div className="flex rounded-lg overflow-hidden border border-slate-200 shadow-sm shrink-0">
                                            <button onClick={() => navigateMember('first')} title="First" className="h-8 w-7 flex items-center justify-center bg-white hover:bg-slate-50 text-slate-400 hover:text-indigo-600 border-r border-slate-100 transition-all active:scale-95"><ChevronsLeft size={13} /></button>
                                            <button onClick={() => navigateMember('prev')} title="Previous" className="h-8 w-7 flex items-center justify-center bg-white hover:bg-slate-50 text-slate-400 hover:text-indigo-600 transition-all active:scale-95"><ChevronLeft size={13} /></button>
                                        </div>
                                        <div className="flex-1">
                                            <MemberLookupInput
                                                value={memberNo}
                                                onChange={handleMemberSelect}
                                                placeholder="Enter or search member..."
                                                showLookupButton={true}
                                                autoSearch={true}
                                            />
                                        </div>
                                        <div className="flex rounded-lg overflow-hidden border border-slate-200 shadow-sm shrink-0">
                                            <button onClick={() => navigateMember('next')} title="Next" className="h-8 w-7 flex items-center justify-center bg-white hover:bg-slate-50 text-slate-400 hover:text-indigo-600 border-r border-slate-100 transition-all active:scale-95"><ChevronRight size={13} /></button>
                                            <button onClick={() => navigateMember('last')} title="Last" className="h-8 w-7 flex items-center justify-center bg-white hover:bg-slate-50 text-slate-400 hover:text-indigo-600 border-r border-slate-100 transition-all active:scale-95"><ChevronsRight size={13} /></button>
                                            <button className="h-8 w-7 flex items-center justify-center bg-white hover:bg-slate-50 text-indigo-500 transition-all"><MoreHorizontal size={13} /></button>
                                        </div>
                                    </div>
                                    {memberName && (
                                        <div className="mt-1 flex items-center gap-1.5">
                                            <Users size={10} className="text-indigo-400" />
                                            <span className="text-[11px] font-black text-indigo-700">{memberName}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </motion.div>

                        {/* Balance grid — 3 columns */}
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.05 }}
                            className="grid grid-cols-1 md:grid-cols-3 gap-3"
                        >
                            {/* SHARES */}
                            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                                <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                    <PiggyBank size={12} className="text-purple-500" />
                                    <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Shares</span>
                                </div>
                                <div className="p-4 space-y-3">
                                    <InputField label="Opening Balance" fieldKey="shareOpBal" accent="purple" />
                                    <InputField label="Install / Contri Amount" fieldKey="shareAmt" accent="purple" />
                                </div>
                            </div>

                            {/* MONTHLY CONTRIBUTION */}
                            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                                <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                    <Coins size={12} className="text-blue-500" />
                                    <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Monthly Contribution</span>
                                </div>
                                <div className="p-4 space-y-3">
                                    <InputField label="Opening Balance" fieldKey="mdOpBal" accent="blue" />
                                    <InputField label="Install / Contri Amount" fieldKey="mdAmt" accent="blue" />
                                </div>
                            </div>

                            {/* COMPULSORY DEPOSIT */}
                            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                                <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                    <Wallet size={12} className="text-emerald-500" />
                                    <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Compulsory Deposit</span>
                                </div>
                                <div className="p-4 space-y-3">
                                    <InputField label="Opening Balance" fieldKey="cdOpBal" accent="emerald" />
                                    <InputField label="Install / Contri Amount" fieldKey="cdAmt" accent="emerald" />
                                    <InputField label="Loan Exec. Receipt" fieldKey="lnExecRec" accent="emerald" />
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-amber-500 uppercase tracking-widest ml-1 flex items-center gap-1">
                                            <AlertCircle size={8} /> Suspense Balance
                                        </label>
                                        <input
                                            type="number"
                                            {...field('suspBal')}
                                            placeholder="0.00"
                                            className="w-full h-8 border border-amber-200 bg-amber-50/30 rounded-lg px-3 text-[11px] font-bold text-right text-amber-700 focus:outline-none focus:border-amber-400 transition-all"
                                        />
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        {/* Loan section — 2 columns */}
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="grid grid-cols-1 md:grid-cols-2 gap-3"
                        >
                            {/* REGULAR LOAN */}
                            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                                <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                    <TrendingDown size={12} className="text-rose-500" />
                                    <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Regular Loan</span>
                                </div>
                                <div className="p-4 grid grid-cols-2 gap-3">
                                    <InputField label="Op Bal" fieldKey="rlnOpBal" accent="rose" />
                                    <InputField label="Inst Amt" fieldKey="rlnAmt" accent="rose" />
                                </div>
                            </div>

                            {/* EMERGENCY LOAN */}
                            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                                <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                    <TrendingDown size={12} className="text-orange-500" />
                                    <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Emergency Loan</span>
                                </div>
                                <div className="p-4 grid grid-cols-2 gap-3">
                                    <InputField label="Op Bal" fieldKey="elnOpBal" accent="orange" />
                                    <InputField label="Inst Amt" fieldKey="elnAmt" accent="orange" />
                                </div>
                            </div>
                        </motion.div>

                    </div>
                </div>

                {/* Footer */}
                <div className="px-5 py-2 bg-white border-t border-slate-100 flex items-center justify-between opacity-60 shrink-0">
                    <div className="flex items-center gap-3">
                        <Building2 size={11} className="text-slate-400" />
                        <span className="text-[10px] font-black text-slate-800 uppercase tracking-tight">Modify Member Balance</span>
                        {memberName && (
                            <>
                                <div className="w-px h-3 bg-slate-200" />
                                <span className="text-[8px] font-bold text-slate-400 uppercase tracking-[0.2em]">{memberName}</span>
                            </>
                        )}
                    </div>
                    <div className="flex items-center gap-1.5 text-indigo-500">
                        <ShieldCheck size={12} />
                        <span className="text-[8px] font-black uppercase tracking-widest">fundsmaster</span>
                    </div>
                </div>

            </div>

            <style>{`
        .mmb-select .ant-select-selector {
          background-color: #f8fafc !important;
          border: 1px solid #f1f5f9 !important;
          height: 32px !important;
          display: flex !important;
          align-items: center !important;
          border-radius: 8px !important;
          font-weight: 700 !important;
          font-size: 11px !important;
          color: #334155 !important;
          box-shadow: inset 0 2px 4px 0 rgba(0,0,0,0.05) !important;
        }
        .mmb-select.ant-select-focused .ant-select-selector {
          background-color: white !important;
          border-color: #6366f1 !important;
          box-shadow: none !important;
        }
        input[type=number]::-webkit-inner-spin-button,
        input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
        input[type=number] { -moz-appearance: textfield; }
      `}</style>
        </ConfigProvider>
    );
};

export default ModifyBalanceForm;
