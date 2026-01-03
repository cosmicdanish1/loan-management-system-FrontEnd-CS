// components/PassTransactionsTable.tsx

import React from 'react';
import {
    ConfigProvider,
    Table,
    Button
} from 'antd';
import {
    FileText,
    RotateCcw,
    Download,
    X,
    ShieldCheck,
    Building2,
    Table as TableIcon
} from 'lucide-react';
import { motion } from 'framer-motion';
import { PassTransactionsHookReturn } from '../interface/PassTransactionsInterfaces';

const PassTransactionsTable: React.FC<PassTransactionsHookReturn> = ({
    transactionData,
    handleRefresh,
    handleExport,
    handleExit,
}) => {

    const columns = [
        { title: 'Tr. No.', dataIndex: 'trNo', key: 'trNo', width: 80, fixed: 'left' as const },
        { title: 'Voucher', dataIndex: 'vchrNo', key: 'vchrNo', width: 90 },
        { title: 'Member ID', dataIndex: 'mbNo', key: 'mbNo', width: 90 },
        { title: 'Beneficiary Name', dataIndex: 'name', key: 'name', width: 180 },
        { title: 'Accounts', dataIndex: 'noOfAcc', key: 'noOfAcc', width: 80, align: 'center' as const },
        { title: 'Head', dataIndex: 'head', key: 'head', width: 100 },
        { title: 'Type', dataIndex: 'transType', key: 'transType', width: 80 },
        {
            title: 'Amount',
            dataIndex: 'transAmount',
            key: 'transAmount',
            width: 110,
            align: 'right' as const,
            render: (val: string) => <span className="font-bold text-slate-700">{val}</span>
        },
        { title: 'V.Type', dataIndex: 'vchrTyp', key: 'vchrTyp', width: 80 },
        { title: 'Inst. No.', dataIndex: 'chequeNo', key: 'chequeNo', width: 100 },
        { title: 'Inst. Date', dataIndex: 'chequeDate', key: 'chequeDate', width: 100 },
        { title: 'Bank', dataIndex: 'bankName', key: 'bankName', width: 140 },
        {
            title: 'Status',
            dataIndex: 'passFlag',
            key: 'passFlag',
            width: 90,
            align: 'center' as const,
            render: (val: string) => <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-600 text-[9px] font-bold border border-emerald-100">{val || 'Pending'}</span>
        },
        { title: 'Remarks', dataIndex: 'narration', key: 'narration', width: 200 },
    ];

    return (
        <ConfigProvider
            theme={{
                token: {
                    colorPrimary: '#6366f1', // Indigo primary
                    borderRadius: 8,
                },
            }}
        >
            <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 overflow-hidden text-slate-900">

                {/* Compact Admin Header */}
                <div className="bg-slate-900 px-4 py-2 flex items-center justify-between z-10 shrink-0 shadow-lg border-b border-white/5">
                    <div className="flex items-center gap-2.5">
                        <div className="bg-indigo-500 p-1.5 rounded-lg text-white shadow-lg shadow-indigo-500/20">
                            <FileText size={16} />
                        </div>
                        <div>
                            <h1 className="text-[11px] font-black text-white tracking-tight leading-none uppercase">Transaction Ledger</h1>
                            <div className="flex items-center gap-1.5 mt-0.5 text-[7px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                <ShieldCheck size={8} className="text-indigo-400" /> Digital Passbook Record
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button onClick={handleRefresh} className="h-7 px-3 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
                            <RotateCcw size={12} /> Refresh
                        </button>
                        <button onClick={handleExport} className="h-7 px-4 bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest shadow-lg shadow-indigo-500/20">
                            <Download size={12} /> Export Data
                        </button>
                        <div className="h-4 w-px bg-slate-700 mx-1" />
                        <button onClick={handleExit} className="h-7 px-3 bg-rose-600/10 hover:bg-rose-600 text-rose-500 hover:text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
                            <X size={12} /> Exit
                        </button>
                    </div>
                </div>

                {/* Workspace */}
                <div className="flex-1 overflow-auto p-3 bg-slate-50/50">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.99 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col h-full"
                    >
                        <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center justify-between shrink-0">
                            <div className="flex items-center gap-2">
                                <TableIcon size={12} className="text-indigo-600" />
                                <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Master Transaction Registry</span>
                            </div>
                            <span className="text-[9px] font-bold text-slate-400 text-[7px] bg-white border border-slate-200 rounded px-1.5 py-0.5">
                                {transactionData.length} RECORDS FOUND
                            </span>
                        </div>

                        <div className="flex-1 overflow-auto p-0">
                            <Table
                                columns={columns}
                                dataSource={transactionData}
                                pagination={false}
                                className="premium-monitor-table"
                                size="small"
                                scroll={{ x: 1500, y: 'calc(100vh - 140px)' }}
                                locale={{
                                    emptyText: (
                                        <div className="flex flex-col items-center justify-center text-slate-300 py-20 opacity-50">
                                            <FileText size={48} className="mb-2" />
                                            <span className="text-xs font-bold uppercase tracking-widest">No Transactions Found</span>
                                        </div>
                                    )
                                }}
                            />
                        </div>
                    </motion.div>
                </div>

                {/* Global Footer Metadata */}
                <div className="px-5 py-2 bg-white border-t border-slate-100 flex items-center justify-between opacity-60 shrink-0">
                    <div className="flex items-center gap-3">
                        <Building2 size={11} className="text-slate-400" />
                        <div className="flex items-center gap-3">
                            <span className="text-[10px] font-black text-slate-800 uppercase tracking-tight leading-none">Accounts Dept</span>
                            <div className="w-px h-3 bg-slate-200" />
                            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                View: READ-ONLY
                            </span>
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-indigo-500 text-[8px] font-black uppercase tracking-widest">
                        <ShieldCheck size={12} /> Encrypted
                    </div>
                </div>

            </div>

            <style>{`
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

        .premium-monitor-table .ant-table-tbody > tr:hover > td {
           background: #f1f5f9 !important;
        }
      `}</style>
        </ConfigProvider>
    );
};

export default PassTransactionsTable;
