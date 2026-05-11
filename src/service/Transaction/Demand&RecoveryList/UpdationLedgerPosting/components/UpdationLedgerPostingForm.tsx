// components/UpdationLedgerPostingForm.tsx - ULTRA-COMPACT REWRITE

import React from 'react';
import { ConfigProvider, Select, Input, Radio, Table } from 'antd';
import { BookOpenCheck, RotateCcw, Save, X, UserSearch } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { UpdationLedgerPostingHookReturn } from '../interface/UpdationLedgerPostingInterfaces';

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
            render: (text: string) => <span className="font-black text-slate-900" style={{ fontSize: '10px' }}>{text}</span>
        },
        {
            title: 'BALANCE',
            dataIndex: 'balance',
            align: 'right' as const,
            width: '15%',
            render: (val: number) => <span className="font-black text-slate-700" style={{ fontSize: '10px' }}>{val.toLocaleString()}</span>
        },
        {
            title: 'DEMAND SEND',
            dataIndex: 'demandSend',
            align: 'right' as const,
            width: '15%',
            render: (val: number) => <span className="font-black text-blue-600" style={{ fontSize: '10px' }}>{val.toLocaleString()}</span>
        },
        {
            title: 'DEMAND RECEIVED',
            dataIndex: 'demandReceived',
            align: 'right' as const,
            width: '20%',
            render: (val: number) => <span className="font-black text-emerald-600" style={{ fontSize: '10px' }}>{val.toLocaleString()}</span>
        },
        {
            title: 'SHORT RECOVERY',
            dataIndex: 'shortRecovery',
            align: 'right' as const,
            width: '20%',
            render: (val: number) => <span className={`font-black ${val > 0 ? 'text-rose-600' : 'text-slate-400'}`} style={{ fontSize: '10px' }}>{val.toLocaleString()}</span>
        },
    ];

    return (
        <ConfigProvider
            theme={{
                token: {
                    colorPrimary: '#ea580c',
                    borderRadius: 6,
                },
            }}
        >
            <div className="h-screen flex flex-col bg-gradient-to-br from-orange-50 via-white to-amber-50 font-sans selection:bg-orange-200 overflow-hidden">

                {/* Ultra-Compact Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 px-2 py-0.5 flex items-center justify-between z-10 shrink-0 shadow-xl border-b border-orange-500/20"
                >
                    <div className="flex items-center gap-1.5">
                        <div className="bg-gradient-to-br from-orange-500 to-orange-600 p-1 rounded shadow-lg shadow-orange-500/30">
                            <BookOpenCheck size={12} className="text-white" />
                        </div>
                        <h1 className="font-black text-white tracking-tight leading-none uppercase" style={{ fontSize: '12px' }}>
                            Updation / Ledger Posting
                        </h1>
                    </div>

                    <div className="flex items-center gap-1">
                        <button
                            onClick={handleReset}
                            className="h-5 px-2 bg-white/10 hover:bg-white/20 text-white rounded transition-all flex items-center gap-1 transform active:scale-95 uppercase tracking-wider font-black"
                            style={{ fontSize: '8px' }}
                        >
                            <RotateCcw size={10} /> Reset
                        </button>
                        <button
                            onClick={handlePosting}
                            className="h-5 px-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white rounded transition-all flex items-center gap-1 transform active:scale-95 uppercase tracking-wider font-black shadow-lg shadow-orange-500/30"
                            style={{ fontSize: '8px' }}
                        >
                            <Save size={10} /> Post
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

                {/* Ultra-Compact Workspace */}
                <div className="flex-1 overflow-auto p-0.5 custom-scrollbar">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.1 }}
                        className="space-y-0.5"
                    >
                        {/* Row 1: Month, Year, Branch */}
                        <div className="bg-white/80 backdrop-blur-sm border border-orange-200/50 rounded shadow-sm p-1 grid grid-cols-12 gap-1 items-end">
                            <div className="col-span-2">
                                <label className="font-black text-slate-700 uppercase tracking-wider block mb-0.5" style={{ fontSize: '9px' }}>Month</label>
                                <Select
                                    value={formData.month}
                                    onChange={(v) => updateField('month', v)}
                                    className="w-full ultra-compact-select"
                                    size="small"
                                >
                                    {['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'].map(m => (
                                        <Option key={m} value={m}>{m}</Option>
                                    ))}
                                </Select>
                            </div>

                            <div className="col-span-2">
                                <label className="font-black text-slate-700 uppercase tracking-wider block mb-0.5" style={{ fontSize: '9px' }}>Year</label>
                                <Select
                                    value={formData.year}
                                    onChange={(v) => updateField('year', v)}
                                    className="w-full ultra-compact-select"
                                    size="small"
                                >
                                    {['2024', '2025', '2026'].map(y => (
                                        <Option key={y} value={y}>{y}</Option>
                                    ))}
                                </Select>
                            </div>

                            <div className="col-span-8">
                                <label className="font-black text-slate-700 uppercase tracking-wider block mb-0.5" style={{ fontSize: '9px' }}>Branch</label>
                                <Select
                                    value={formData.branch}
                                    onChange={(v) => updateField('branch', v)}
                                    className="w-full ultra-compact-select"
                                    placeholder="Select Branch..."
                                    size="small"
                                >
                                    <Option value="BR-001">Main Branch (001)</Option>
                                    <Option value="BR-002">City Center (002)</Option>
                                </Select>
                            </div>
                        </div>

                        {/* Row 2: From Member, To Member */}
                        <div className="bg-white/80 backdrop-blur-sm border border-orange-200/50 rounded shadow-sm p-1 grid grid-cols-12 gap-1 items-end">
                            <div className="col-span-5">
                                <label className="font-black text-slate-700 uppercase tracking-wider block mb-0.5" style={{ fontSize: '9px' }}>From Member</label>
                                <Input
                                    value={formData.fromMember}
                                    onChange={(e) => updateField('fromMember', e.target.value)}
                                    className="ultra-compact-input font-black text-slate-900"
                                    placeholder="Start..."
                                />
                            </div>

                            <div className="col-span-5">
                                <label className="font-black text-slate-700 uppercase tracking-wider block mb-0.5" style={{ fontSize: '9px' }}>To Member</label>
                                <Input
                                    value={formData.toMember}
                                    onChange={(e) => updateField('toMember', e.target.value)}
                                    className="ultra-compact-input font-black text-slate-900"
                                    placeholder="End..."
                                />
                            </div>

                            <div className="col-span-2 flex items-end">
                                <button
                                    onClick={handleSearch}
                                    className="w-full h-5 bg-gradient-to-r from-slate-800 to-slate-900 text-white rounded flex items-center justify-center gap-1 hover:from-slate-700 hover:to-slate-800 transition-all transform active:scale-95 font-black uppercase tracking-wider"
                                    style={{ fontSize: '8px' }}
                                >
                                    <UserSearch size={11} /> Search
                                </button>
                            </div>
                        </div>

                        {/* Row 3: CASH/BANK/OTHER Radio */}
                        <div className="bg-white/80 backdrop-blur-sm border border-orange-200/50 rounded shadow-sm p-1">
                            <label className="font-black text-slate-700 uppercase tracking-wider block mb-0.5" style={{ fontSize: '9px' }}>Mode of Receipt</label>
                            <Radio.Group
                                value={formData.modeOfReceipt}
                                onChange={(e) => updateField('modeOfReceipt', e.target.value)}
                                className="w-full flex gap-1"
                                buttonStyle="solid"
                            >
                                <Radio.Button value="CASH" className="flex-1 text-center font-black" style={{ fontSize: '9px', height: '20px', lineHeight: '20px' }}>
                                    CASH
                                </Radio.Button>
                                <Radio.Button value="BANK" className="flex-1 text-center font-black" style={{ fontSize: '9px', height: '20px', lineHeight: '20px' }}>
                                    BANK
                                </Radio.Button>
                                <Radio.Button value="OTHER" className="flex-1 text-center font-black" style={{ fontSize: '9px', height: '20px', lineHeight: '20px' }}>
                                    OTHER
                                </Radio.Button>
                            </Radio.Group>
                        </div>

                        {/* Row 4: Total Office Amount */}
                        <div className="bg-white/80 backdrop-blur-sm border border-orange-200/50 rounded shadow-sm p-1">
                            <label className="font-black text-slate-700 uppercase tracking-wider block mb-0.5" style={{ fontSize: '9px' }}>Total Office Amount</label>
                            <Input
                                value={formData.totalOfficeAmount}
                                onChange={(e) => updateField('totalOfficeAmount', e.target.value)}
                                prefix={<span className="text-orange-600 font-black" style={{ fontSize: '10px' }}>₹</span>}
                                className="ultra-compact-input font-black text-slate-900 bg-orange-50/50 border-orange-300"
                                placeholder="0.00"
                            />
                        </div>

                        {/* Row 5: Other Head (Dropdown) */}
                        <div className="bg-white/80 backdrop-blur-sm border border-orange-200/50 rounded shadow-sm p-1">
                            <label className="font-black text-slate-700 uppercase tracking-wider block mb-0.5" style={{ fontSize: '9px' }}>Other Head</label>
                            <Select
                                value={formData.head}
                                onChange={(v) => updateField('head', v)}
                                className="w-full ultra-compact-select"
                                placeholder="Select Head..."
                                size="small"
                            >
                                <Option value="HEAD-01">Principal Recovery</Option>
                                <Option value="HEAD-02">Interest Suspense</Option>
                                <Option value="HEAD-03">Loan Processing Fee</Option>
                                <Option value="HEAD-04">Late Payment Charges</Option>
                            </Select>
                        </div>

                        {/* Row 6: Table */}
                        <div className="bg-white/80 backdrop-blur-sm border border-orange-200/50 rounded shadow-sm overflow-hidden">
                            <div className="bg-gradient-to-r from-orange-500 to-orange-600 px-1.5 py-0.5 flex items-center justify-between">
                                <span className="font-black text-white uppercase tracking-wider" style={{ fontSize: '9px' }}>
                                    Reconciliation Data
                                </span>
                                <span className="bg-white/20 backdrop-blur-sm px-1.5 py-0.5 rounded font-black text-white" style={{ fontSize: '8px' }}>
                                    {selectedRecordKeys.length} / {records.length}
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
                                scroll={{ y: 120 }}
                                className="ultra-compact-table"
                            />
                        </div>
                    </motion.div>
                </div>

                {/* Ultra-Compact Footer */}
                <div className="px-2 py-0.5 bg-gradient-to-r from-slate-100 to-orange-50 border-t border-orange-200/50 flex items-center justify-between shrink-0">
                    <span className="font-black text-slate-600 uppercase tracking-wider" style={{ fontSize: '8px' }}>
                        Accounts Dept • Update Mode
                    </span>
                    <span className="font-black text-orange-600 uppercase tracking-wider" style={{ fontSize: '8px' }}>
                        Audit Trail Active
                    </span>
                </div>

            </div>

            <style>{`
                /* Ultra-Compact Input Styling */
                .ultra-compact-input {
                    height: 22px !important;
                    font-size: 10px !important;
                    padding: 2px 6px !important;
                    border-radius: 4px !important;
                }

                .ultra-compact-input input {
                    font-size: 10px !important;
                    font-weight: 900 !important;
                }

                /* Ultra-Compact Select Styling */
                .ultra-compact-select .ant-select-selector {
                    height: 22px !important;
                    min-height: 22px !important;
                    padding: 0 6px !important;
                    font-size: 10px !important;
                    font-weight: 900 !important;
                    border-radius: 4px !important;
                }

                .ultra-compact-select .ant-select-selection-item {
                    line-height: 20px !important;
                    font-size: 10px !important;
                    font-weight: 900 !important;
                }

                .ultra-compact-select .ant-select-arrow {
                    font-size: 9px !important;
                }

                /* Ultra-Compact Table Styling */
                .ultra-compact-table .ant-table-thead > tr > th {
                    background: linear-gradient(to bottom, #f8fafc, #f1f5f9) !important;
                    color: #475569 !important;
                    font-size: 8px !important;
                    font-weight: 900 !important;
                    text-transform: uppercase !important;
                    letter-spacing: 0.05em !important;
                    border-bottom: 1px solid #e2e8f0 !important;
                    padding: 3px 6px !important;
                    height: 20px !important;
                }

                .ultra-compact-table .ant-table-tbody > tr > td {
                    padding: 3px 6px !important;
                    border-bottom: 1px solid #f8fafc !important;
                    height: 22px !important;
                }

                .ultra-compact-table .ant-table-row-selected > td {
                    background-color: #fffbeb !important;
                }

                .ultra-compact-table .ant-checkbox-wrapper {
                    transform: scale(0.8);
                }

                /* Custom Scrollbar */
                .custom-scrollbar::-webkit-scrollbar {
                    width: 6px;
                    height: 6px;
                }

                .custom-scrollbar::-webkit-scrollbar-track {
                    background: linear-gradient(to bottom, #fff7ed, #ffedd5);
                    border-radius: 3px;
                }

                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: linear-gradient(to bottom, #fb923c, #f97316);
                    border-radius: 3px;
                }

                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: linear-gradient(to bottom, #f97316, #ea580c);
                }

                /* Radio Button Compact Styling */
                .ant-radio-button-wrapper {
                    font-size: 9px !important;
                    height: 20px !important;
                    line-height: 18px !important;
                    padding: 0 8px !important;
                }
            `}</style>
        </ConfigProvider>
    );
};

export default UpdationLedgerPostingForm;
