// components/ModifyShortRecoveryForm.tsx

import React from 'react';
import {
    ConfigProvider,
    Select,
    Input,
    Button,
    Badge,
    Table,
    Tag
} from 'antd';
import {
    Banknote,
    RotateCcw,
    CheckCircle2,
    X,
    ShieldCheck,
    Building2,
    AlertCircle,
    TrendingDown,
    Search
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ModifyShortRecoveryHookReturn } from '../interface/ModifyShortRecoveryInterfaces';

const { Option } = Select;
const { TextArea } = Input;

const ModifyShortRecoveryForm: React.FC<ModifyShortRecoveryHookReturn> = ({
    formData,
    updateField,
    shortRecoveryList,
    selectedRecord,
    handleSelectRecord,
    handleSaveAdjustment,
    handleRefresh,
    handleExit,
}) => {

    // Table Columns
    const columns = [
        {
            title: 'MEMBER',
            dataIndex: 'memberNo',
            key: 'memberNo',
            render: (text: string, record: any) => (
                <div className="flex flex-col">
                    <span className="text-[10px] font-black text-slate-700">{text}</span>
                    <span className="text-[9px] font-bold text-slate-400">{record.memberName}</span>
                </div>
            ),
            width: 100
        },
        {
            title: 'TYPE',
            dataIndex: 'recoveryType',
            key: 'recoveryType',
            render: (text: string) => (
                <span className="text-[9px] font-bold text-slate-500 uppercase">{text}</span>
            ),
            width: 80
        },
        {
            title: 'SHORTFALL',
            dataIndex: 'shortfallAmount',
            key: 'shortfallAmount',
            render: (amount: number) => (
                <div className="flex items-center gap-1 text-rose-500">
                    <TrendingDown size={10} />
                    <span className="text-[10px] font-black">{amount.toLocaleString()}</span>
                </div>
            ),
            align: 'right' as const,
            width: 90
        },
        {
            title: 'STATUS',
            dataIndex: 'status',
            key: 'status',
            render: (status: string) => (
                <Tag color={status === 'Adjusted' ? 'success' : 'warning'} className="text-[8px] font-black uppercase m-0">
                    {status}
                </Tag>
            ),
            align: 'center' as const,
            width: 70
        },
    ];

    return (
        <ConfigProvider
            theme={{
                token: {
                    colorPrimary: '#10b981', // Emerald-500 primary
                    borderRadius: 6,
                    fontFamily: "'Inter', sans-serif",
                },
                components: {
                    Table: {
                        headerBg: '#f0fdf4', // Emerald-50
                        headerColor: '#047857', // Emerald-700
                        headerBorderRadius: 6,
                        borderColor: '#e2e8f0',
                        rowHoverBg: '#ecfdf5',
                        cellPaddingBlockSM: 6,
                    }
                }
            }}
        >
            <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-emerald-100 overflow-hidden text-slate-900">

                {/* Compact Admin Header */}
                <div className="bg-slate-900 px-4 py-2 flex items-center justify-between z-10 shrink-0 shadow-lg border-b border-white/5">
                    <div className="flex items-center gap-2.5">
                        <div className="bg-emerald-500 p-1.5 rounded-lg text-white shadow-lg shadow-emerald-500/20">
                            <Banknote size={16} />
                        </div>
                        <div>
                            <h1 className="text-[11px] font-black text-white tracking-tight leading-none uppercase">Short Recovery Fix</h1>
                            <div className="flex items-center gap-1.5 mt-0.5 text-[7px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                <ShieldCheck size={8} className="text-emerald-400" /> Fin-Ops Authorization
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button onClick={handleRefresh} className="h-7 px-3 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
                            <RotateCcw size={12} /> Sync List
                        </button>
                        <div className="h-4 w-px bg-slate-700 mx-1" />
                        <button onClick={handleExit} className="h-7 px-3 bg-rose-600/10 hover:bg-rose-600 text-rose-500 hover:text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
                            <X size={12} /> Exit
                        </button>
                    </div>
                </div>

                {/* Workspace */}
                <div className="flex-1 overflow-auto p-2 bg-slate-50/50">
                    <div className="h-full grid grid-cols-12 gap-3">

                        {/* Left Panel: Search & List */}
                        <div className="col-span-5 flex flex-col gap-3 h-full">

                            {/* Filter Card */}
                            <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-3">
                                <div className="flex items-center justify-between mb-2 border-b border-slate-100 pb-2">
                                    <div className="flex items-center gap-2">
                                        <Search size={14} className="text-emerald-600" />
                                        <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Scope</span>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-3 mb-1">
                                    <Select value={formData.wing} onChange={(v) => updateField('wing', v)} size="small" className="w-full font-bold">
                                        {['Wing A', 'Wing B', 'Wing C'].map(w => <Option key={w} value={w}>{w}</Option>)}
                                    </Select>
                                    <div className="flex gap-2">
                                        <Select value={formData.month} onChange={(v) => updateField('month', v)} size="small" className="flex-1 font-bold" bordered={false}>
                                            {['APR', 'MAY'].map(m => <Option key={m} value={m}>{m}</Option>)}
                                        </Select>
                                        <Select value={formData.year} onChange={(v) => updateField('year', v)} size="small" className="flex-1 font-bold" bordered={false}>
                                            {['2025'].map(y => <Option key={y} value={y}>{y}</Option>)}
                                        </Select>
                                    </div>
                                </div>
                            </div>

                            {/* Pending List */}
                            <div className="bg-white border border-slate-200 rounded-lg shadow-sm flex-1 overflow-hidden flex flex-col">
                                <div className="px-3 py-2 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Pending Adjustments</span>
                                    <Badge count={shortRecoveryList.filter(i => i.status === 'Pending').length} color="#10b981" />
                                </div>
                                <div className="flex-1 overflow-auto">
                                    <Table
                                        columns={columns}
                                        dataSource={shortRecoveryList}
                                        size="small"
                                        pagination={false}
                                        rowKey="id"
                                        scroll={{ x: '100%' }}
                                        onRow={(record) => ({
                                            onClick: () => handleSelectRecord(record),
                                            className: `cursor-pointer transition-colors hover:bg-emerald-50 ${selectedRecord?.id === record.id ? 'bg-emerald-50 ring-1 ring-inset ring-emerald-200' : ''}`
                                        })}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Right Panel: Adjustment Detail */}
                        <div className="col-span-7 h-full">
                            <AnimatePresence mode="wait">
                                {selectedRecord ? (
                                    <motion.div
                                        key={selectedRecord.id}
                                        initial={{ opacity: 0, x: 10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: -10 }}
                                        className="bg-white border border-slate-200 rounded-lg shadow-lg h-full p-4 flex flex-col relative overflow-hidden"
                                    >
                                        {/* Decorative BG */}
                                        <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-50 rounded-bl-full -mr-8 -mt-8 opacity-50 pointer-events-none" />

                                        <div className="flex items-center gap-3 border-b border-slate-100 pb-3 mb-4 relative z-10">
                                            <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 shadow-sm border border-emerald-200">
                                                <AlertCircle size={20} />
                                            </div>
                                            <div>
                                                <h2 className="text-sm font-bold text-slate-800 leading-tight">Recovery Shortfall Detected</h2>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <span className="bg-slate-100 text-slate-500 text-[9px] font-black px-1.5 py-0.5 rounded uppercase tracking-wide">{selectedRecord.memberNo}</span>
                                                    <span className="text-slate-400 text-[10px] font-medium">{selectedRecord.memberName}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4 mb-4 relative z-10">
                                            <div className="space-y-3">
                                                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 flex items-center justify-between">
                                                    <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Expected</label>
                                                    <span className="text-base font-bold text-slate-700">{selectedRecord.expectedAmount.toLocaleString()}</span>
                                                </div>
                                                <div className="bg-emerald-50 p-3 rounded-lg border border-emerald-100 flex items-center justify-between">
                                                    <label className="text-[8px] font-black text-emerald-600 uppercase tracking-widest">Recovered</label>
                                                    <span className="text-base font-bold text-emerald-700">{selectedRecord.recoveredAmount.toLocaleString()}</span>
                                                </div>
                                            </div>
                                            <div className="flex flex-col justify-center gap-1">
                                                <div className="text-center">
                                                    <span className="text-[8px] font-black text-rose-500 uppercase tracking-widest block mb-1">Shortfall Amount</span>
                                                    <span className="text-3xl font-black text-rose-500 tracking-tight">-{selectedRecord.shortfallAmount.toLocaleString()}</span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Actions */}
                                        <div className="mt-auto space-y-3 relative z-10">
                                            <div className="space-y-1">
                                                <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest ml-1">Adjustment Reason</label>
                                                <TextArea
                                                    value={formData.adjustmentReason}
                                                    onChange={(e) => updateField('adjustmentReason', e.target.value)}
                                                    placeholder="Enter reason for modifying this record..."
                                                    rows={3}
                                                    className="bg-slate-50 border-slate-200 font-medium text-xs focus:bg-white p-2"
                                                />
                                            </div>

                                            <Button
                                                type="primary"
                                                onClick={handleSaveAdjustment}
                                                disabled={selectedRecord.status === 'Adjusted'}
                                                className="w-full h-8 bg-emerald-500 hover:bg-emerald-600 shadow-lg shadow-emerald-500/20 text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-2"
                                            >
                                                <CheckCircle2 size={12} /> Confirm Adjustment
                                            </Button>
                                        </div>

                                    </motion.div>
                                ) : (
                                    <div className="h-full flex flex-col items-center justify-center text-slate-300 border border-dashed border-slate-200 rounded-lg bg-slate-50/50">
                                        <Search size={32} className="mb-2 opacity-50" />
                                        <span className="text-[10px] font-bold uppercase tracking-widest">Select a record to modify</span>
                                    </div>
                                )}
                            </AnimatePresence>
                        </div>

                    </div>
                </div>

                {/* Global Footer Metadata */}
                <div className="px-5 py-2 bg-white border-t border-slate-100 flex items-center justify-between opacity-60 shrink-0">
                    <div className="flex items-center gap-3">
                        <Building2 size={11} className="text-slate-400" />
                        <div className="flex items-center gap-3">
                            <span className="text-[10px] font-black text-slate-800 uppercase tracking-tight leading-none">Recoveries</span>
                            <div className="w-px h-3 bg-slate-200" />
                            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                Mode: SUPERVISOR
                            </span>
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-emerald-600 text-[8px] font-black uppercase tracking-widest">
                        <ShieldCheck size={12} /> Detailed Log
                    </div>
                </div>

            </div>

            <style>{`
        .ant-table-wrapper .ant-table-pagination.ant-pagination {
          margin: 10px 0 !important;
        }
      `}</style>
        </ConfigProvider>
    );
};

export default ModifyShortRecoveryForm;
