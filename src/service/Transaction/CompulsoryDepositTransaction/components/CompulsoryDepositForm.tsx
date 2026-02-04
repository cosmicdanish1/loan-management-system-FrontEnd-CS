// components/CompulsoryDepositForm.tsx

import React from 'react';
import {
    ConfigProvider,
    Input,
    Select,
    Table,
    Spin
} from 'antd';
import {
    Landmark,
    RotateCcw,
    Save,
    X,
    ShieldCheck,
    Building2,
    Wallet,
    Briefcase,
    Banknote,
    LayoutGrid,
    Users,
    ArrowRightLeft
} from 'lucide-react';
import { motion } from 'framer-motion';
import { CompulsoryDepositHookReturn } from '../interface/CompulsoryDepositInterfaces';

const { Option } = Select;

const CompulsoryDepositForm: React.FC<CompulsoryDepositHookReturn> = ({
    formData,
    members,
    incomeHeads,
    isLoading,
    isPosting,
    updateField,
    updateMemberAmount,
    handleSave,
    handleReset,
    handleExit,
    distributeEqually
}) => {

    const columns = [
        {
            title: <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Member No</span>,
            dataIndex: 'memberNo',
            key: 'memberNo',
            width: '15%',
            render: (val: number) => <span className="font-mono font-bold text-slate-700">#{val}</span>
        },
        {
            title: <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Member Name</span>,
            dataIndex: 'memberName',
            key: 'memberName',
            width: '35%',
            render: (val: string) => <span className="font-bold text-slate-800">{val}</span>
        },
        {
            title: <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Current CD Balance</span>,
            dataIndex: 'currentBalance',
            key: 'currentBalance',
            width: '25%',
            render: (val: number) => <span className="font-mono font-bold text-emerald-600">₹{val.toLocaleString()}</span>
        },
        {
            title: <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 text-right">Credit Amount</span>,
            key: 'postAmount',
            width: '25%',
            render: (_: any, record: any) => (
                <div className="flex justify-end">
                    <Input
                        size="small"
                        placeholder="0.00"
                        value={record.postAmount}
                        onChange={(e) => updateMemberAmount(record.memberNo, e.target.value)}
                        className="w-32 text-right font-mono font-black text-amber-600 bg-amber-50/30 border-amber-200/50 focus:bg-white focus:border-amber-400"
                    />
                </div>
            )
        },
    ];

    return (
        <ConfigProvider
            theme={{
                token: {
                    colorPrimary: '#eab308', // Amber primary
                    borderRadius: 8,
                },
            }}
        >
            <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-amber-100 overflow-hidden text-slate-900">

                {/* Compact Admin Header */}
                <div className="bg-slate-900 px-4 py-2 flex items-center justify-between z-10 shrink-0 shadow-lg border-b border-white/5">
                    <div className="flex items-center gap-2.5">
                        <div className="bg-amber-500 p-1.5 rounded-lg text-white shadow-lg shadow-amber-500/20">
                            <Landmark size={16} />
                        </div>
                        <div>
                            <h1 className="text-[11px] font-black text-white tracking-tight leading-none uppercase">Mandatory Reserve Console</h1>
                            <div className="flex items-center gap-1.5 mt-0.5 text-[7px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                <ShieldCheck size={8} className="text-amber-400" /> Compulsory Deposit System
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={handleReset}
                            disabled={isPosting}
                            className="h-7 px-3 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest disabled:opacity-50"
                        >
                            <RotateCcw size={12} /> Reset
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={isPosting || isLoading}
                            className="h-7 px-4 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest shadow-lg shadow-amber-500/20 disabled:bg-slate-700"
                        >
                            {isPosting ? <Spin size="small" className="invert" /> : <Save size={12} />}
                            {isPosting ? 'Processing...' : 'Post Entry'}
                        </button>
                        <div className="h-4 w-px bg-slate-700 mx-1" />
                        <button
                            onClick={handleExit}
                            className="h-7 px-3 bg-rose-600/10 hover:bg-rose-600 text-rose-500 hover:text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest"
                        >
                            <X size={12} /> Exit
                        </button>
                    </div>
                </div>

                {/* Workspace */}
                <div className="flex-1 overflow-auto p-3 bg-slate-50/50">
                    <div className="max-w-7xl mx-auto space-y-3 pb-4">

                        {/* Control Panel */}
                        <motion.div
                            initial={{ opacity: 0, y: -5 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                        >
                            <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Wallet size={12} className="text-amber-600" />
                                    <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Deposit Configuration</span>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="flex items-center gap-1.5 border-r border-slate-200 pr-4 mr-1">
                                        <Users size={12} className="text-slate-400" />
                                        <span className="text-[10px] font-black text-slate-900">{members.length} <span className="text-slate-400 font-bold uppercase tracking-widest text-[8px]">Members Loaded</span></span>
                                    </div>
                                    <button
                                        onClick={distributeEqually}
                                        className="text-[8px] font-black text-amber-600 hover:text-amber-700 uppercase tracking-widest flex items-center gap-1 transition-colors"
                                    >
                                        <ArrowRightLeft size={10} /> Fast Distribute
                                    </button>
                                </div>
                            </div>

                            <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-6">
                                {/* Amount Input */}
                                <div className="space-y-1">
                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-1">
                                        <Banknote size={10} /> Total Distribution Amount
                                    </label>
                                    <div className="relative group">
                                        <Input
                                            value={formData.amount}
                                            onChange={(e) => updateField('amount', e.target.value)}
                                            className="h-10 border-slate-200 bg-slate-50/50 focus:bg-white inset-shadow-input pl-9 rounded-lg font-bold text-slate-700"
                                            placeholder="Enter total amount"
                                        />
                                        <span className="absolute left-3 top-2.5 text-xs font-bold text-slate-400">₹</span>
                                    </div>
                                </div>

                                {/* Income Head Selector */}
                                <div className="space-y-1">
                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-1">
                                        <Briefcase size={10} /> Income Ledger Head (Debit Side)
                                    </label>
                                    <Select
                                        value={formData.incomeHead || undefined}
                                        onChange={(val) => updateField('incomeHead', val)}
                                        className="w-full h-10 custom-select-premium"
                                        placeholder="Select GL Head"
                                        loading={isLoading}
                                    >
                                        {incomeHeads.map(head => (
                                            <Option key={head.code} value={head.code}>
                                                <span className="text-[10px] font-black text-slate-400 mr-2">{head.code}</span>
                                                <span className="font-bold">{head.name}</span>
                                            </Option>
                                        ))}
                                    </Select>
                                </div>

                                {/* Narration */}
                                <div className="space-y-1">
                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-1">
                                        <ShieldCheck size={10} /> Transaction Narration
                                    </label>
                                    <Input
                                        value={formData.narration}
                                        onChange={(e) => updateField('narration', e.target.value)}
                                        className="h-10 border-slate-200 bg-slate-50/50 focus:bg-white inset-shadow-input rounded-lg font-bold text-slate-700"
                                        placeholder="Enter narration"
                                    />
                                </div>
                            </div>
                        </motion.div>

                        {/* Transaction Grid */}
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden h-[500px] flex flex-col"
                        >
                            <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2 shrink-0">
                                <LayoutGrid size={12} className="text-slate-500" />
                                <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Transaction Matrix (Member Distribution)</span>
                            </div>

                            <div className="flex-1 p-0 overflow-hidden">
                                <Table
                                    columns={columns}
                                    dataSource={members.map(m => ({ ...m, key: m.memberNo }))}
                                    pagination={false}
                                    className="premium-table-integrated"
                                    size="small"
                                    loading={isLoading}
                                    scroll={{ y: 440 }}
                                    locale={{
                                        emptyText: (
                                            <div className="flex flex-col items-center justify-center text-slate-300 py-20 opacity-50">
                                                <LayoutGrid size={48} className="mb-2" />
                                                <span className="text-xs font-bold uppercase tracking-widest">No Active Members Found</span>
                                            </div>
                                        )
                                    }}
                                />
                            </div>
                        </motion.div>

                    </div>
                </div>

                {/* Global Footer Metadata */}
                <div className="px-5 py-2 bg-white border-t border-slate-100 flex items-center justify-between opacity-60 shrink-0">
                    <div className="flex items-center gap-3">
                        <Building2 size={11} className="text-slate-400" />
                        <div className="flex items-center gap-3">
                            <span className="text-[10px] font-black text-slate-800 uppercase tracking-tight leading-none">Treasury Dept</span>
                            <div className="w-px h-3 bg-slate-200" />
                            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                Mode: BULK DEPOSIT
                            </span>
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-amber-500 text-[8px] font-black uppercase tracking-widest">
                        <ShieldCheck size={12} /> Multi-Row Transaction Validation Active
                    </div>
                </div>

            </div>

            <style>{`
        .inset-shadow-input {
          box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.04) !important;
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
           font-size: 13px !important;
           color: #334155 !important;
           box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.04) !important;
        }
        
        .ant-select-focused .ant-select-selector {
           border-color: #eab308 !important;
           box-shadow: none !important;
        }

        .premium-table-integrated .ant-table-thead > tr > th {
           background: #f8fafc !important;
           border-bottom: 2px solid #f1f5f9 !important;
           padding: 12px 16px !important;
        }
        
        .premium-table-integrated .ant-table-tbody > tr > td {
           border-bottom: 1px solid #f8fafc !important;
           padding: 8px 16px !important;
        }

        .premium-table-integrated .ant-table-tbody > tr:hover > td {
           background: #fffbeb !important;
        }
      `}</style>
        </ConfigProvider>
    );
};

export default CompulsoryDepositForm;
