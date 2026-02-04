// components/ChangeMemberOfficeForm.tsx

import React from 'react';
import {
    ConfigProvider,
    Select,
    Input,
    Button,
    Badge
} from 'antd';
import {
    ArrowRightLeft,
    RotateCcw,
    UserCheck,
    X,
    ShieldCheck,
    Building2,
    CalendarDays,
    User,
    MapPin,
    ArrowRight,
    Briefcase
} from 'lucide-react';
import { motion } from 'framer-motion';
import { ChangeMemberOfficeHookReturn } from '../interface/ChangeMemberOfficeInterfaces';

const { Option } = Select;

const ChangeMemberOfficeForm: React.FC<ChangeMemberOfficeHookReturn> = ({
    formData,
    updateField,
    handleTransfer,
    handleCancel,
    handleExit,
    isProcessing,
}) => {

    return (
        <ConfigProvider
            theme={{
                token: {
                    colorPrimary: '#0891b2', // Cyan-600 primary
                    borderRadius: 8,
                },
            }}
        >
            <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-cyan-100 overflow-hidden text-slate-900">

                {/* Compact Admin Header */}
                <div className="bg-slate-900 px-4 py-2 flex items-center justify-between z-10 shrink-0 shadow-lg border-b border-white/5">
                    <div className="flex items-center gap-2.5">
                        <div className="bg-cyan-600 p-1.5 rounded-lg text-white shadow-lg shadow-cyan-600/20">
                            <ArrowRightLeft size={16} />
                        </div>
                        <div>
                            <h1 className="text-[11px] font-black text-white tracking-tight leading-none uppercase">Member Transfer</h1>
                            <div className="flex items-center gap-1.5 mt-0.5 text-[7px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                <ShieldCheck size={8} className="text-cyan-400" /> Administrative Action
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button onClick={handleCancel} className="h-7 px-3 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
                            <RotateCcw size={12} /> Reset
                        </button>
                        <button
                            onClick={handleTransfer}
                            disabled={isProcessing}
                            className={`h-7 px-4 rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest shadow-lg 
                    ${isProcessing
                                    ? 'bg-slate-700 text-slate-400 cursor-wait'
                                    : 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-cyan-600/20 animate-pulse'}`}
                        >
                            <UserCheck size={12} /> {isProcessing ? 'Processing...' : 'Execute Transfer'}
                        </button>
                        <div className="h-4 w-px bg-slate-700 mx-1" />
                        <button onClick={handleExit} className="h-7 px-3 bg-rose-600/10 hover:bg-rose-600 text-rose-500 hover:text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
                            <X size={12} /> Exit
                        </button>
                    </div>
                </div>

                {/* Workspace */}
                <div className="flex-1 overflow-auto p-3 bg-slate-50/50 flex items-center justify-center">

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="w-full max-w-3xl bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden"
                    >
                        {/* Status Bar */}
                        <div className="bg-slate-50 px-6 py-2 border-b border-slate-100 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <CalendarDays size={14} className="text-cyan-600" />
                                <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Effective Period</span>
                            </div>
                            <div className="flex gap-2">
                                <Select value={formData.month} onChange={(v) => updateField('month', v)} className="w-20 font-bold" size="small" bordered={false}>
                                    {['APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC', 'JAN', 'FEB', 'MAR'].map(m => <Option key={m} value={m}>{m}</Option>)}
                                </Select>
                                <Select value={formData.year} onChange={(v) => updateField('year', v)} className="w-16 font-bold" size="small" bordered={false}>
                                    {['2025', '2026'].map(y => <Option key={y} value={y}>{y}</Option>)}
                                </Select>
                            </div>
                        </div>

                        <div className="p-5 relative">
                            {/* Visual Connector Line */}
                            <div className="absolute top-1/2 left-6 right-6 h-0.5 bg-slate-100 -z-10 transform -translate-y-1/2" />

                            <div className="grid grid-cols-3 gap-3 items-center">

                                {/* Source Node */}
                                <div className="space-y-3">
                                    <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400 mx-auto shadow-inner">
                                        <User size={16} />
                                    </div>
                                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-2 shadow-sm">
                                        <div className="text-center border-b border-slate-200 pb-1.5 mb-1.5">
                                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Source Entity</span>
                                        </div>
                                        <div className="space-y-0.5">
                                            <label className="text-[8px] font-bold text-slate-500 ml-1">MEMBER ID</label>
                                            <Input
                                                value={formData.memberNo}
                                                onChange={(e) => updateField('memberNo', e.target.value)}
                                                className="font-black text-center h-7 text-[11px]"
                                                placeholder="MB-0000"
                                            />
                                        </div>
                                        <div className="space-y-0.5">
                                            <label className="text-[8px] font-bold text-slate-500 ml-1">CURRENT BRANCH</label>
                                            <Input
                                                value={formData.currentBranchNo}
                                                onChange={(e) => updateField('currentBranchNo', e.target.value)}
                                                className="font-bold text-center text-slate-500 bg-slate-100 h-7 text-[11px]"
                                                placeholder="Auto-filled"
                                                readOnly
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Transition Node */}
                                <div className="flex flex-col items-center justify-center space-y-1">
                                    <div className="w-8 h-8 bg-cyan-50 rounded-full flex items-center justify-center text-cyan-500 animate-pulse border border-cyan-100">
                                        <ArrowRight size={14} />
                                    </div>
                                    <span className="text-[8px] font-black text-cyan-600 uppercase tracking-widest bg-cyan-50 px-1.5 py-0.5 rounded">
                                        Transfer
                                    </span>
                                </div>

                                {/* Destination Node */}
                                <div className="space-y-3">
                                    <div className="w-8 h-8 bg-cyan-100 rounded-lg flex items-center justify-center text-cyan-600 mx-auto shadow-inner">
                                        <Building2 size={16} />
                                    </div>
                                    <div className="bg-white p-3 rounded-lg border-2 border-cyan-100 space-y-2 shadow-md relative overflow-hidden">
                                        <div className="absolute top-0 right-0 w-8 h-8 bg-cyan-50 rounded-bl-3xl -mr-2 -mt-2 z-0" />

                                        <div className="text-center border-b border-cyan-100 pb-1.5 mb-1.5 relative z-10">
                                            <span className="text-[9px] font-black text-cyan-600 uppercase tracking-widest">New Designation</span>
                                        </div>

                                        <div className="space-y-0.5 relative z-10">
                                            <label className="text-[8px] font-bold text-slate-500 ml-1">TARGET BRANCH</label>
                                            <Select
                                                value={formData.newBranchNo}
                                                onChange={(v) => updateField('newBranchNo', v)}
                                                className="w-full font-bold custom-select-hero"
                                                placeholder="Select Destination"
                                                listHeight={200}
                                                size="small"
                                            >
                                                <Option value="BR-001">Main Head Office (001)</Option>
                                                <Option value="BR-002">North Regional (002)</Option>
                                                <Option value="BR-003">South Regional (003)</Option>
                                                <Option value="BR-004">East Wing (004)</Option>
                                                <Option value="BR-005">West Wing (005)</Option>
                                            </Select>
                                        </div>
                                    </div>
                                </div>

                            </div>
                        </div>

                        {/* Footer Info */}
                        <div className="bg-slate-50 px-6 py-2 border-t border-slate-100 flex items-center justify-between">
                            <div className="flex items-center gap-2 text-slate-400">
                                <Briefcase size={14} />
                                <span className="text-[10px] font-bold uppercase tracking-wide">Ready to Re-assign</span>
                            </div>
                            <Badge color="cyan" text={<span className="text-[10px] font-bold text-slate-500">System Validated</span>} />
                        </div>

                    </motion.div>

                </div>

                {/* Global Footer Metadata */}
                <div className="px-5 py-2 bg-white border-t border-slate-100 flex items-center justify-between opacity-60 shrink-0">
                    <div className="flex items-center gap-3">
                        <Building2 size={11} className="text-slate-400" />
                        <div className="flex items-center gap-3">
                            <span className="text-[10px] font-black text-slate-800 uppercase tracking-tight leading-none">HR & Admin</span>
                            <div className="w-px h-3 bg-slate-200" />
                            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                Mode: EDIT-WRITE
                            </span>
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-cyan-600 text-[8px] font-black uppercase tracking-widest">
                        <ShieldCheck size={12} /> Logged Action
                    </div>
                </div>

            </div>

            <style>{`
        .custom-select-hero .ant-select-selector {
           height: 32px !important;
           padding: 0 8px !important;
           display: flex !important;
           align-items: center !important;
           font-weight: 700 !important;
           border: 1px solid #cffafe !important;
           background-color: #ecfeff !important;
           color: #0e7490 !important;
           font-size: 11px !important;
        }
        .custom-select-hero .ant-select-selector:hover {
           border-color: #06b6d4 !important;
        }
      `}</style>
        </ConfigProvider>
    );
};

export default ChangeMemberOfficeForm;
