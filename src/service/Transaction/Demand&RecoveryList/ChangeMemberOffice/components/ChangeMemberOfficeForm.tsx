// components/ChangeMemberOfficeForm.tsx - COMPACT REWRITE

import React from 'react';
import { ConfigProvider, Select, Input } from 'antd';
import { ArrowRightLeft, UserCheck, X } from 'lucide-react';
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
                    colorPrimary: '#0891b2',
                    borderRadius: 6,
                },
            }}
        >
            <div className="h-screen flex flex-col bg-gradient-to-br from-cyan-50 via-white to-blue-50 font-sans selection:bg-cyan-200 overflow-hidden">

                {/* Compact Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 px-2 py-1 flex items-center justify-between z-10 shrink-0 shadow-xl border-b border-cyan-500/20"
                >
                    <div className="flex items-center gap-1.5">
                        <div className="bg-gradient-to-br from-cyan-500 to-cyan-600 p-1 rounded shadow-lg shadow-cyan-500/30">
                            <ArrowRightLeft size={12} className="text-white" />
                        </div>
                        <h1 className="font-black text-white tracking-tight leading-none uppercase" style={{ fontSize: '12px' }}>
                            Change Member's Division.......
                        </h1>
                    </div>

                    <div className="flex items-center gap-1">
                        <button
                            onClick={handleTransfer}
                            disabled={isProcessing}
                            className={`h-6 px-3 rounded transition-all flex items-center gap-1 transform active:scale-95 uppercase tracking-wider font-black shadow-lg ${
                                isProcessing
                                    ? 'bg-slate-700 text-slate-400 cursor-wait'
                                    : 'bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-600 hover:to-cyan-700 text-white shadow-cyan-500/30'
                            }`}
                            style={{ fontSize: '9px' }}
                        >
                            <UserCheck size={10} /> {isProcessing ? 'Processing...' : 'Transfer'}
                        </button>
                        <div className="h-3 w-px bg-slate-600 mx-0.5" />
                        <button
                            onClick={handleExit}
                            className="h-6 px-2 bg-rose-600/20 hover:bg-rose-600 text-rose-400 hover:text-white rounded transition-all flex items-center gap-1 transform active:scale-95 uppercase tracking-wider font-black"
                            style={{ fontSize: '9px' }}
                        >
                            <X size={10} /> Exit
                        </button>
                    </div>
                </motion.div>

                {/* Workspace */}
                <div className="flex-1 overflow-auto p-1 custom-scrollbar">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.1 }}
                        className="max-w-xl mx-auto space-y-1"
                    >
                        {/* Month & Year Row */}
                        <div className="bg-white/80 backdrop-blur-sm border border-cyan-200/50 rounded shadow-sm p-1">
                            <div className="grid grid-cols-12 gap-1 items-end">
                                <div className="col-span-3">
                                    <label className="font-black text-pink-600 uppercase tracking-wider block mb-0.5" style={{ fontSize: '10px' }}>
                                        Month
                                    </label>
                                    <Select
                                        value={formData.month}
                                        onChange={(v) => updateField('month', v)}
                                        className="w-full compact-select"
                                        size="small"
                                    >
                                        {['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'].map(m => (
                                            <Option key={m} value={m}>{m}</Option>
                                        ))}
                                    </Select>
                                </div>

                                <div className="col-span-3">
                                    <label className="font-black text-pink-600 uppercase tracking-wider block mb-0.5" style={{ fontSize: '10px' }}>
                                        Year
                                    </label>
                                    <Select
                                        value={formData.year}
                                        onChange={(v) => updateField('year', v)}
                                        className="w-full compact-select"
                                        size="small"
                                    >
                                        {['2024', '2025', '2026'].map(y => (
                                            <Option key={y} value={y}>{y}</Option>
                                        ))}
                                    </Select>
                                </div>
                            </div>
                        </div>

                        {/* Member No Row */}
                        <div className="bg-white/80 backdrop-blur-sm border border-cyan-200/50 rounded shadow-sm p-1">
                            <label className="font-black text-pink-600 uppercase tracking-wider block mb-0.5" style={{ fontSize: '10px' }}>
                                Memb.No.
                            </label>
                            <Input
                                value={formData.memberNo}
                                onChange={(e) => updateField('memberNo', e.target.value)}
                                className="compact-input font-black text-slate-900"
                                placeholder="Enter Member Number..."
                            />
                        </div>

                        {/* Branch No Row */}
                        <div className="bg-white/80 backdrop-blur-sm border border-cyan-200/50 rounded shadow-sm p-1">
                            <label className="font-black text-pink-600 uppercase tracking-wider block mb-0.5" style={{ fontSize: '10px' }}>
                                Branch No
                            </label>
                            <Input
                                value={formData.currentBranchNo}
                                onChange={(e) => updateField('currentBranchNo', e.target.value)}
                                className="compact-input font-black text-slate-900 bg-slate-50"
                                placeholder="Current Branch (Auto-filled)..."
                                readOnly
                            />
                        </div>

                        {/* Separator */}
                        <div className="border-t-2 border-cyan-300 my-1" />

                        {/* Change To New Branch Row */}
                        <div className="bg-white/80 backdrop-blur-sm border-2 border-cyan-300/70 rounded shadow-md p-1">
                            <label className="font-black text-pink-600 uppercase tracking-wider block mb-0.5" style={{ fontSize: '10px' }}>
                                Change To new Branch
                            </label>
                            <Select
                                value={formData.newBranchNo}
                                onChange={(v) => updateField('newBranchNo', v)}
                                className="w-full compact-select-highlight"
                                placeholder="Select New Branch..."
                                size="small"
                            >
                                <Option value="BR-001">Main Head Office (001)</Option>
                                <Option value="BR-002">North Regional (002)</Option>
                                <Option value="BR-003">South Regional (003)</Option>
                                <Option value="BR-004">East Wing (004)</Option>
                                <Option value="BR-005">West Wing (005)</Option>
                            </Select>
                        </div>

                        {/* Info Text */}
                        <div className="text-center pt-1">
                            <p className="font-bold text-cyan-600 italic" style={{ fontSize: '9px' }}>
                                Total Divisions & Branches (N) 1 1 1
                            </p>
                        </div>
                    </motion.div>
                </div>

                {/* Footer */}
                <div className="px-2 py-1 bg-gradient-to-r from-slate-100 to-cyan-50 border-t border-cyan-200/50 flex items-center justify-between shrink-0">
                    <span className="font-black text-slate-600 uppercase tracking-wider" style={{ fontSize: '8px' }}>
                        HR & Admin • Edit Mode
                    </span>
                    <span className="font-black text-cyan-600 uppercase tracking-wider" style={{ fontSize: '8px' }}>
                        Logged Action
                    </span>
                </div>

            </div>

            <style>{`
                /* Compact Input Styling */
                .compact-input {
                    height: 28px !important;
                    font-size: 11px !important;
                    padding: 2px 8px !important;
                    border-radius: 4px !important;
                }

                .compact-input input {
                    font-size: 11px !important;
                    font-weight: 900 !important;
                }

                /* Compact Select Styling */
                .compact-select .ant-select-selector {
                    height: 28px !important;
                    min-height: 28px !important;
                    padding: 0 8px !important;
                    font-size: 11px !important;
                    font-weight: 900 !important;
                    border-radius: 4px !important;
                }

                .compact-select .ant-select-selection-item {
                    line-height: 26px !important;
                    font-size: 11px !important;
                    font-weight: 900 !important;
                }

                .compact-select .ant-select-arrow {
                    font-size: 10px !important;
                }

                /* Highlighted Select for New Branch */
                .compact-select-highlight .ant-select-selector {
                    height: 28px !important;
                    min-height: 28px !important;
                    padding: 0 8px !important;
                    font-size: 11px !important;
                    font-weight: 900 !important;
                    border-radius: 4px !important;
                    background-color: #ecfeff !important;
                    border: 2px solid #06b6d4 !important;
                }

                .compact-select-highlight .ant-select-selection-item {
                    line-height: 24px !important;
                    font-size: 11px !important;
                    font-weight: 900 !important;
                    color: #0e7490 !important;
                }

                .compact-select-highlight .ant-select-arrow {
                    font-size: 10px !important;
                    color: #0e7490 !important;
                }

                /* Custom Scrollbar */
                .custom-scrollbar::-webkit-scrollbar {
                    width: 8px;
                    height: 8px;
                }

                .custom-scrollbar::-webkit-scrollbar-track {
                    background: linear-gradient(to bottom, #cffafe, #bae6fd);
                    border-radius: 4px;
                }

                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: linear-gradient(to bottom, #06b6d4, #0891b2);
                    border-radius: 4px;
                }

                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: linear-gradient(to bottom, #0891b2, #0e7490);
                }
            `}</style>
        </ConfigProvider>
    );
};

export default ChangeMemberOfficeForm;
