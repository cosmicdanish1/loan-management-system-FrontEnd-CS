// components/ModifyShortRecoveryForm.tsx - COMPACT REWRITE

import React from 'react';
import { ConfigProvider, Select, Table } from 'antd';
import { Banknote, X, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, MoreHorizontal } from 'lucide-react';
import { motion } from 'framer-motion';
import { ModifyShortRecoveryHookReturn } from '../interface/ModifyShortRecoveryInterfaces';

const { Option } = Select;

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

    const [currentIndex, setCurrentIndex] = React.useState(0);
    const totalRecords = shortRecoveryList.length;

    const handleFirst = () => setCurrentIndex(0);
    const handlePrevious = () => setCurrentIndex(Math.max(0, currentIndex - 1));
    const handleNext = () => setCurrentIndex(Math.min(totalRecords - 1, currentIndex + 1));
    const handleLast = () => setCurrentIndex(totalRecords - 1);

    const columns = [
        {
            title: 'Member No',
            dataIndex: 'memberNo',
            key: 'memberNo',
            width: 120,
            render: (text: string) => <span className="font-black text-slate-900" style={{ fontSize: '11px' }}>{text}</span>
        },
        {
            title: 'Name',
            dataIndex: 'memberName',
            key: 'memberName',
            width: 200,
            render: (text: string) => <span className="font-black text-slate-900" style={{ fontSize: '11px' }}>{text}</span>
        },
        {
            title: 'Type',
            dataIndex: 'recoveryType',
            key: 'recoveryType',
            width: 100,
            render: (text: string) => <span className="font-black text-slate-700" style={{ fontSize: '11px' }}>{text}</span>
        },
        {
            title: 'Expected',
            dataIndex: 'expectedAmount',
            key: 'expectedAmount',
            align: 'right' as const,
            width: 100,
            render: (val: number) => <span className="font-black text-slate-700" style={{ fontSize: '11px' }}>{val.toLocaleString()}</span>
        },
        {
            title: 'Recovered',
            dataIndex: 'recoveredAmount',
            key: 'recoveredAmount',
            align: 'right' as const,
            width: 100,
            render: (val: number) => <span className="font-black text-emerald-600" style={{ fontSize: '11px' }}>{val.toLocaleString()}</span>
        },
        {
            title: 'Shortfall',
            dataIndex: 'shortfallAmount',
            key: 'shortfallAmount',
            align: 'right' as const,
            width: 100,
            render: (val: number) => <span className="font-black text-rose-600" style={{ fontSize: '11px' }}>{val.toLocaleString()}</span>
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            align: 'center' as const,
            width: 80,
            render: (status: string) => (
                <span className={`font-black ${status === 'Adjusted' ? 'text-emerald-600' : 'text-amber-600'}`} style={{ fontSize: '10px' }}>
                    {status}
                </span>
            )
        },
    ];

    return (
        <ConfigProvider
            theme={{
                token: {
                    colorPrimary: '#10b981',
                    borderRadius: 6,
                },
            }}
        >
            <div className="h-screen flex flex-col bg-gradient-to-br from-emerald-50 via-white to-green-50 font-sans selection:bg-emerald-200 overflow-hidden">

                {/* Compact Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 px-2 py-1 flex items-center justify-between z-10 shrink-0 shadow-xl border-b border-emerald-500/20"
                >
                    <div className="flex items-center gap-1.5">
                        <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 p-1 rounded shadow-lg shadow-emerald-500/30">
                            <Banknote size={12} className="text-white" />
                        </div>
                        <h1 className="font-black text-white tracking-tight leading-none uppercase" style={{ fontSize: '12px' }}>
                            Access Recovery
                        </h1>
                    </div>

                    <div className="flex items-center gap-1">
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
                <div className="flex-1 overflow-hidden flex flex-col p-1">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.1 }}
                        className="flex-1 flex flex-col space-y-1"
                    >
                        {/* Select Wing Row */}
                        <div className="bg-white/80 backdrop-blur-sm border border-emerald-200/50 rounded shadow-sm p-1.5">
                            <div className="grid grid-cols-12 gap-2 items-center">
                                <div className="col-span-3">
                                    <label className="font-black text-pink-600 uppercase tracking-wider block mb-0.5" style={{ fontSize: '11px' }}>
                                        Select Wing
                                    </label>
                                </div>
                                <div className="col-span-9">
                                    <Select
                                        value={formData.wing}
                                        onChange={(v) => updateField('wing', v)}
                                        className="w-full compact-select"
                                        placeholder="Select Wing..."
                                        size="large"
                                    >
                                        <Option value="BHILAI">BHILAI</Option>
                                        <Option value="Wing A">Wing A</Option>
                                        <Option value="Wing B">Wing B</Option>
                                        <Option value="Wing C">Wing C</Option>
                                    </Select>
                                </div>
                            </div>
                        </div>

                        {/* Navigation Row */}
                        <div className="bg-white/80 backdrop-blur-sm border border-emerald-200/50 rounded shadow-sm p-1.5">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-1">
                                    <button
                                        onClick={handleFirst}
                                        disabled={currentIndex === 0}
                                        className="h-7 w-10 bg-slate-100 hover:bg-slate-200 disabled:bg-slate-50 disabled:text-slate-300 text-slate-700 rounded flex items-center justify-center transition-all transform active:scale-95 border border-slate-200"
                                    >
                                        <ChevronsLeft size={14} />
                                    </button>
                                    <button
                                        onClick={handlePrevious}
                                        disabled={currentIndex === 0}
                                        className="h-7 w-10 bg-slate-100 hover:bg-slate-200 disabled:bg-slate-50 disabled:text-slate-300 text-slate-700 rounded flex items-center justify-center transition-all transform active:scale-95 border border-slate-200"
                                    >
                                        <ChevronLeft size={14} />
                                    </button>
                                    <div className="h-7 w-32 bg-white border border-slate-200 rounded flex items-center justify-center">
                                        <span className="font-black text-slate-500" style={{ fontSize: '10px' }}>
                                            {/* Empty input placeholder */}
                                        </span>
                                    </div>
                                    <button
                                        onClick={handleNext}
                                        disabled={currentIndex >= totalRecords - 1}
                                        className="h-7 w-10 bg-slate-100 hover:bg-slate-200 disabled:bg-slate-50 disabled:text-slate-300 text-slate-700 rounded flex items-center justify-center transition-all transform active:scale-95 border border-slate-200"
                                    >
                                        <ChevronRight size={14} />
                                    </button>
                                    <button
                                        onClick={handleLast}
                                        disabled={currentIndex >= totalRecords - 1}
                                        className="h-7 w-10 bg-slate-100 hover:bg-slate-200 disabled:bg-slate-50 disabled:text-slate-300 text-slate-700 rounded flex items-center justify-center transition-all transform active:scale-95 border border-slate-200"
                                    >
                                        <ChevronsRight size={14} />
                                    </button>
                                    <button className="h-7 w-10 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded flex items-center justify-center transition-all transform active:scale-95 border border-slate-200">
                                        <MoreHorizontal size={14} />
                                    </button>
                                </div>

                                <div className="font-black text-blue-600" style={{ fontSize: '12px' }}>
                                    Member {currentIndex + 1} of {totalRecords}
                                </div>
                            </div>
                        </div>

                        {/* Member Label */}
                        <div className="bg-white/80 backdrop-blur-sm border border-emerald-200/50 rounded shadow-sm p-1">
                            <label className="font-black text-pink-600 uppercase tracking-wider block" style={{ fontSize: '11px' }}>
                                Member
                            </label>
                        </div>

                        {/* Table Area */}
                        <div className="flex-1 bg-white/80 backdrop-blur-sm border border-emerald-200/50 rounded shadow-sm overflow-hidden flex flex-col">
                            <div className="flex-1 overflow-auto custom-scrollbar">
                                <Table
                                    columns={columns}
                                    dataSource={shortRecoveryList}
                                    rowKey="id"
                                    pagination={false}
                                    size="small"
                                    scroll={{ y: 'calc(100vh - 200px)' }}
                                    className="compact-table"
                                    onRow={(record) => ({
                                        onClick: () => handleSelectRecord(record),
                                        className: `cursor-pointer transition-colors hover:bg-emerald-50 ${selectedRecord?.id === record.id ? 'bg-emerald-100' : ''}`
                                    })}
                                />
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* Footer */}
                <div className="px-2 py-1 bg-gradient-to-r from-slate-100 to-emerald-50 border-t border-emerald-200/50 flex items-center justify-between shrink-0">
                    <span className="font-black text-slate-600 uppercase tracking-wider" style={{ fontSize: '8px' }}>
                        Recoveries • Supervisor Mode
                    </span>
                    <span className="font-black text-emerald-600 uppercase tracking-wider" style={{ fontSize: '8px' }}>
                        Detailed Log
                    </span>
                </div>

            </div>

            <style>{`
                /* Compact Select Styling */
                .compact-select .ant-select-selector {
                    height: 32px !important;
                    min-height: 32px !important;
                    padding: 0 10px !important;
                    font-size: 12px !important;
                    font-weight: 900 !important;
                    border-radius: 4px !important;
                }

                .compact-select .ant-select-selection-item {
                    line-height: 30px !important;
                    font-size: 12px !important;
                    font-weight: 900 !important;
                }

                .compact-select .ant-select-arrow {
                    font-size: 11px !important;
                }

                /* Compact Table Styling */
                .compact-table .ant-table-thead > tr > th {
                    background: linear-gradient(to bottom, #f0fdf4, #dcfce7) !important;
                    color: #047857 !important;
                    font-size: 10px !important;
                    font-weight: 900 !important;
                    text-transform: uppercase !important;
                    letter-spacing: 0.05em !important;
                    border-bottom: 1px solid #d1fae5 !important;
                    padding: 4px 8px !important;
                    height: 28px !important;
                }

                .compact-table .ant-table-tbody > tr > td {
                    padding: 4px 8px !important;
                    border-bottom: 1px solid #f0fdf4 !important;
                    height: 32px !important;
                }

                .compact-table .ant-table-row-selected > td {
                    background-color: #d1fae5 !important;
                }

                /* Custom Scrollbar */
                .custom-scrollbar::-webkit-scrollbar {
                    width: 8px;
                    height: 8px;
                }

                .custom-scrollbar::-webkit-scrollbar-track {
                    background: linear-gradient(to bottom, #d1fae5, #a7f3d0);
                    border-radius: 4px;
                }

                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: linear-gradient(to bottom, #10b981, #059669);
                    border-radius: 4px;
                }

                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: linear-gradient(to bottom, #059669, #047857);
                }
            `}</style>
        </ConfigProvider>
    );
};

export default ModifyShortRecoveryForm;
