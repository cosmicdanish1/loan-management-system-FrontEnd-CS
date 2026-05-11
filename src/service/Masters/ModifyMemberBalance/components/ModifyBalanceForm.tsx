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
        <div className="space-y-0.5">
            <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">{label}</label>
            <input
                type="number"
                {...field(fieldKey)}
                placeholder={placeholder}
                className="w-full h-6 border-2 border-slate-300 rounded px-2 text-[9px] font-black text-right focus:outline-none transition-all bg-slate-50 focus:bg-white focus:border-indigo-500 text-slate-700"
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

                {/* Ultra-Compact Header */}
                <div className="bg-gradient-to-r from-slate-900 via-indigo-900 to-slate-900 px-2 py-1 flex items-center justify-between z-10 shrink-0 shadow-lg border-b-2 border-indigo-600">
                    <div className="flex items-center gap-1.5">
                        <div className="p-1 rounded border border-indigo-400 text-white shadow-lg" style={{ backgroundColor: themeState.accentColor }}>
                            <Activity size={12} />
                        </div>
                        <div>
                            <h1 className="text-[9px] font-black text-white tracking-wide leading-none uppercase">Modify Member Balance</h1>
                            <div className="flex items-center gap-1 mt-0.5 text-[6px] font-black text-indigo-300 uppercase tracking-wide leading-none">
                                <ShieldCheck size={7} className="text-indigo-400" /> fundsmaster
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-1">
                        <button onClick={reset} className="h-5 px-2 bg-white/10 hover:bg-white/20 text-white rounded text-[7px] font-black transition-all flex items-center gap-1 active:scale-95 uppercase tracking-wide border border-white/20">
                            <RotateCcw size={10} /> Revert
                        </button>
                        <button onClick={save} className="h-5 px-2 text-white rounded text-[7px] font-black transition-all flex items-center gap-1 active:scale-95 uppercase tracking-wide shadow-lg border border-indigo-400" style={{ backgroundColor: themeState.accentColor }}>
                            <Save size={10} /> Save
                        </button>
                        <div className="h-3 w-px bg-slate-700" />
                        <button onClick={handleExit} className="h-5 px-2 bg-rose-600/20 hover:bg-rose-600 text-rose-400 hover:text-white rounded text-[7px] font-black transition-all flex items-center gap-1 active:scale-95 uppercase tracking-wide border border-rose-500/30">
                            <X size={10} /> Exit
                        </button>
                    </div>
                </div>

                {/* Workspace - Ultra-Compact */}
                <div className="flex-1 overflow-auto p-1.5 bg-slate-50">
                    <div className="max-w-5xl mx-auto space-y-1.5 pb-2">

                        {/* Wing + Member row - Ultra-Compact */}
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white border-2 border-slate-200 rounded shadow-sm overflow-hidden flex flex-col md:flex-row"
                        >
                            {/* Left accent */}
                            <div className="md:w-1/6 bg-gradient-to-br from-slate-900 to-indigo-900 p-2 text-white flex flex-col justify-center items-center text-center relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-2 opacity-5 pointer-events-none">
                                    <Users size={60} strokeWidth={1} />
                                </div>
                                <div className="bg-indigo-500/20 w-fit p-1.5 rounded border border-indigo-400/30 text-indigo-300 relative z-10 mb-1">
                                    <Building2 size={16} />
                                </div>
                                <span className="text-[6px] font-black text-slate-400 uppercase tracking-wide relative z-10">Member</span>
                            </div>

                            {/* Controls */}
                            <div className="flex-1 p-1.5 grid grid-cols-1 md:grid-cols-3 gap-1.5 items-end">
                                {/* Wing */}
                                <div className="space-y-0.5">
                                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Select Wing</label>
                                    <Select
                                        value={wing || undefined}
                                        onChange={setWing}
                                        placeholder="Select Wing..."
                                        className="w-full h-6 ultra-compact-mmb-select"
                                        allowClear
                                    >
                                        {wings.map(w => (
                                            <Option key={w.id} value={w.id}>{w.name}</Option>
                                        ))}
                                    </Select>
                                </div>

                                {/* Member lookup + navigation */}
                                <div className="md:col-span-2 space-y-0.5">
                                    <div className="flex items-center justify-between">
                                        <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Member No</label>
                                        {memberTotal > 0 && (
                                            <span className="text-[6px] font-black text-slate-500">
                                                {memberIndex > 0 ? `${memberIndex}/${memberTotal}` : `${memberTotal}`}
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-1">
                                        {/* Nav buttons */}
                                        <div className="flex rounded overflow-hidden border-2 border-slate-200 shadow-sm shrink-0">
                                            <button onClick={() => navigateMember('first')} title="First" className="h-6 w-6 flex items-center justify-center bg-white hover:bg-slate-50 text-slate-400 hover:text-indigo-600 border-r-2 border-slate-200 transition-all active:scale-95"><ChevronsLeft size={11} /></button>
                                            <button onClick={() => navigateMember('prev')} title="Previous" className="h-6 w-6 flex items-center justify-center bg-white hover:bg-slate-50 text-slate-400 hover:text-indigo-600 transition-all active:scale-95"><ChevronLeft size={11} /></button>
                                        </div>
                                        <div className="flex-1">
                                            <MemberLookupInput
                                                value={memberNo}
                                                onChange={handleMemberSelect}
                                                placeholder="Enter or search..."
                                                showLookupButton={true}
                                                autoSearch={true}
                                            />
                                        </div>
                                        <div className="flex rounded overflow-hidden border-2 border-slate-200 shadow-sm shrink-0">
                                            <button onClick={() => navigateMember('next')} title="Next" className="h-6 w-6 flex items-center justify-center bg-white hover:bg-slate-50 text-slate-400 hover:text-indigo-600 border-r-2 border-slate-200 transition-all active:scale-95"><ChevronRight size={11} /></button>
                                            <button onClick={() => navigateMember('last')} title="Last" className="h-6 w-6 flex items-center justify-center bg-white hover:bg-slate-50 text-slate-400 hover:text-indigo-600 border-r-2 border-slate-200 transition-all active:scale-95"><ChevronsRight size={11} /></button>
                                            <button className="h-6 w-6 flex items-center justify-center bg-white hover:bg-slate-50 text-indigo-500 transition-all"><MoreHorizontal size={11} /></button>
                                        </div>
                                    </div>
                                    {memberName && (
                                        <div className="mt-0.5 flex items-center gap-1">
                                            <Users size={9} className="text-indigo-400" />
                                            <span className="text-[9px] font-black text-indigo-700">{memberName}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </motion.div>

                        {/* Balance grid — 3 columns - Ultra-Compact */}
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.05 }}
                            className="grid grid-cols-1 md:grid-cols-3 gap-1.5"
                        >
                            {/* SHARES */}
                            <div className="bg-white border-2 border-slate-200 rounded shadow-sm overflow-hidden">
                                <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-2 py-0.5 border-b-2 border-slate-200 flex items-center gap-1">
                                    <PiggyBank size={11} className="text-slate-600" />
                                    <span className="text-[7px] font-black text-slate-900 uppercase tracking-wide">Shares</span>
                                </div>
                                <div className="p-1.5 space-y-1.5">
                                    <InputField label="Opening Balance" fieldKey="shareOpBal" />
                                    <InputField label="Install / Contri" fieldKey="shareAmt" />
                                </div>
                            </div>

                            {/* MONTHLY CONTRIBUTION */}
                            <div className="bg-white border-2 border-slate-200 rounded shadow-sm overflow-hidden">
                                <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-2 py-0.5 border-b-2 border-slate-200 flex items-center gap-1">
                                    <Coins size={11} className="text-slate-600" />
                                    <span className="text-[7px] font-black text-slate-900 uppercase tracking-wide">Monthly Contrib</span>
                                </div>
                                <div className="p-1.5 space-y-1.5">
                                    <InputField label="Opening Balance" fieldKey="mdOpBal" />
                                    <InputField label="Install / Contri" fieldKey="mdAmt" />
                                </div>
                            </div>

                            {/* COMPULSORY DEPOSIT */}
                            <div className="bg-white border-2 border-slate-200 rounded shadow-sm overflow-hidden">
                                <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-2 py-0.5 border-b-2 border-slate-200 flex items-center gap-1">
                                    <Wallet size={11} className="text-slate-600" />
                                    <span className="text-[7px] font-black text-slate-900 uppercase tracking-wide">Compulsory Dep</span>
                                </div>
                                <div className="p-1.5 space-y-1.5">
                                    <InputField label="Opening Balance" fieldKey="cdOpBal" />
                                    <InputField label="Install / Contri" fieldKey="cdAmt" />
                                    <InputField label="Loan Exec. Receipt" fieldKey="lnExecRec" />
                                    <div className="space-y-0.5">
                                        <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5 flex items-center gap-0.5">
                                            <AlertCircle size={7} /> Suspense Bal
                                        </label>
                                        <input
                                            type="number"
                                            {...field('suspBal')}
                                            placeholder="0.00"
                                            className="w-full h-6 border-2 border-slate-300 bg-slate-50 rounded px-2 text-[9px] font-black text-right text-slate-700 focus:outline-none focus:border-indigo-500 transition-all focus:bg-white"
                                        />
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        {/* Loan section — 2 columns - Ultra-Compact */}
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="grid grid-cols-1 md:grid-cols-2 gap-1.5"
                        >
                            {/* REGULAR LOAN */}
                            <div className="bg-white border-2 border-slate-200 rounded shadow-sm overflow-hidden">
                                <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-2 py-0.5 border-b-2 border-slate-200 flex items-center gap-1">
                                    <TrendingDown size={11} className="text-slate-600" />
                                    <span className="text-[7px] font-black text-slate-900 uppercase tracking-wide">Regular Loan</span>
                                </div>
                                <div className="p-1.5 grid grid-cols-2 gap-1.5">
                                    <InputField label="Op Bal" fieldKey="rlnOpBal" />
                                    <InputField label="Inst Amt" fieldKey="rlnAmt" />
                                </div>
                            </div>

                            {/* EMERGENCY LOAN */}
                            <div className="bg-white border-2 border-slate-200 rounded shadow-sm overflow-hidden">
                                <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-2 py-0.5 border-b-2 border-slate-200 flex items-center gap-1">
                                    <TrendingDown size={11} className="text-slate-600" />
                                    <span className="text-[7px] font-black text-slate-900 uppercase tracking-wide">Emergency Loan</span>
                                </div>
                                <div className="p-1.5 grid grid-cols-2 gap-1.5">
                                    <InputField label="Op Bal" fieldKey="elnOpBal" />
                                    <InputField label="Inst Amt" fieldKey="elnAmt" />
                                </div>
                            </div>
                        </motion.div>

                    </div>
                </div>

                {/* Compact Footer */}
                <div className="px-2 py-0.5 bg-white border-t-2 border-slate-200 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-1.5">
                        <Building2 size={9} className="text-slate-400" />
                        <span className="text-[8px] font-black text-slate-700 uppercase tracking-tight">Modify Balance</span>
                        {memberName && (
                            <>
                                <div className="w-px h-2 bg-slate-300" />
                                <span className="text-[6px] font-black text-slate-500">{memberName}</span>
                            </>
                        )}
                    </div>
                    <div className="flex items-center gap-1 text-indigo-600">
                        <ShieldCheck size={9} />
                        <span className="text-[6px] font-black uppercase tracking-wide">fundsmaster</span>
                    </div>
                </div>

            </div>

            <style>{`
        /* Ultra-Compact Select Styles */
        .ultra-compact-mmb-select .ant-select-selector {
          background-color: #f8fafc !important;
          border: 2px solid #cbd5e1 !important;
          height: 24px !important;
          display: flex !important;
          align-items: center !important;
          border-radius: 4px !important;
          font-weight: 900 !important;
          font-size: 9px !important;
          color: #0f172a !important;
          box-shadow: inset 0 1px 2px 0 rgba(0,0,0,0.05) !important;
          padding: 0 6px !important;
        }
        
        .ultra-compact-mmb-select.ant-select-focused .ant-select-selector {
          background-color: white !important;
          border: 2px solid #6366f1 !important;
          box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.1) !important;
        }
        
        .ultra-compact-mmb-select .ant-select-selection-item {
          line-height: 20px !important;
          font-weight: 900 !important;
        }
        
        .ultra-compact-mmb-select .ant-select-arrow {
          font-size: 10px !important;
        }
        
        .ultra-compact-mmb-select .ant-select-selection-placeholder {
          font-size: 8px !important;
          font-weight: 700 !important;
        }

        input[type=number]::-webkit-inner-spin-button,
        input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
        input[type=number] { -moz-appearance: textfield; }
      `}</style>
        </ConfigProvider>
    );
};

export default ModifyBalanceForm;
