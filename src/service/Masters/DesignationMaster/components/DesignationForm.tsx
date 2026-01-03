// components/DesignationForm.tsx

import React from 'react';
import {
    ConfigProvider,
    Input,
    Table
} from 'antd';
import {
    Briefcase,
    Hash,
    Save,
    RotateCcw,
    X,
    ShieldCheck,
    Building2,
    Activity,
    Layers,
    ChevronRight,
    TrendingUp,
    Search
} from 'lucide-react';
import { motion } from 'framer-motion';
import { DesignationHookReturn } from '../interfaces/interface';

const DesignationForm: React.FC<DesignationHookReturn> = ({
    formData,
    handleChange,
    handleSave,
    handleCancel,
    handleExit
}) => {

    const onExit = () => {
        if (window.electron?.ipcRenderer) {
            window.electron.ipcRenderer.send('close-window');
        } else {
            handleExit();
        }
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
                            <Briefcase size={16} />
                        </div>
                        <div>
                            <h1 className="text-[11px] font-black text-white tracking-tight leading-none uppercase">Designation Master</h1>
                            <div className="flex items-center gap-1.5 mt-0.5 text-[7px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                <ShieldCheck size={8} className="text-indigo-400" /> Organizational Logic Terminal
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button onClick={handleCancel} className="h-7 px-3 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
                            <RotateCcw size={12} /> Reset
                        </button>
                        <button onClick={handleSave} className="h-7 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest shadow-lg shadow-indigo-600/20">
                            <Save size={12} /> Commit Save
                        </button>
                        <div className="h-4 w-px bg-slate-700 mx-1" />
                        <button onClick={onExit} className="h-7 px-3 bg-rose-600/10 hover:bg-rose-600 text-rose-500 hover:text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
                            <X size={12} /> Exit
                        </button>
                    </div>
                </div>

                {/* Workspace */}
                <div className="flex-1 overflow-auto p-3 bg-slate-50/50 flex items-center justify-center">
                    <div className="w-full max-w-xl space-y-3">

                        {/* Entry Matrix */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-white border border-slate-200 rounded-2xl shadow-xl shadow-slate-200/50 overflow-hidden"
                        >
                            <div className="bg-slate-900 p-8 text-white flex flex-col justify-center items-center text-center relative overflow-hidden">
                                {/* Decorative element */}
                                <div className="absolute -right-4 -bottom-4 opacity-5 pointer-events-none">
                                    <Briefcase size={160} strokeWidth={1} />
                                </div>

                                <div className="bg-indigo-500/10 p-3 rounded-2xl mb-4 border border-indigo-500/20 text-indigo-400 relative z-10">
                                    <TrendingUp size={32} />
                                </div>
                                <h3 className="text-[12px] font-black uppercase tracking-[0.3em] text-white relative z-10">Hierarchy Designation Registry</h3>
                                <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-2 relative z-10 opacity-60">System Core Configuration Protocol</p>
                            </div>

                            <div className="p-8 space-y-6">
                                {/* Code & Level Strip */}
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-1.5">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Designation Code</label>
                                        <div className="relative group">
                                            <Hash size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors z-10" />
                                            <Input
                                                value={formData.code}
                                                onChange={(e) => handleChange("code", e.target.value)}
                                                placeholder="D-000"
                                                className="h-9 pl-10 bg-slate-50 border-slate-100 rounded-xl text-[12px] font-mono font-black text-indigo-600 focus:bg-white inset-shadow-input"
                                                suffix={<Search size={14} className="text-slate-300 hover:text-indigo-500 cursor-pointer transition-colors" />}
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Hierarchical Level</label>
                                        <div className="relative group">
                                            <Layers size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                                            <Input
                                                value={formData.level}
                                                onChange={(e) => handleChange("level", e.target.value)}
                                                placeholder="LVL-0"
                                                className="h-9 pl-10 bg-slate-50 border-slate-100 rounded-xl text-[12px] font-black text-slate-700 focus:bg-white inset-shadow-input"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Name Input */}
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Official Designation Name</label>
                                    <div className="relative group">
                                        <Briefcase size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                                        <Input
                                            value={formData.name}
                                            onChange={(e) => handleChange("name", e.target.value)}
                                            placeholder="e.g. Senior Executive Officer"
                                            className="h-9 pl-10 bg-slate-50 border-slate-100 rounded-xl text-[12px] font-bold text-slate-700 focus:bg-white inset-shadow-input"
                                        />
                                    </div>
                                </div>

                                {/* Operational Note */}
                                <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-100 flex items-start gap-3 mt-4">
                                    <Activity size={16} className="text-indigo-500 mt-0.5" />
                                    <p className="text-[9px] font-bold text-indigo-600 leading-relaxed uppercase tracking-tight">
                                        Note: Designations are used globally across the payroll and administrative modules. Ensure hierarchical levels follow the established authority matrix.
                                    </p>
                                </div>
                            </div>
                        </motion.div>

                    </div>
                </div>

                {/* Global System Footer */}
                <div className="px-5 py-2 bg-white border-t border-slate-100 flex items-center justify-between opacity-60 shrink-0">
                    <div className="flex items-center gap-3">
                        <Building2 size={11} className="text-slate-400" />
                        <div className="flex items-center gap-3">
                            <span className="text-[10px] font-black text-slate-800 uppercase tracking-tight leading-none">Organizational Master</span>
                            <div className="w-px h-3 bg-slate-200" />
                            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none italic">Auth Level: System Admin</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-indigo-500 text-[8px] font-black uppercase tracking-widest">
                        <ShieldCheck size={12} /> Protocol Secured
                    </div>
                </div>
            </div>

            <style>{`
        .inset-shadow-input {
          box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.05) !important;
        }
        
        .ant-input:focus {
          box-shadow: none !important;
        }
      `}</style>
        </ConfigProvider>
    );
};

export default DesignationForm;
