// components/PrintMembersDemandListForm.tsx

import React from 'react';
import {
    ConfigProvider,
    Select,
    Switch,
    Checkbox,
    Radio,
    Tooltip
} from 'antd';
import {
    Printer,
    RotateCcw,
    FileOutput,
    X,
    ShieldCheck,
    Building2,
    CalendarDays,
    Building,
    ArrowDownAZ,
    Layers,
    Monitor
} from 'lucide-react';
import { motion } from 'framer-motion';
import { PrintMembersDemandListHookReturn } from '../interface/PrintMembersDemandListInterfaces';

const { Option } = Select;

const PrintMembersDemandListForm: React.FC<PrintMembersDemandListHookReturn> = ({
    formData,
    updateField,
    handlePrint,
    handleExport,
    handleReset,
    handleExit,
}) => {

    return (
        <ConfigProvider
            theme={{
                token: {
                    colorPrimary: '#db2777', // Pink/Rose primary
                    borderRadius: 8,
                },
            }}
        >
            <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-pink-100 overflow-hidden text-slate-900">

                {/* Compact Admin Header */}
                <div className="bg-slate-900 px-4 py-2 flex items-center justify-between z-10 shrink-0 shadow-lg border-b border-white/5">
                    <div className="flex items-center gap-2.5">
                        <div className="bg-pink-500 p-1.5 rounded-lg text-white shadow-lg shadow-pink-500/20">
                            <Printer size={16} />
                        </div>
                        <div>
                            <h1 className="text-[11px] font-black text-white tracking-tight leading-none uppercase">Demand Report Output</h1>
                            <div className="flex items-center gap-1.5 mt-0.5 text-[7px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                <ShieldCheck size={8} className="text-pink-400" /> Secure Member Printing
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button onClick={handleReset} className="h-7 px-3 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
                            <RotateCcw size={12} /> Reset
                        </button>
                        <button onClick={handleExport} className="h-7 px-3 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
                            <FileOutput size={12} /> Export
                        </button>
                        <button onClick={handlePrint} className="h-7 px-4 bg-pink-500 hover:bg-pink-600 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest shadow-lg shadow-pink-500/20 animate-pulse">
                            <Printer size={12} /> Generate Report
                        </button>
                        <div className="h-4 w-px bg-slate-700 mx-1" />
                        <button onClick={handleExit} className="h-7 px-3 bg-rose-600/10 hover:bg-rose-600 text-rose-500 hover:text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
                            <X size={12} /> Exit
                        </button>
                    </div>
                </div>

                {/* Workspace */}
                <div className="flex-1 overflow-auto p-3 bg-slate-50/50 flex flex-col items-center justify-center">

                    <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-4">

                        {/* Left Column: Configuration Plane */}
                        <motion.div
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="lg:col-span-4 space-y-3"
                        >
                            {/* Period Selector Card */}
                            <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-4">
                                <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-2">
                                    <CalendarDays size={14} className="text-pink-500" />
                                    <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Report Cycle</span>
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-bold text-slate-400">MONTH</label>
                                        <Select value={formData.month} onChange={(v) => updateField('month', v)} className="w-full font-bold" size="middle">
                                            {['APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC', 'JAN', 'FEB', 'MAR'].map(m => <Option key={m} value={m}>{m}</Option>)}
                                        </Select>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-bold text-slate-400">YEAR</label>
                                        <Select value={formData.year} onChange={(v) => updateField('year', v)} className="w-full font-bold" size="middle">
                                            {['2025', '2026'].map(y => <Option key={y} value={y}>{y}</Option>)}
                                        </Select>
                                    </div>
                                </div>
                            </div>

                            {/* Organization Scope Card */}
                            <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-4">
                                <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-2">
                                    <Building size={14} className="text-pink-500" />
                                    <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Target Unit</span>
                                </div>
                                <div className="space-y-4">
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-bold text-slate-400">DIVISION / REGIONAL OFFICE</label>
                                        <Select value={formData.division} onChange={(v) => updateField('division', v)} className="w-full font-bold custom-select-premium" placeholder="Select Unit">
                                            <Option value="DIV-01">Central Division</Option>
                                            <Option value="RO-01">Regional Office North</Option>
                                        </Select>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-bold text-slate-400">BRANCH OFFICE</label>
                                        <Select value={formData.branch} onChange={(v) => updateField('branch', v)} className="w-full font-bold custom-select-premium" placeholder="Select Branch (Optional)">
                                            <Option value="BR-01">Main Branch</Option>
                                            <Option value="BR-02">City Center</Option>
                                        </Select>
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        {/* Right Column: Output & Options */}
                        <motion.div
                            initial={{ opacity: 0, x: 10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.1 }}
                            className="lg:col-span-8 space-y-3"
                        >
                            {/* Output Configuration Card */}
                            <div className="bg-white border border-slate-200 rounded-xl shadow-sm h-full flex flex-col">
                                <div className="bg-slate-50 px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Layers size={14} className="text-pink-500" />
                                        <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Print Parameters</span>
                                    </div>
                                    <div className="flex items-center bg-white border border-slate-200 rounded-lg p-0.5">
                                        <button
                                            onClick={() => updateField('outputType', 'Screen')}
                                            className={`px-3 py-1 rounded-md text-[9px] font-black uppercase tracking-wide flex items-center gap-1.5 transition-all
                                      ${formData.outputType === 'Screen'
                                                    ? 'bg-slate-800 text-white shadow-sm'
                                                    : 'text-slate-400 hover:bg-slate-50'}`}
                                        >
                                            <Monitor size={10} /> Screen
                                        </button>
                                        <button
                                            onClick={() => updateField('outputType', 'Printer')}
                                            className={`px-3 py-1 rounded-md text-[9px] font-black uppercase tracking-wide flex items-center gap-1.5 transition-all
                                      ${formData.outputType === 'Printer'
                                                    ? 'bg-pink-500 text-white shadow-sm'
                                                    : 'text-slate-400 hover:bg-slate-50'}`}
                                        >
                                            <Printer size={10} /> Printer
                                        </button>
                                    </div>
                                </div>

                                <div className="p-6 grid grid-cols-2 gap-8 flex-1">

                                    {/* Sort Options */}
                                    <div className="space-y-4">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-100 pb-1">
                                            <ArrowDownAZ size={12} /> Sort Order
                                        </label>
                                        <div className="space-y-2">
                                            <div
                                                onClick={() => updateField('sortBy', 'Member No.')}
                                                className={`p-3 rounded-lg border cursor-pointer transition-all flex items-center gap-3
                                            ${formData.sortBy === 'Member No.' ? 'border-pink-500 bg-pink-50/50' : 'border-slate-100 hover:border-slate-200'}`}
                                            >
                                                <div className={`w-3 h-3 rounded-full border flex items-center justify-center ${formData.sortBy === 'Member No.' ? 'border-pink-500 bg-pink-500' : 'border-slate-300'}`}>
                                                    {formData.sortBy === 'Member No.' && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                                                </div>
                                                <span className={`text-[11px] font-bold ${formData.sortBy === 'Member No.' ? 'text-pink-700' : 'text-slate-600'}`}>Member ID Sequence</span>
                                            </div>

                                            <div
                                                onClick={() => updateField('sortBy', 'Name')}
                                                className={`p-3 rounded-lg border cursor-pointer transition-all flex items-center gap-3
                                            ${formData.sortBy === 'Name' ? 'border-pink-500 bg-pink-50/50' : 'border-slate-100 hover:border-slate-200'}`}
                                            >
                                                <div className={`w-3 h-3 rounded-full border flex items-center justify-center ${formData.sortBy === 'Name' ? 'border-pink-500 bg-pink-500' : 'border-slate-300'}`}>
                                                    {formData.sortBy === 'Name' && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                                                </div>
                                                <span className={`text-[11px] font-bold ${formData.sortBy === 'Name' ? 'text-pink-700' : 'text-slate-600'}`}>Alphabetical Name</span>
                                            </div>

                                            <div
                                                onClick={() => updateField('sortBy', 'Account No.')}
                                                className={`p-3 rounded-lg border cursor-pointer transition-all flex items-center gap-3
                                            ${formData.sortBy === 'Account No.' ? 'border-pink-500 bg-pink-50/50' : 'border-slate-100 hover:border-slate-200'}`}
                                            >
                                                <div className={`w-3 h-3 rounded-full border flex items-center justify-center ${formData.sortBy === 'Account No.' ? 'border-pink-500 bg-pink-500' : 'border-slate-300'}`}>
                                                    {formData.sortBy === 'Account No.' && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                                                </div>
                                                <span className={`text-[11px] font-bold ${formData.sortBy === 'Account No.' ? 'text-pink-700' : 'text-slate-600'}`}>Account Reference</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Filters / Includes */}
                                    <div className="space-y-4">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-100 pb-1">
                                            <Layers size={12} /> Data Inclusion
                                        </label>
                                        <div className="space-y-3 pt-2">
                                            <div className="flex items-center justify-between">
                                                <span className="text-[11px] font-bold text-slate-600">Print Balance</span>
                                                <Checkbox checked={formData.printBalance} onChange={(e) => updateField('printBalance', e.target.checked)} />
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="text-[11px] font-bold text-slate-600">Print Employee No</span>
                                                <Checkbox checked={formData.printEmpNo} onChange={(e) => updateField('printEmpNo', e.target.checked)} />
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="text-[11px] font-bold text-slate-600">Previous Balance</span>
                                                <Checkbox checked={formData.printPrevBalance} onChange={(e) => updateField('printPrevBalance', e.target.checked)} />
                                            </div>
                                        </div>
                                    </div>

                                </div>
                            </div>
                        </motion.div>

                    </div>

                </div>

                {/* Global Footer Metadata */}
                <div className="px-5 py-2 bg-white border-t border-slate-100 flex items-center justify-between opacity-60 shrink-0">
                    <div className="flex items-center gap-3">
                        <Building2 size={11} className="text-slate-400" />
                        <div className="flex items-center gap-3">
                            <span className="text-[10px] font-black text-slate-800 uppercase tracking-tight leading-none">Administration</span>
                            <div className="w-px h-3 bg-slate-200" />
                            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                Mode: REPORTING
                            </span>
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-pink-500 text-[8px] font-black uppercase tracking-widest">
                        <ShieldCheck size={12} /> Authorized Access
                    </div>
                </div>

            </div>

            <style>{`
        .custom-select-premium .ant-select-selector {
           background-color: #f8fafc !important;
           border: 1px solid #e2e8f0 !important;
           height: 40px !important;
           padding: 0 12px !important;
           display: flex !important;
           align-items: center !important;
           border-radius: 8px !important;
           font-weight: 700 !important;
           font-size: 11px !important;
           color: #334155 !important;
           box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.04) !important;
        }

        .ant-checkbox-wrapper {
            font-size: 11px !important;
            font-weight: 700 !important;
        }
      `}</style>
        </ConfigProvider>
    );
};

export default PrintMembersDemandListForm;
