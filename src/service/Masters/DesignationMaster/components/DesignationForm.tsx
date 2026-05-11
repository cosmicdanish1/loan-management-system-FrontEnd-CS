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
                    borderRadius: 6,
                },
            }}
        >
            <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 overflow-hidden text-slate-900">

                {/* Ultra-Compact Header */}
                <div className="bg-gradient-to-r from-slate-900 via-indigo-900 to-slate-900 px-2 py-1 flex items-center justify-between z-10 shrink-0 shadow-lg">
                    <div className="flex items-center gap-1.5">
                        <div className="bg-indigo-600 p-1 rounded text-white shadow-lg shadow-indigo-600/20">
                            <Briefcase size={12} />
                        </div>
                        <div>
                            <h1 className="text-[9px] font-black text-white tracking-tight leading-none uppercase">Designation Master</h1>
                            <div className="flex items-center gap-1 mt-0.5 text-[6px] font-black text-slate-400 uppercase tracking-wider leading-none">
                                <ShieldCheck size={7} className="text-indigo-400" /> Organizational Logic Terminal
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                        <button onClick={handleCancel} className="h-5 px-2 bg-white/5 hover:bg-white/10 text-white rounded text-[7px] font-black transition-all flex items-center gap-1 transform active:scale-95 uppercase tracking-wider">
                            <RotateCcw size={10} /> Reset
                        </button>
                        <button onClick={handleSave} className="h-5 px-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-[7px] font-black transition-all flex items-center gap-1 transform active:scale-95 uppercase tracking-wider shadow-lg shadow-indigo-600/20">
                            <Save size={10} /> Save
                        </button>
                        <div className="h-3 w-px bg-slate-700 mx-0.5" />
                        <button onClick={onExit} className="h-5 px-2 bg-rose-600/10 hover:bg-rose-600 text-rose-500 hover:text-white rounded text-[7px] font-black transition-all flex items-center gap-1 transform active:scale-95 uppercase tracking-wider">
                            <X size={10} /> Exit
                        </button>
                    </div>
                </div>

                {/* Ultra-Compact Workspace */}
                <div className="flex-1 overflow-auto p-1.5 bg-slate-50/50 flex items-center justify-center">
                    <div className="w-full max-w-xl">

                        {/* Ultra-Compact Entry Card */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-white border-2 border-slate-200 rounded-lg shadow-sm overflow-hidden"
                        >
                            <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-2 py-0.5 border-b-2 border-slate-200 flex items-center gap-1.5">
                                <TrendingUp size={11} className="text-slate-600" />
                                <h3 className="text-[7px] font-black text-slate-700 uppercase tracking-wider">Hierarchy Designation Registry</h3>
                            </div>

                            <div className="p-1.5 space-y-1.5">
                                {/* Code & Level Strip */}
                                <div className="grid grid-cols-2 gap-1.5">
                                    <div className="space-y-0.5">
                                        <label className="text-[7px] font-black text-slate-600 uppercase tracking-wider ml-0.5">Designation Code</label>
                                        <div className="relative group">
                                            <Hash size={10} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-slate-600 transition-colors z-10" />
                                            <Input
                                                value={formData.code}
                                                onChange={(e) => handleChange("code", e.target.value)}
                                                placeholder="D-000"
                                                className="h-6 pl-7 pr-7 bg-white border-2 border-slate-300 rounded text-[9px] font-mono font-black text-slate-900 focus:bg-white focus:border-slate-400"
                                                suffix={<Search size={9} className="text-slate-400 hover:text-slate-600 cursor-pointer transition-colors" />}
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-0.5">
                                        <label className="text-[7px] font-black text-slate-600 uppercase tracking-wider ml-0.5">Hierarchical Level</label>
                                        <div className="relative group">
                                            <Layers size={10} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-slate-600 transition-colors" />
                                            <Input
                                                value={formData.level}
                                                onChange={(e) => handleChange("level", e.target.value)}
                                                placeholder="LVL-0"
                                                className="h-6 pl-7 bg-white border-2 border-slate-300 rounded text-[9px] font-black text-slate-900 focus:bg-white focus:border-slate-400"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Name Input */}
                                <div className="space-y-0.5">
                                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wider ml-0.5">Official Designation Name</label>
                                    <div className="relative group">
                                        <Briefcase size={10} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-slate-600 transition-colors" />
                                        <Input
                                            value={formData.name}
                                            onChange={(e) => handleChange("name", e.target.value)}
                                            placeholder="e.g. Senior Executive Officer"
                                            className="h-6 pl-7 bg-white border-2 border-slate-300 rounded text-[9px] font-black text-slate-900 focus:bg-white focus:border-slate-400"
                                        />
                                    </div>
                                </div>

                                {/* Operational Note */}
                                <div className="bg-slate-50 p-1.5 rounded border-2 border-slate-200 flex items-start gap-1.5 mt-1">
                                    <Activity size={10} className="text-slate-600 mt-0.5 shrink-0" />
                                    <p className="text-[7px] font-black text-slate-700 leading-relaxed uppercase tracking-tight">
                                        Note: Designations are used globally across the payroll and administrative modules. Ensure hierarchical levels follow the established authority matrix.
                                    </p>
                                </div>
                            </div>
                        </motion.div>

                    </div>
                </div>

                {/* Ultra-Compact Footer */}
                <div className="px-2 py-0.5 bg-white border-t-2 border-slate-200 flex items-center justify-between opacity-60 shrink-0">
                    <div className="flex items-center gap-2">
                        <Building2 size={9} className="text-slate-400" />
                        <div className="flex items-center gap-2">
                            <span className="text-[8px] font-black text-slate-800 uppercase tracking-tight leading-none">Organizational Master</span>
                            <div className="w-px h-2.5 bg-slate-200" />
                            <span className="text-[6px] font-black text-slate-400 uppercase tracking-wider leading-none italic">Auth Level: System Admin</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-1 text-slate-600 text-[6px] font-black uppercase tracking-wider">
                        <ShieldCheck size={9} /> Protocol Secured
                    </div>
                </div>
            </div>

            <style>{`
        .ant-input:focus {
          box-shadow: none !important;
          outline: none !important;
        }

        .ant-input::placeholder {
          color: #cbd5e1 !important;
          font-size: 8px !important;
        }
      `}</style>
        </ConfigProvider>
    );
};

export default DesignationForm;
