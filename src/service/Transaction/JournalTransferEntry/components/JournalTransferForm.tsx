// components/JournalTransferForm.tsx

import React from 'react';
import {
    ConfigProvider,
    Input,
    Select,
    Table,
    Radio,
    Button
} from 'antd';
import {
    ArrowLeftRight,
    RotateCcw,
    Save,
    X,
    ShieldCheck,
    Building2,
    FileText,
    BadgePercent,
    Search,
    BookOpen,
    Scale
} from 'lucide-react';
import { motion } from 'framer-motion';
import { JournalTransferHookReturn, JournalEntry } from '../interface/JournalTransferInterfaces';

const { Option } = Select;
const { TextArea } = Input;

const JournalTransferForm: React.FC<JournalTransferHookReturn> = ({
    formData,
    totalDebit,
    totalCredit,
    data,
    updateField,
    handleSave,
    handleReset,
    handleExit,
}) => {

    const columns = [
        {
            title: 'Associate',
            dataIndex: 'mbno',
            key: 'mbno',
            width: '10%',
            render: (text: string) => <span className="text-[10px] font-mono font-bold text-slate-700">{text}</span>
        },
        {
            title: 'Associate Name',
            dataIndex: 'name',
            key: 'name',
            width: '20%',
            render: (text: string) => <span className="text-[10px] font-bold text-slate-600 truncate block">{text}</span>
        },
        {
            title: 'GL Code',
            dataIndex: 'code',
            key: 'code',
            width: '10%',
            render: (text: string) => <span className="text-[10px] font-mono font-medium text-slate-500">{text}</span>
        },
        {
            title: 'Ledger Head',
            dataIndex: 'accountName',
            key: 'accountName',
            width: '20%',
            render: (text: string) => <span className="text-[10px] font-bold text-slate-600 truncate block">{text}</span>
        },
        {
            title: 'Debit (Dr)',
            dataIndex: 'debit',
            key: 'debit',
            width: '12%',
            align: 'right' as const,
            render: (amount: number) => <span className="text-[10px] font-black text-rose-600">₹{amount.toFixed(2)}</span>
        },
        {
            title: 'Credit (Cr)',
            dataIndex: 'credit',
            key: 'credit',
            width: '12%',
            align: 'right' as const,
            render: (amount: number) => <span className="text-[10px] font-black text-emerald-600">₹{amount.toFixed(2)}</span>
        },
        {
            title: 'Sub-Ref ID',
            dataIndex: 'rdSdSrNo',
            key: 'rdSdSrNo',
            width: '10%',
            render: (text: string) => <span className="text-[10px] font-mono font-medium text-slate-400">{text}</span>
        },
    ];

    const imbalance = totalDebit - totalCredit;
    const isBalanced = Math.abs(imbalance) < 0.01;

    return (
        <ConfigProvider
            theme={{
                token: {
                    colorPrimary: '#8b5cf6', // Violet primary for Journal
                    borderRadius: 8,
                },
            }}
        >
            <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-violet-100 overflow-hidden text-slate-900">

                {/* Compact Admin Header */}
                <div className="bg-slate-900 px-4 py-2 flex items-center justify-between z-10 shrink-0 shadow-lg border-b border-white/5">
                    <div className="flex items-center gap-2.5">
                        <div className="bg-violet-600 p-1.5 rounded-lg text-white shadow-lg shadow-violet-600/20">
                            <ArrowLeftRight size={16} />
                        </div>
                        <div>
                            <h1 className="text-[11px] font-black text-white tracking-tight leading-none uppercase">Journal Transfer Console</h1>
                            <div className="flex items-center gap-1.5 mt-0.5 text-[7px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                <ShieldCheck size={8} className="text-violet-400" /> Double-Entry Ledger System
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button onClick={handleReset} className="h-7 px-3 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
                            <RotateCcw size={12} /> Reset
                        </button>
                        <button onClick={handleSave} className="h-7 px-4 bg-violet-600 hover:bg-violet-500 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest shadow-lg shadow-violet-600/20">
                            <Save size={12} /> Post Entry
                        </button>
                        <div className="h-4 w-px bg-slate-700 mx-1" />
                        <button onClick={handleExit} className="h-7 px-3 bg-rose-600/10 hover:bg-rose-600 text-rose-500 hover:text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
                            <X size={12} /> Exit
                        </button>
                    </div>
                </div>

                {/* Workspace */}
                <div className="flex-1 overflow-auto p-3 bg-slate-50/50">
                    <div className="max-w-7xl mx-auto space-y-3 pb-4">

                        {/* Control & Balance Matrix */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">

                            {/* Left Panel: Transaction Controls */}
                            <motion.div
                                initial={{ opacity: 0, x: -5 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="lg:col-span-12 xl:col-span-8 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col"
                            >
                                <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2 shrink-0">
                                    <BookOpen size={12} className="text-violet-600" />
                                    <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Voucher Configuration</span>
                                </div>
                                <div className="p-4 flex flex-col md:flex-row gap-6 items-start">

                                    <div className="space-y-1 w-full md:w-auto min-w-[200px]">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Transfer Logic</label>
                                        <div className="h-8 bg-slate-50 border border-slate-200 rounded-lg p-1 flex items-center">
                                            <Radio.Group
                                                value={formData.transferType}
                                                onChange={(e) => updateField('transferType', e.target.value)}
                                                className="flex w-full"
                                            >
                                                <Radio value="headToHead" className="flex-1 text-[10px] font-bold text-slate-600 hover:text-violet-600 transition-colors justify-center">Head-to-Head</Radio>
                                                <Radio value="memberToMember" className="flex-1 text-[10px] font-bold text-slate-600 hover:text-violet-600 transition-colors justify-center">Member-to-Member</Radio>
                                            </Radio.Group>
                                        </div>
                                    </div>

                                    <div className="space-y-1 w-full md:w-auto flex-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Voucher Reference</label>
                                        <div className="flex gap-2">
                                            <Select
                                                value={formData.voucherNo}
                                                onChange={(val) => updateField('voucherNo', val)}
                                                className="w-full md:w-48 h-8 custom-select-premium"
                                                placeholder="Select Voucher ID"
                                            >
                                                <Option value="V001">V001</Option>
                                                <Option value="V002">V002</Option>
                                            </Select>
                                            <button className="h-8 w-8 bg-violet-50 text-violet-600 hover:bg-violet-100 rounded-lg flex items-center justify-center transition-colors">
                                                <Search size={14} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Right Panel: Balance Monitor */}
                            <motion.div
                                initial={{ opacity: 0, x: 5 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.1 }}
                                className="lg:col-span-12 xl:col-span-4 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                            >
                                <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                    <Scale size={12} className={isBalanced ? "text-emerald-600" : "text-rose-600"} />
                                    <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Entry Equilibrium</span>
                                </div>
                                <div className="p-3 grid grid-cols-2 gap-3 h-full">
                                    <div className="bg-rose-50/50 p-3 rounded-lg border border-rose-100/50 flex flex-col justify-center items-center">
                                        <span className="text-[8px] font-black text-rose-400 uppercase tracking-widest mb-0.5">Total Debit</span>
                                        <div className="text-xl font-black text-rose-700 tracking-tight">₹{totalDebit.toFixed(2)}</div>
                                    </div>
                                    <div className="bg-emerald-50/50 p-3 rounded-lg border border-emerald-100/50 flex flex-col justify-center items-center">
                                        <span className="text-[8px] font-black text-emerald-400 uppercase tracking-widest mb-0.5">Total Credit</span>
                                        <div className="text-xl font-black text-emerald-700 tracking-tight">₹{totalCredit.toFixed(2)}</div>
                                    </div>
                                </div>
                            </motion.div>
                        </div>

                        {/* Journal Ledger Table */}
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                        >
                            <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                <FileText size={12} className="text-indigo-600" />
                                <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">General Ledger Entries</span>
                            </div>
                            <div className="p-0">
                                <Table
                                    columns={columns}
                                    dataSource={data}
                                    pagination={false}
                                    className="premium-monitor-table"
                                    size="small"
                                    locale={{
                                        emptyText: (
                                            <div className="py-8 flex flex-col items-center gap-2 opacity-50">
                                                <BookOpen size={24} className="text-slate-300" />
                                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">No Journal Entries Posted</span>
                                            </div>
                                        )
                                    }}
                                />
                            </div>
                            {/* Imbalance Warning Strip */}
                            {!isBalanced && (
                                <div className="bg-rose-50 px-4 py-1.5 border-t border-rose-100 flex justify-end items-center gap-2">
                                    <span className="text-[9px] font-bold text-rose-600 uppercase tracking-widest">Imbalance Detected:</span>
                                    <span className="text-[10px] font-black text-rose-700">₹{Math.abs(imbalance).toFixed(2)} {imbalance > 0 ? 'Dr' : 'Cr'}</span>
                                </div>
                            )}
                        </motion.div>

                        {/* Annotation & Reference */}
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                        >
                            <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                <BadgePercent size={12} className="text-indigo-600" />
                                <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Entry Metadata</span>
                            </div>
                            <div className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-6">
                                <div className="space-y-1">
                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Narrative / Remarks</label>
                                    <TextArea
                                        value={formData.narration}
                                        onChange={(e) => updateField('narration', e.target.value)}
                                        placeholder="Enter journal narration..."
                                        rows={2}
                                        className="bg-slate-50 border-slate-100 text-[11px] font-bold p-3 resize-none focus:bg-white inset-shadow-input rounded-lg"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Instrument Reference</label>
                                    <Input
                                        value={formData.chequeNo}
                                        onChange={(e) => updateField('chequeNo', e.target.value)}
                                        placeholder="Cheque / Ref No..."
                                        className="h-9 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-mono font-bold text-slate-700 inset-shadow-input"
                                    />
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
                            <span className="text-[10px] font-black text-slate-800 uppercase tracking-tight leading-none">General Accounting Office</span>
                            <div className="w-px h-3 bg-slate-200" />
                            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                State: {isBalanced ? 'BALANCED' : 'UNBALANCED'}
                            </span>
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-violet-500 text-[8px] font-black uppercase tracking-widest">
                        <ShieldCheck size={12} /> Audit Trail Enabled
                    </div>
                </div>
            </div>

            <style>{`
        .inset-shadow-input {
          box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.04) !important;
        }
        
        .ant-input:focus, .ant-picker-focused, .ant-select-focused .ant-select-selector {
          box-shadow: none !important;
          border-color: #8b5cf6 !important;
        }

        .custom-select-premium .ant-select-selector {
           background-color: #f8fafc !important;
           border: 1px solid #f1f5f9 !important;
           height: 32px !important;
           padding: 0 12px !important;
           display: flex !important;
           align-items: center !important;
           border-radius: 8px !important;
           font-weight: 700 !important;
           font-size: 11px !important;
           color: #334155 !important;
           box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.04) !important;
        }

        .premium-monitor-table .ant-table-thead > tr > th {
          background: #f8fafc !important;
          color: #64748b !important;
          font-size: 8px !important;
          font-weight: 900 !important;
          text-transform: uppercase !important;
          letter-spacing: 0.1em !important;
          border-bottom: 1px solid #f1f5f9 !important;
          padding: 8px 12px !important;
        }

        .premium-monitor-table .ant-table-tbody > tr > td {
          padding: 4px 12px !important;
          border-bottom: 1px solid #f8fafc !important;
        }

        .ant-radio-wrapper {
           margin-right: 0 !important;
           display: flex !important;
           align-items: center !important;
           justify-content: center !important;
        }
      `}</style>
        </ConfigProvider>
    );
};

export default JournalTransferForm;
