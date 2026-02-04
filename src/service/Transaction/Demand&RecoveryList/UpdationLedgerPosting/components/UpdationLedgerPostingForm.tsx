// components/UpdationLedgerPostingForm.tsx

import React from 'react';
import {
    ConfigProvider,
    Select,
    Input,
    Radio,
    Table,
    Badge
} from 'antd';
import {
    BookOpenCheck,
    RotateCcw,
    Save,
    X,
    ShieldCheck,
    Building2,
    CalendarDays,
    Building,
    UserSearch,
    Wallet,
    Coins,
    ArrowRightLeft,
    LayoutList
} from 'lucide-react';
import { motion } from 'framer-motion';
import { UpdationLedgerPostingHookReturn, LedgerRecord } from '../interface/UpdationLedgerPostingInterfaces';

const { Option } = Select;

const UpdationLedgerPostingForm: React.FC<UpdationLedgerPostingHookReturn> = ({
    formData,
    records,
    selectedRecordKeys,
    updateField,
    handleSearch,
    handlePosting,
    handleReset,
    handleRowSelection,
    handleExit,
}) => {

    const columns = [
        {
            title: 'HEAD NAME',
            dataIndex: 'headName',
            width: '30%',
            render: (text: string) => <span className="font-bold text-slate-700">{text}</span>
        },
        {
            title: 'BALANCE',
            dataIndex: 'balance',
            align: 'right' as const,
            width: '15%',
            render: (val: number) => <span className="font-mono font-medium text-slate-600">{val.toLocaleString()}</span>
        },
        {
            title: 'DEMAND SENT',
            dataIndex: 'demandSend',
            align: 'right' as const,
            width: '15%',
            render: (val: number) => <span className="font-mono font-medium text-blue-600">{val.toLocaleString()}</span>
        },
        {
            title: 'RECEIVED',
            dataIndex: 'demandReceived',
            align: 'right' as const,
            width: '15%',
            render: (val: number) => <span className="font-mono font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">{val.toLocaleString()}</span>
        },
        {
            title: 'SHORTFALL',
            dataIndex: 'shortRecovery',
            align: 'right' as const,
            width: '15%',
            render: (val: number) => <span className={`font-mono font-bold ${val > 0 ? 'text-rose-500' : 'text-slate-300'}`}>{val.toLocaleString()}</span>
        },
    ];

    return (
        <ConfigProvider
            theme={{
                token: {
                    colorPrimary: '#ea580c', // Orange primary for Ledger/Updates
                    borderRadius: 8,
                },
            }}
        >
            <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-orange-100 overflow-hidden text-slate-900">

                {/* Compact Admin Header */}
                <div className="bg-slate-900 px-4 py-2 flex items-center justify-between z-10 shrink-0 shadow-lg border-b border-white/5">
                    <div className="flex items-center gap-2.5">
                        <div className="bg-orange-500 p-1.5 rounded-lg text-white shadow-lg shadow-orange-500/20">
                            <BookOpenCheck size={16} />
                        </div>
                        <div>
                            <h1 className="text-[11px] font-black text-white tracking-tight leading-none uppercase">Ledger Post-Check</h1>
                            <div className="flex items-center gap-1.5 mt-0.5 text-[7px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                <ShieldCheck size={8} className="text-orange-400" /> Recovery Reconciliation
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button onClick={handleReset} className="h-7 px-3 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
                            <RotateCcw size={12} /> Reset
                        </button>
                        <button onClick={handlePosting} className="h-7 px-4 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest shadow-lg shadow-orange-500/20">
                            <Save size={12} /> Update Ledger
                        </button>
                        <div className="h-4 w-px bg-slate-700 mx-1" />
                        <button onClick={handleExit} className="h-7 px-3 bg-rose-600/10 hover:bg-rose-600 text-rose-500 hover:text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
                            <X size={12} /> Exit
                        </button>
                    </div>
                </div>

                {/* Workspace */}
                <div className="flex-1 overflow-auto p-3 bg-slate-50/50">
                    <div className="max-w-7xl mx-auto space-y-3 pb-6">

                        {/* Context Control Bar */}
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="grid grid-cols-1 lg:grid-cols-12 gap-3"
                        >
                            {/* Left: Period & Branch */}
                            <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl shadow-sm p-3 flex items-center gap-4">
                                <div className="flex items-center gap-2 shrink-0">
                                    <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400">
                                        <CalendarDays size={16} />
                                    </div>
                                    <div className="space-y-0.5">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Period</label>
                                        <div className="flex gap-2">
                                            <Select value={formData.month} onChange={(v) => updateField('month', v)} size="small" className="w-20 font-bold" bordered={false}>
                                                {['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN'].map(m => <Option key={m} value={m}>{m}</Option>)}
                                            </Select>
                                            <Select value={formData.year} onChange={(v) => updateField('year', v)} size="small" className="w-20 font-bold" bordered={false}>
                                                {['2025', '2026'].map(y => <Option key={y} value={y}>{y}</Option>)}
                                            </Select>
                                        </div>
                                    </div>
                                </div>

                                <div className="w-px h-8 bg-slate-100" />

                                <div className="flex-1 flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-lg bg-orange-50 flex items-center justify-center text-orange-500">
                                        <Building size={16} />
                                    </div>
                                    <div className="flex-1 space-y-0.5">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Branch Office</label>
                                        <Select
                                            value={formData.branch}
                                            onChange={(v) => updateField('branch', v)}
                                            className="w-full font-bold custom-select-borderless"
                                            placeholder="Select Branch..."
                                            bordered={false}
                                        >
                                            <Option value="BR-001">Main Branch (001)</Option>
                                            <Option value="BR-002">City Center (002)</Option>
                                        </Select>
                                    </div>
                                </div>
                            </div>

                            {/* Right: Payment Mode */}
                            <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl shadow-sm p-3 flex flex-col justify-center">
                                <div className="flex items-center justify-between mb-1">
                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                                        <Wallet size={10} /> Mode of Receipt
                                    </label>
                                </div>
                                <Radio.Group
                                    value={formData.modeOfReceipt}
                                    onChange={(e) => updateField('modeOfReceipt', e.target.value)}
                                    className="w-full flex"
                                    buttonStyle="solid"
                                >
                                    <Radio.Button value="CASH" className="flex-1 text-center text-[10px] font-bold">CASH</Radio.Button>
                                    <Radio.Button value="BANK" className="flex-1 text-center text-[10px] font-bold">BANK</Radio.Button>
                                    <Radio.Button value="OTHER" className="flex-1 text-center text-[10px] font-bold">OTHER</Radio.Button>
                                </Radio.Group>
                            </div>
                        </motion.div>

                        {/* Member Range & Head Selection */}
                        <motion.div
                            initial={{ opacity: 0, y: -5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="grid grid-cols-1 md:grid-cols-2 gap-3"
                        >
                            {/* Member Range */}
                            <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-4 relative overflow-hidden group">
                                <div className="absolute top-0 right-0 p-3 opacity-5 group-hover:opacity-10 transition-opacity">
                                    <UserSearch size={64} />
                                </div>
                                <div className="flex items-center gap-2 mb-3">
                                    <UserSearch size={14} className="text-slate-500" />
                                    <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Member Range</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="flex-1 space-y-1">
                                        <label className="text-[9px] font-bold text-slate-400 ml-1">FROM</label>
                                        <Input
                                            value={formData.fromMember}
                                            onChange={(e) => updateField('fromMember', e.target.value)}
                                            className="font-bold border-slate-200 bg-slate-50 focus:bg-white"
                                        />
                                    </div>
                                    <div className="pt-5 text-slate-300">
                                        <ArrowRightLeft size={16} />
                                    </div>
                                    <div className="flex-1 space-y-1">
                                        <label className="text-[9px] font-bold text-slate-400 ml-1">TO</label>
                                        <Input
                                            value={formData.toMember}
                                            onChange={(e) => updateField('toMember', e.target.value)}
                                            className="font-bold border-slate-200 bg-slate-50 focus:bg-white"
                                        />
                                    </div>
                                    <button onClick={handleSearch} className="mt-5 w-10 h-9 bg-slate-900 text-white rounded-lg flex items-center justify-center hover:bg-slate-800 transition-colors">
                                        <UserSearch size={16} />
                                    </button>
                                </div>
                            </div>

                            {/* Ledger Head & Amount */}
                            <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-4 flex flex-col justify-between">
                                <div className="flex gap-4">
                                    <div className="flex-1 space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-1">
                                            <LayoutList size={10} /> Ledger Head
                                        </label>
                                        <Select
                                            value={formData.head}
                                            onChange={(v) => updateField('head', v)}
                                            className="w-full font-bold"
                                            placeholder="Select Head..."
                                        >
                                            <Option value="HEAD-01">Principal Recovery</Option>
                                            <Option value="HEAD-02">Interest Suspense</Option>
                                        </Select>
                                    </div>
                                    <div className="w-1/3 space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-1">
                                            <Coins size={10} /> Batch Total
                                        </label>
                                        <Input
                                            value={formData.totalOfficeAmount}
                                            onChange={(e) => updateField('totalOfficeAmount', e.target.value)}
                                            prefix={<span className="text-slate-400 font-bold text-xs">₹</span>}
                                            className="font-black text-slate-700 border-orange-200 bg-orange-50/30 focus:bg-white focus:border-orange-500"
                                        />
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        {/* Data Table */}
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col"
                        >
                            <div className="bg-slate-50 px-4 py-2 border-b border-slate-100 flex items-center justify-between shrink-0">
                                <div className="flex items-center gap-2">
                                    <BookOpenCheck size={14} className="text-orange-600" />
                                    <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Reconciliation Matrix</span>
                                </div>
                                <span className="bg-white border border-slate-200 px-2 py-0.5 rounded text-[9px] font-bold text-slate-500">
                                    {selectedRecordKeys.length} / {records.length} SELECTED
                                </span>
                            </div>

                            <Table
                                rowSelection={{
                                    type: 'checkbox',
                                    selectedRowKeys: selectedRecordKeys,
                                    onChange: handleRowSelection,
                                }}
                                columns={columns}
                                dataSource={records}
                                rowKey="id"
                                pagination={false}
                                size="small"
                                className="premium-monitor-table"
                            />
                        </motion.div>
                    </div>
                </div>

                {/* Global Footer Metadata */}
                <div className="px-5 py-2 bg-white border-t border-slate-100 flex items-center justify-between opacity-60 shrink-0">
                    <div className="flex items-center gap-3">
                        <Building2 size={11} className="text-slate-400" />
                        <div className="flex items-center gap-3">
                            <span className="text-[10px] font-black text-slate-800 uppercase tracking-tight leading-none">Accounts Dept</span>
                            <div className="w-px h-3 bg-slate-200" />
                            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                Mode: UPDATE
                            </span>
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-orange-500 text-[8px] font-black uppercase tracking-widest">
                        <ShieldCheck size={12} /> Audit Trail Active
                    </div>
                </div>

            </div>

            <style>{`
        .custom-select-borderless .ant-select-selector {
           background-color: transparent !important;
           border: none !important;
           box-shadow: none !important;
           padding-left: 0 !important;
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
          padding: 6px 12px !important;
          border-bottom: 1px solid #f8fafc !important;
          font-size: 10px !important;
        }

        .premium-monitor-table .ant-table-row-selected > td {
           background-color: #fff7ed !important;
        }
      `}</style>
        </ConfigProvider>
    );
};

export default UpdationLedgerPostingForm;
