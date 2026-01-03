// components/GenerateForm.tsx

import React from 'react';
import {
    ConfigProvider,
    Select,
    Button,
    Card as AntCard
} from 'antd';
import {
    Network,
    CalendarDays,
    MapPin,
    Building,
    RotateCcw,
    Zap,
    X,
    ShieldCheck,
    Building2,
    ServerCog
} from 'lucide-react';
import { motion } from 'framer-motion';
import { GenerateHookReturn } from '../interface/GenerateInterfaces';

const { Option } = Select;

const GenerateForm: React.FC<GenerateHookReturn> = ({
    formData,
    updateField,
    resetForm,
    generateDemand,
    handleExit,
}) => {

    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const years = Array.from({ length: 6 }, (_, i) => (2025 + i).toString());

    return (
        <ConfigProvider
            theme={{
                token: {
                    colorPrimary: '#8b5cf6', // Violet primary
                    borderRadius: 8,
                },
            }}
        >
            <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-purple-100 overflow-hidden text-slate-900">

                {/* Compact Admin Header */}
                <div className="bg-slate-900 px-4 py-2 flex items-center justify-between z-10 shrink-0 shadow-lg border-b border-white/5">
                    <div className="flex items-center gap-2.5">
                        <div className="bg-purple-500 p-1.5 rounded-lg text-white shadow-lg shadow-purple-500/20">
                            <ServerCog size={16} />
                        </div>
                        <div>
                            <h1 className="text-[11px] font-black text-white tracking-tight leading-none uppercase">Demand Generator</h1>
                            <div className="flex items-center gap-1.5 mt-0.5 text-[7px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                <ShieldCheck size={8} className="text-purple-400" /> Automated Processing
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button onClick={resetForm} className="h-7 px-3 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
                            <RotateCcw size={12} /> Reset
                        </button>
                        <button onClick={generateDemand} className="h-7 px-4 bg-purple-500 hover:bg-purple-600 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest shadow-lg shadow-purple-500/20 animate-pulse">
                            <Zap size={12} /> Run Process
                        </button>
                        <div className="h-4 w-px bg-slate-700 mx-1" />
                        <button onClick={handleExit} className="h-7 px-3 bg-rose-600/10 hover:bg-rose-600 text-rose-500 hover:text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
                            <X size={12} /> Exit
                        </button>
                    </div>
                </div>

                {/* Workspace */}
                <div className="flex-1 overflow-auto p-3 bg-slate-50/50 flex flex-col items-center justify-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="w-full max-w-2xl bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden"
                    >
                        <div className="bg-slate-50 px-6 py-3 border-b border-slate-100 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Network size={16} className="text-purple-600" />
                                <span className="text-[11px] font-black text-slate-700 uppercase tracking-widest">Processing Parameters</span>
                            </div>
                            <div className="px-2 py-0.5 bg-purple-50 border border-purple-100 rounded text-[9px] font-bold text-purple-700 tracking-wide uppercase">
                                Step 1 of 1
                            </div>
                        </div>

                        <div className="p-8 space-y-8">
                            {/* Target Period */}
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                                    <CalendarDays size={12} /> Target Period
                                </label>
                                <div className="grid grid-cols-2 gap-4">
                                    <Select
                                        value={formData.month}
                                        onChange={(v) => updateField('month', v)}
                                        className="w-full h-11 custom-select-hero"
                                        placeholder="Select Month"
                                    >
                                        {months.map(m => (
                                            <Option key={m} value={m}>{m}</Option>
                                        ))}
                                    </Select>
                                    <Select
                                        value={formData.year}
                                        onChange={(v) => updateField('year', v)}
                                        className="w-full h-11 custom-select-hero"
                                        placeholder="Select Year"
                                    >
                                        {years.map(y => (
                                            <Option key={y} value={y}>{y}</Option>
                                        ))}
                                    </Select>
                                </div>
                            </div>

                            <div className="h-px bg-slate-100 w-full" />

                            {/* Organization Scope */}
                            <div className="space-y-6">
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                                        <Building size={12} /> Administrative Unit
                                    </label>
                                    <Select
                                        value={formData.divisionRO}
                                        onChange={(v) => updateField('divisionRO', v)}
                                        className="w-full h-11 custom-select-hero"
                                        placeholder="Select Division / Regional Office"
                                    >
                                        <Option value="DIV-001">Central Division (DIV-001)</Option>
                                        <Option value="RO-NORTH">North Region Office (RO-NORTH)</Option>
                                    </Select>
                                </div>

                                <div className="grid grid-cols-2 gap-6 relative">
                                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10 bg-white p-1 rounded-full border border-slate-200 text-slate-300">
                                        <Network size={14} />
                                    </div>

                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                                            <MapPin size={12} /> Origin Branch
                                        </label>
                                        <Select
                                            value={formData.from}
                                            onChange={(v) => updateField('from', v)}
                                            className="w-full h-10 custom-select-premium"
                                            placeholder="Select Start Point"
                                        >
                                            <Option value="BR-001">Main Branch (001)</Option>
                                            <Option value="BR-002">City Center (002)</Option>
                                        </Select>
                                    </div>

                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                                            <MapPin size={12} /> Destination Branch
                                        </label>
                                        <Select
                                            value={formData.to}
                                            onChange={(v) => updateField('to', v)}
                                            className="w-full h-10 custom-select-premium"
                                            placeholder="Select End Point"
                                        >
                                            <Option value="BR-099">West End (099)</Option>
                                            <Option value="BR-100">Airport Road (100)</Option>
                                        </Select>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-slate-50 px-6 py-3 border-t border-slate-100 flex items-center justify-between">
                            <div className="flex items-center gap-2 text-slate-400">
                                <ServerCog size={14} />
                                <span className="text-[10px] font-bold uppercase tracking-wide">Ready to process</span>
                            </div>
                            <div className="text-[10px] font-black text-slate-300 uppercase tracking-widest">
                                Automated Batch System
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* Global Footer Metadata */}
                <div className="px-5 py-2 bg-white border-t border-slate-100 flex items-center justify-between opacity-60 shrink-0">
                    <div className="flex items-center gap-3">
                        <Building2 size={11} className="text-slate-400" />
                        <div className="flex items-center gap-3">
                            <span className="text-[10px] font-black text-slate-800 uppercase tracking-tight leading-none">IT Operations</span>
                            <div className="w-px h-3 bg-slate-200" />
                            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                Action: EXECUTE
                            </span>
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-purple-500 text-[8px] font-black uppercase tracking-widest">
                        <ShieldCheck size={12} /> Logged
                    </div>
                </div>

            </div>

            <style>{`
        .custom-select-hero .ant-select-selector {
           background-color: #ffffff !important;
           border: 2px solid #f1f5f9 !important;
           height: 44px !important;
           padding: 0 12px !important;
           display: flex !important;
           align-items: center !important;
           border-radius: 12px !important;
           font-weight: 700 !important;
           font-size: 13px !important;
           color: #334155 !important;
           box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.01) !important;
        }
        
        .custom-select-premium .ant-select-selector {
           background-color: #f8fafc !important;
           border: 1px solid #e2e8f0 !important;
           height: 40px !important;
           padding: 0 12px !important;
           display: flex !important;
           align-items: center !important;
           border-radius: 8px !important;
           font-weight: 700 !important;
           font-size: 12px !important;
           color: #334155 !important;
           box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.04) !important;
        }
        
        .ant-select-focused .ant-select-selector {
           border-color: #8b5cf6 !important;
           box-shadow: 0 0 0 2px rgba(139, 92, 246, 0.1) !important;
        }
      `}</style>
        </ConfigProvider>
    );
};

export default GenerateForm;
