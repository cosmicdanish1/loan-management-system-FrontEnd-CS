// components/PassTransactionsTable.tsx

import React, { useState } from 'react';
import {
    ConfigProvider,
    Table,
    Button,
    Input,
    Tag,
    Space,
    Tooltip
} from 'antd';
import {
    RotateCcw,
    X,
    ShieldCheck,
    Building2,
    Table as TableIcon,
    Search,
    CheckCircle2,
    Eye,
    Trash2
} from 'lucide-react';
import { motion } from 'framer-motion';
import { PassTransactionsHookReturn, TransactionEntry } from '../interface/PassTransactionsInterfaces';
import dayjs from 'dayjs';

const PassTransactionsTable: React.FC<PassTransactionsHookReturn> = ({
    transactionData,
    isLoading,
    handleRefresh,
    handlePass,
    handleDelete,
    handleExit,
}) => {
    const [searchText, setSearchText] = useState('');

    const filteredData = transactionData.filter(item =>
        item.voucherNo.toLowerCase().includes(searchText.toLowerCase()) ||
        item.memberName.toLowerCase().includes(searchText.toLowerCase()) ||
        (item.loanCaseNo || '').toLowerCase().includes(searchText.toLowerCase())
    );

    const columns = [
        {
            title: 'Tr. No.',
            dataIndex: 'trNo',
            key: 'trNo',
            width: 70,
            fixed: 'left' as const,
            render: (text: string) => <span className="text-slate-400 text-[9px] font-bold"># {text || '-'}</span>
        },
        {
            title: 'Vchr No.',
            dataIndex: 'voucherNo',
            key: 'voucherNo',
            width: 100,
            fixed: 'left' as const,
            render: (text: string) => <span className="font-black text-indigo-600 tracking-tight text-[10px]">{text}</span>
        },
        {
            title: 'MB No.',
            dataIndex: 'memberNo',
            key: 'memberNo',
            width: 90,
            render: (text: string) => <span className="font-black text-slate-600 text-[9px]">{text}</span>
        },
        {
            title: 'Name',
            dataIndex: 'memberName',
            key: 'memberName',
            width: 180,
            render: (text: string) => <span className="font-black text-slate-800 uppercase text-[9px]">{text}</span>
        },
        {
            title: 'No.Of Acc',
            dataIndex: 'noOfAcc',
            key: 'noOfAcc',
            width: 80,
            align: 'center' as const,
            render: (text: string) => <span className="font-black text-[9px]">{text}</span>
        },
        {
            title: 'Head',
            dataIndex: 'head',
            key: 'head',
            width: 130,
            render: (text: string) => <span className="text-indigo-600 font-black text-[9px]">{text}</span>
        },
        {
            title: 'Trans Type',
            dataIndex: 'transType',
            key: 'transType',
            width: 90,
            render: (text: string) => (
                <Tag color={text === 'Payment' ? 'volcano' : 'cyan'} className="text-[8px] font-black uppercase tracking-wider">
                    {text}
                </Tag>
            )
        },
        {
            title: 'Trans Amount',
            dataIndex: 'amount',
            key: 'amount',
            width: 120,
            align: 'right' as const,
            render: (val: number) => <span className="font-black text-slate-800 text-[9px]">₹ {val.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
        },
        {
            title: 'Vchr Typ',
            dataIndex: 'vchrType',
            key: 'vchrType',
            width: 90,
            render: (text: string) => <span className="text-[8px] font-black uppercase text-slate-500">{text}</span>
        },
        {
            title: 'Cheque No.',
            dataIndex: 'chequeNo',
            key: 'chequeNo',
            width: 100,
            render: (text: string) => <span className="text-[9px] font-bold">{text || '-'}</span>
        },
        {
            title: 'Cheque Date',
            dataIndex: 'chequeDate',
            key: 'chequeDate',
            width: 100,
            render: (date: string) => <span className="text-[9px] font-bold">{date ? dayjs(date).format('DD/MM/YYYY') : '-'}</span>
        },
        {
            title: 'Cheque Amount',
            dataIndex: 'chequeAmount',
            key: 'chequeAmount',
            width: 120,
            align: 'right' as const,
            render: (val: number) => val ? <span className="font-black text-slate-700 text-[9px]">₹ {val.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span> : <span className="text-[9px]">-</span>
        },
        {
            title: 'Bank Name',
            dataIndex: 'bankName',
            key: 'bankName',
            width: 160,
            render: (text: string) => <span className="text-[9px] font-bold">{text || '-'}</span>
        },
        {
            title: 'Pass Flag',
            dataIndex: 'passFlag',
            key: 'passFlag',
            width: 90,
            align: 'center' as const,
            render: (text: string) => (
                <Tag className="bg-amber-50 text-amber-600 border-amber-100 text-[8px] font-black uppercase tracking-widest px-1.5 py-0 rounded-full">
                    {text || 'Pending'}
                </Tag>
            )
        },
        {
            title: 'Narration',
            dataIndex: 'narration',
            key: 'narration',
            width: 220,
            render: (text: string) => <span className="text-[9px] font-medium">{text || '-'}</span>
        },
        {
            title: 'Action',
            key: 'action',
            width: 110,
            fixed: 'right' as const,
            align: 'center' as const,
            render: (_: any, record: TransactionEntry) => (
                <Space size="small">
                    <Tooltip title="View Details">
                        <Button
                            type="text"
                            size="small"
                            icon={<Eye size={12} className="text-slate-400" />}
                            className="hover:bg-slate-100 h-6 w-6 p-0 flex items-center justify-center"
                        />
                    </Tooltip>
                    <Button
                        type="primary"
                        size="small"
                        danger
                        icon={<Trash2 size={10} />}
                        onClick={() => handleDelete(record.voucherNo)}
                        className="bg-rose-500 hover:bg-rose-600 border-0 flex items-center gap-1 text-[8px] font-black uppercase tracking-widest h-6 px-2 rounded-lg"
                    >
                        Reject
                    </Button>
                    <Button
                        type="primary"
                        size="small"
                        icon={<CheckCircle2 size={10} />}
                        onClick={() => handlePass(record.voucherNo)}
                        className="bg-emerald-500 hover:bg-emerald-600 border-0 flex items-center gap-1 text-[8px] font-black uppercase tracking-widest h-6 px-2 rounded-lg pulse-safe"
                    >
                        Pass
                    </Button>
                </Space>
            )
        }
    ];

    return (
        <ConfigProvider
            theme={{
                token: {
                    colorPrimary: '#6366f1',
                    borderRadius: 8,
                },
            }}
        >
            <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 overflow-hidden text-slate-900">

                {/* Compact Admin Header */}
                <div className="bg-slate-900 px-3 py-1.5 flex items-center justify-between z-10 shrink-0 shadow-xl border-b border-white/5">
                    <div className="flex items-center gap-2">
                        <div className="bg-gradient-to-br from-indigo-500 to-violet-600 p-1.5 rounded-lg text-white shadow-lg shadow-indigo-500/20">
                            <ShieldCheck size={16} />
                        </div>
                        <div>
                            <h1 className="text-[10px] font-black text-white tracking-tight leading-none uppercase">Pass Transactions</h1>
                            <div className="flex items-center gap-1 mt-0.5 text-[7px] font-black text-slate-400 uppercase tracking-[0.2em] leading-none">
                                <Building2 size={7} className="text-indigo-400" /> Voucher Authorization Portal
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <div className="relative group mr-2">
                            <Search className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-500 group-hover:text-indigo-400 transition-colors" size={12} />
                            <Input
                                placeholder="Search Vouchers, Members, Cases..."
                                className="h-7 w-56 bg-white/5 border-white/10 text-white pl-8 text-[9px] font-bold rounded-lg placeholder:text-slate-600 focus:bg-white/10 transition-all border-0 focus:ring-1 focus:ring-indigo-500"
                                value={searchText}
                                onChange={e => setSearchText(e.target.value)}
                            />
                        </div>

                        <button onClick={handleRefresh} className="h-7 px-3 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest border border-white/5">
                            <RotateCcw size={12} className={isLoading ? 'animate-spin' : ''} /> Refresh
                        </button>

                        <div className="h-5 w-px bg-slate-700 mx-1" />

                        <button onClick={handleExit} className="h-7 px-3 bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
                            <X size={12} /> Exit
                        </button>
                    </div>
                </div>

                {/* Workspace */}
                <div className="flex-1 overflow-auto p-2 lg:p-3 bg-slate-50/50">
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col h-full"
                    >
                        <div className="bg-slate-50 px-3 py-1.5 border-b border-slate-200 flex items-center justify-between shrink-0">
                            <div className="flex items-center gap-2">
                                <div className="bg-white p-1 rounded-lg border border-slate-200">
                                    <TableIcon size={12} className="text-indigo-600" />
                                </div>
                                <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Pending Voucher Registry</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="flex items-center gap-1.5">
                                    <div className="w-1.5 h-1.5 rounded-full bg-amber-400 shadow-sm animate-pulse"></div>
                                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{filteredData.length} Awaiting Authorization</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex-1 overflow-auto p-0 border-0">
                            <Table
                                columns={columns}
                                dataSource={filteredData}
                                pagination={false}
                                loading={isLoading}
                                className="pass-transaction-table"
                                size="small"
                                scroll={{ x: 1200, y: 'calc(100vh - 180px)' }}
                                locale={{
                                    emptyText: (
                                        <div className="flex flex-col items-center justify-center text-slate-300 py-20 opacity-80">
                                            <div className="bg-slate-50 p-4 rounded-full mb-3">
                                                <CheckCircle2 size={36} className="text-slate-200" />
                                            </div>
                                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">All caught up! No pending transactions.</span>
                                        </div>
                                    )
                                }}
                            />
                        </div>
                    </motion.div>
                </div>

                {/* Metadata Footer */}
                <div className="px-3 py-1.5 bg-white border-t border-slate-200 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1.5 px-2 py-0.5 bg-slate-50 rounded-lg border border-slate-100">
                            <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Dept:</span>
                            <span className="text-[9px] font-black text-slate-700">Accounts & Audit</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-indigo-500 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
                        <ShieldCheck size={12} />
                        <span className="text-[8px] font-black uppercase tracking-widest italic">Secure Authorization Layer Active</span>
                    </div>
                </div>

            </div>

            <style>{`
                .pass-transaction-table .ant-table-thead > tr > th {
                    background: #f8fafc !important;
                    color: #64748b !important;
                    font-size: 8px !important;
                    font-weight: 900 !important;
                    text-transform: uppercase !important;
                    letter-spacing: 0.1em !important;
                    border-bottom: 2px solid #f1f5f9 !important;
                    padding: 8px 12px !important;
                }

                .pass-transaction-table .ant-table-tbody > tr > td {
                    padding: 6px 12px !important;
                    border-bottom: 1px solid #f8fafc !important;
                    font-size: 9px !important;
                    font-weight: 600 !important;
                }

                .pass-transaction-table .ant-table-tbody > tr:hover > td {
                    background: #f1f5f9/30 !important;
                }
                
                .pass-transaction-table .ant-table-cell-fix-left,
                .pass-transaction-table .ant-table-cell-fix-right {
                    background: white !important;
                }

                .pass-transaction-table .ant-table-row:hover .ant-table-cell-fix-left,
                .pass-transaction-table .ant-table-row:hover .ant-table-cell-fix-right {
                    background: #f8fafc !important;
                }
            `}</style>
        </ConfigProvider>
    );
};

export default PassTransactionsTable;
