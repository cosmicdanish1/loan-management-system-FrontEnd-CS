// components/PrintMembersDemandListForm.tsx - ULTRA-COMPACT REWRITE

import React from 'react';
import { ConfigProvider, Select, Radio, Input } from 'antd';
import { Printer, FileOutput, X } from 'lucide-react';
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
                    colorPrimary: '#db2777',
                    borderRadius: 6,
                },
            }}
        >
            <div className="h-screen flex flex-col bg-gradient-to-br from-pink-50 via-white to-rose-50 font-sans selection:bg-pink-200 overflow-hidden">

                {/* Ultra-Compact Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 px-2 py-0.5 flex items-center justify-between z-10 shrink-0 shadow-xl border-b border-pink-500/20"
                >
                    <div className="flex items-center gap-1.5">
                        <div className="bg-gradient-to-br from-pink-500 to-pink-600 p-1 rounded shadow-lg shadow-pink-500/30">
                            <Printer size={12} className="text-white" />
                        </div>
                        <h1 className="font-black text-white tracking-tight leading-none uppercase" style={{ fontSize: '12px' }}>
                            Demand Printing
                        </h1>
                    </div>

                    <div className="flex items-center gap-1">
                        <button
                            onClick={handleExport}
                            className="h-5 px-2 bg-white/10 hover:bg-white/20 text-white rounded transition-all flex items-center gap-1 transform active:scale-95 uppercase tracking-wider font-black"
                            style={{ fontSize: '8px' }}
                        >
                            <FileOutput size={9} /> Export
                        </button>
                        <div className="h-3 w-px bg-slate-600 mx-0.5" />
                        <button
                            onClick={handleExit}
                            className="h-5 px-2 bg-rose-600/20 hover:bg-rose-600 text-rose-400 hover:text-white rounded transition-all flex items-center gap-1 transform active:scale-95 uppercase tracking-wider font-black"
                            style={{ fontSize: '8px' }}
                        >
                            <X size={9} /> Exit
                        </button>
                    </div>
                </motion.div>

                {/* Workspace - Top Controls + Preview Below */}
                <div className="flex-1 overflow-hidden flex flex-col">
                    {/* Top Control Bar */}
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="bg-gradient-to-br from-slate-50 to-pink-50/30 border-b border-pink-200/50 p-3 space-y-3"
                    >
                        {/* Row 1: Division/RO, Branch */}
                        <div className="grid grid-cols-12 gap-3 items-end">
                            <div className="col-span-6">
                                <label className="font-black text-pink-700 uppercase tracking-wider block mb-1" style={{ fontSize: '11px' }}>
                                    Division/RO
                                </label>
                                <Select
                                    value={formData.division}
                                    onChange={(v) => updateField('division', v)}
                                    className="w-full standard-select"
                                    placeholder="Select Division/RO..."
                                    size="large"
                                >
                                    <Option value="DIV-01">Central Division</Option>
                                    <Option value="RO-01">Regional Office North</Option>
                                    <Option value="RO-02">Regional Office South</Option>
                                </Select>
                            </div>

                            <div className="col-span-6 flex items-end gap-3">
                                {/* Screen/Printer Radio */}
                                <div className="flex-1">
                                    <Radio.Group
                                        value={formData.outputType}
                                        onChange={(e) => updateField('outputType', e.target.value)}
                                        className="flex gap-4"
                                    >
                                        <div className="flex items-center gap-2">
                                            <Radio value="Screen" />
                                            <span className="font-black text-slate-700" style={{ fontSize: '11px' }}>Screen</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Radio value="Printer" />
                                            <span className="font-black text-slate-700" style={{ fontSize: '11px' }}>Printer</span>
                                        </div>
                                    </Radio.Group>
                                </div>
                            </div>
                        </div>

                        {/* Row 2: Branch, Month, Year, Sort By, Checkboxes, Total Pages, Button */}
                        <div className="grid grid-cols-12 gap-3 items-end">
                            <div className="col-span-6">
                                <label className="font-black text-pink-700 uppercase tracking-wider block mb-1" style={{ fontSize: '11px' }}>
                                    Branch
                                </label>
                                <Select
                                    value={formData.branch}
                                    onChange={(v) => updateField('branch', v)}
                                    className="w-full standard-select"
                                    placeholder="All Branches"
                                    size="large"
                                >
                                    <Option value="">All Branches</Option>
                                    <Option value="BR-01">Main Branch</Option>
                                    <Option value="BR-02">City Center</Option>
                                </Select>
                            </div>

                            <div className="col-span-6 flex flex-col gap-2">
                                {/* Checkboxes */}
                                <div className="flex gap-4">
                                    <label className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            checked={formData.printBalance}
                                            onChange={(e) => updateField('printBalance', e.target.checked)}
                                            className="w-4 h-4 accent-pink-600"
                                        />
                                        <span className="font-black text-slate-700" style={{ fontSize: '11px' }}>Print Balance</span>
                                    </label>
                                    <label className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            checked={formData.printEmpNo}
                                            onChange={(e) => updateField('printEmpNo', e.target.checked)}
                                            className="w-4 h-4 accent-pink-600"
                                        />
                                        <span className="font-black text-slate-700" style={{ fontSize: '11px' }}>Print Emp No</span>
                                    </label>
                                </div>
                                <div>
                                    <label className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            checked={formData.printPrevBalance}
                                            onChange={(e) => updateField('printPrevBalance', e.target.checked)}
                                            className="w-4 h-4 accent-pink-600"
                                        />
                                        <span className="font-black text-slate-700" style={{ fontSize: '11px' }}>Print Prev. Balance</span>
                                    </label>
                                </div>
                            </div>
                        </div>

                        {/* Row 3: Month, Year, Sort By, Total Pages, Export Button */}
                        <div className="grid grid-cols-12 gap-3 items-end">
                            <div className="col-span-2">
                                <label className="font-black text-pink-700 uppercase tracking-wider block mb-1" style={{ fontSize: '11px' }}>
                                    Month
                                </label>
                                <Select
                                    value={formData.month}
                                    onChange={(v) => updateField('month', v)}
                                    className="w-full standard-select"
                                    size="large"
                                >
                                    {['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'].map(m => (
                                        <Option key={m} value={m}>{m}</Option>
                                    ))}
                                </Select>
                            </div>

                            <div className="col-span-2">
                                <label className="font-black text-pink-700 uppercase tracking-wider block mb-1" style={{ fontSize: '11px' }}>
                                    Year
                                </label>
                                <Select
                                    value={formData.year}
                                    onChange={(v) => updateField('year', v)}
                                    className="w-full standard-select"
                                    size="large"
                                >
                                    {['2024', '2025', '2026'].map(y => (
                                        <Option key={y} value={y}>{y}</Option>
                                    ))}
                                </Select>
                            </div>

                            <div className="col-span-3">
                                <label className="font-black text-pink-700 uppercase tracking-wider block mb-1" style={{ fontSize: '11px' }}>
                                    Sort By
                                </label>
                                <Select
                                    value={formData.sortBy}
                                    onChange={(v) => updateField('sortBy', v)}
                                    className="w-full standard-select"
                                    size="large"
                                >
                                    <Option value="Member No.">Member No.</Option>
                                    <Option value="Name">Name</Option>
                                    <Option value="Account No.">Account No.</Option>
                                </Select>
                            </div>

                            <div className="col-span-2">
                                <label className="font-black text-pink-700 uppercase tracking-wider block mb-1" style={{ fontSize: '11px' }}>
                                    Total Pages
                                </label>
                                <Input
                                    value="*"
                                    readOnly
                                    className="standard-input font-black text-slate-900 bg-slate-50"
                                    size="large"
                                />
                            </div>

                            <div className="col-span-3">
                                <button
                                    onClick={handlePrint}
                                    className="w-full h-10 bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white rounded-lg flex items-center justify-center gap-2 transition-all transform active:scale-95 font-black uppercase tracking-wider shadow-lg shadow-pink-500/30"
                                    style={{ fontSize: '11px' }}
                                >
                                    <Printer size={14} /> Export To Details
                                </button>
                            </div>
                        </div>
                    </motion.div>

                    {/* Preview Area */}
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="flex-1 bg-white border-t border-pink-200/50 overflow-auto custom-scrollbar"
                    >
                        <div className="h-full flex items-center justify-center bg-gradient-to-br from-slate-50 to-pink-50/20">
                            <div className="text-center space-y-3">
                                <Printer size={64} className="text-slate-300 mx-auto" />
                                <p className="font-black text-slate-400 uppercase tracking-wider" style={{ fontSize: '12px' }}>
                                    Report Preview
                                </p>
                                <p className="font-bold text-slate-300" style={{ fontSize: '10px' }}>
                                    Select parameters and click "Export To Details"
                                </p>
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* Ultra-Compact Footer */}
                <div className="px-2 py-0.5 bg-gradient-to-r from-slate-100 to-pink-50 border-t border-pink-200/50 flex items-center justify-between shrink-0">
                    <span className="font-black text-slate-600 uppercase tracking-wider" style={{ fontSize: '8px' }}>
                        Administration • Reporting Mode
                    </span>
                    <span className="font-black text-pink-600 uppercase tracking-wider" style={{ fontSize: '8px' }}>
                        Authorized Access
                    </span>
                </div>

            </div>

            <style>{`
                /* Standard Input Styling */
                .standard-input {
                    height: 40px !important;
                    font-size: 12px !important;
                    padding: 4px 12px !important;
                    border-radius: 6px !important;
                }

                .standard-input input {
                    font-size: 12px !important;
                    font-weight: 900 !important;
                }

                /* Standard Select Styling */
                .standard-select .ant-select-selector {
                    height: 40px !important;
                    min-height: 40px !important;
                    padding: 0 12px !important;
                    font-size: 12px !important;
                    font-weight: 900 !important;
                    border-radius: 6px !important;
                }

                .standard-select .ant-select-selection-item {
                    line-height: 38px !important;
                    font-size: 12px !important;
                    font-weight: 900 !important;
                }

                .standard-select .ant-select-arrow {
                    font-size: 11px !important;
                }

                /* Custom Scrollbar */
                .custom-scrollbar::-webkit-scrollbar {
                    width: 8px;
                    height: 8px;
                }

                .custom-scrollbar::-webkit-scrollbar-track {
                    background: linear-gradient(to bottom, #fce7f3, #fecdd3);
                    border-radius: 4px;
                }

                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: linear-gradient(to bottom, #ec4899, #db2777);
                    border-radius: 4px;
                }

                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: linear-gradient(to bottom, #db2777, #be185d);
                }
            `}</style>
        </ConfigProvider>
    );
};

export default PrintMembersDemandListForm;
