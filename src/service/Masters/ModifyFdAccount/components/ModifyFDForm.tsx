// components/ModifyFDForm.tsx

import React from 'react';
import { ConfigProvider, Input, Select, DatePicker, Table } from 'antd';
import {
    Edit, ShieldCheck, Building2, Save, RotateCcw, X,
    Landmark, Users, Plus, Trash2, Calendar,
} from 'lucide-react';
import { motion } from 'framer-motion';
import dayjs from 'dayjs';
import { useSelector } from 'react-redux';
import { RootState } from '../../../../store';
import type { ModifyFDHookReturn, ModifyFDData } from '../interfaces/interface';

const { Option } = Select;

const ModifyFDForm: React.FC<ModifyFDHookReturn> = ({
    data,
    handleFdSelect,
    updateField,
    addNominee,
    removeNominee,
    updateNominee,
    save,
    reset
}) => {
    const themeState = useSelector((state: RootState) => state.theme);

    const handleExit = () => {
        if ((window as any).electron?.ipcRenderer) {
            (window as any).electron.ipcRenderer.send('close-window');
        }
    };

    const nomineeColumns = [
        {
            title: <span className="uppercase tracking-wide text-[7px] text-slate-600 font-black">Name</span>,
            dataIndex: 'name', key: 'name',
            render: (text: string, record: any) => (
                <Input value={text} onChange={(e) => updateNominee(record.id, 'name', e.target.value)}
                    className="h-5 text-[8px] font-black bg-slate-50 border-2 border-slate-300 rounded focus:bg-white focus:border-indigo-500 px-1.5" />
            ),
        },
        {
            title: <span className="uppercase tracking-wide text-[7px] text-slate-600 font-black">Address</span>,
            dataIndex: 'address', key: 'address',
            render: (text: string, record: any) => (
                <Input value={text} onChange={(e) => updateNominee(record.id, 'address', e.target.value)}
                    className="h-5 text-[8px] font-black bg-slate-50 border-2 border-slate-300 rounded focus:bg-white focus:border-indigo-500 px-1.5" />
            ),
        },
        {
            title: <span className="uppercase tracking-wide text-[7px] text-slate-600 font-black text-center block">Age</span>,
            dataIndex: 'age', key: 'age', width: 60, align: 'center' as const,
            render: (text: string, record: any) => (
                <Input value={text} onChange={(e) => updateNominee(record.id, 'age', e.target.value)}
                    className="h-5 text-[8px] font-black bg-slate-50 border-2 border-slate-300 rounded text-center focus:bg-white focus:border-indigo-500 px-1" />
            ),
        },
        {
            title: <span className="uppercase tracking-wide text-[7px] text-slate-600 font-black">Relation</span>,
            dataIndex: 'relation', key: 'relation', width: 110,
            render: (text: string, record: any) => (
                <Input value={text} onChange={(e) => updateNominee(record.id, 'relation', e.target.value)}
                    className="h-5 text-[8px] font-black bg-slate-50 border-2 border-slate-300 rounded focus:bg-white focus:border-indigo-500 px-1.5" />
            ),
        },
        {
            title: '', key: 'action', width: 36, align: 'center' as const,
            render: (_: any, record: any) => (
                <button onClick={() => removeNominee(record.id)}
                    className="p-1 text-rose-500 hover:bg-rose-50 rounded transition-colors">
                    <Trash2 size={11} />
                </button>
            ),
        },
    ];

    const inputCls = "h-6 bg-slate-50 border-2 border-slate-300 rounded text-[9px] font-black focus:bg-white focus:border-indigo-500 px-1.5";
    const labelCls = "text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5";

    return (
        <ConfigProvider theme={{ token: { colorPrimary: themeState.accentColor, borderRadius: themeState.cornerRadius } }}>
            <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 overflow-hidden text-slate-900">

                {/* Ultra-Compact Header */}
                <div className="bg-gradient-to-r from-slate-900 via-indigo-900 to-slate-900 px-2 py-1 flex items-center justify-between z-10 shrink-0 shadow-lg border-b-2 border-indigo-600">
                    <div className="flex items-center gap-1.5">
                        <div className="p-1 rounded border border-indigo-400 text-white shadow-lg" style={{ backgroundColor: themeState.accentColor }}>
                            <Edit size={12} />
                        </div>
                        <div>
                            <h1 className="text-[9px] font-black text-white tracking-wide leading-none uppercase">Modify Fixed Deposit</h1>
                            <div className="flex items-center gap-1 mt-0.5 text-[6px] font-black text-indigo-300 uppercase tracking-wide leading-none">
                                <ShieldCheck size={7} className="text-indigo-400" /> fdmaster
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-1">
                        <button onClick={reset} className="h-5 px-2 bg-white/10 hover:bg-white/20 text-white rounded text-[7px] font-black transition-all flex items-center gap-1 active:scale-95 uppercase tracking-wide border border-white/20">
                            <RotateCcw size={10} /> Revert
                        </button>
                        <button onClick={save} className="h-5 px-2 text-white rounded text-[7px] font-black transition-all flex items-center gap-1 active:scale-95 uppercase tracking-wide shadow-lg border border-indigo-400" style={{ backgroundColor: themeState.accentColor }}>
                            <Save size={10} /> Save
                        </button>
                        <div className="h-3 w-px bg-slate-700" />
                        <button onClick={handleExit} className="h-5 px-2 bg-rose-600/20 hover:bg-rose-600 text-rose-400 hover:text-white rounded text-[7px] font-black transition-all flex items-center gap-1 active:scale-95 uppercase tracking-wide border border-rose-500/30">
                            <X size={10} /> Exit
                        </button>
                    </div>
                </div>

                {/* Workspace - Ultra-Compact */}
                <div className="flex-1 overflow-auto p-1.5 bg-slate-50">
                    <div className="max-w-5xl mx-auto space-y-1.5 pb-2">

                        {/* Top card: Select FD + Name - Ultra-Compact */}
                        <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
                            className="bg-white border-2 border-slate-200 rounded shadow-sm overflow-hidden">
                            <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-2 py-0.5 border-b-2 border-slate-200 flex items-center gap-1">
                                <Landmark size={11} className="text-slate-600" />
                                <span className="text-[7px] font-black text-slate-900 uppercase tracking-wide">Account Selection</span>
                            </div>
                            <div className="p-1.5 space-y-1.5">
                                {/* Select FD — full width */}
                                <div className="space-y-0.5">
                                    <label className={labelCls}>
                                        Select FD
                                        {data.allFdAccounts.length > 0 && (
                                            <span className="ml-1 text-indigo-600 normal-case font-black">({data.allFdAccounts.length})</span>
                                        )}
                                    </label>
                                    <Select
                                        value={data.selectFD || undefined}
                                        onChange={handleFdSelect}
                                        placeholder="Select FD account..."
                                        className="w-full h-6 ultra-compact-mfd-select"
                                        showSearch
                                        optionFilterProp="children"
                                        loading={data.allFdAccounts.length === 0}
                                    >
                                        {data.allFdAccounts.map(acc => (
                                            <Option key={acc.accountNumber} value={acc.accountNumber}>
                                                {acc.label}
                                            </Option>
                                        ))}
                                    </Select>
                                </div>

                                {/* Name fields — Prefix / First / Middle / Last */}
                                <div className="space-y-0.5">
                                    <label className={labelCls}>Account Holder Name</label>
                                    <div className="grid grid-cols-[70px_1fr_1fr_1fr] gap-1">
                                        <div className="space-y-0.5">
                                            <span className="text-[6px] text-slate-500 ml-0.5 font-black">Prefix</span>
                                            <Select value={data.prefix || undefined} onChange={v => updateField('prefix', v)}
                                                className="w-full h-6 ultra-compact-mfd-select" placeholder="—">
                                                <Option value="Mr.">Mr.</Option>
                                                <Option value="Mrs.">Mrs.</Option>
                                                <Option value="Ms.">Ms.</Option>
                                                <Option value="Dr.">Dr.</Option>
                                            </Select>
                                        </div>
                                        <div className="space-y-0.5">
                                            <span className="text-[6px] text-slate-500 ml-0.5 font-black">First</span>
                                            <Input value={data.firstName} onChange={e => updateField('firstName', e.target.value)} className={inputCls} placeholder="First" />
                                        </div>
                                        <div className="space-y-0.5">
                                            <span className="text-[6px] text-slate-500 ml-0.5 font-black">Middle</span>
                                            <Input value={data.middleName} onChange={e => updateField('middleName', e.target.value)} className={inputCls} placeholder="Middle" />
                                        </div>
                                        <div className="space-y-0.5">
                                            <span className="text-[6px] text-slate-500 ml-0.5 font-black">Last</span>
                                            <Input value={data.lastName} onChange={e => updateField('lastName', e.target.value)} className={inputCls} placeholder="Last" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        {/* FD Details card — 2-column grid - Ultra-Compact with Scroll */}
                        <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
                            className="bg-white border-2 border-slate-200 rounded shadow-sm overflow-hidden">
                            <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-2 py-0.5 border-b-2 border-slate-200 flex items-center gap-1">
                                <Landmark size={11} className="text-slate-600" />
                                <span className="text-[7px] font-black text-slate-900 uppercase tracking-wide">FD Details</span>
                            </div>
                            <div className="p-1.5 grid grid-cols-2 gap-x-2 gap-y-1 max-h-[320px] overflow-auto fd-details-scroll">
                                {/* Left column */}
                                <div className="space-y-0.5">
                                    <label className={labelCls}>Certificate No.</label>
                                    <Input value={data.certificateNo} onChange={e => updateField('certificateNo', e.target.value)}
                                        className="h-6 bg-slate-50 border-2 border-slate-300 rounded text-[9px] font-black text-indigo-700 focus:bg-white focus:border-indigo-500 px-1.5" />
                                </div>
                                {/* Right column */}
                                <div className="space-y-0.5">
                                    <label className={labelCls}>Deposit Date</label>
                                    <DatePicker
                                        value={data.depositDate ? dayjs(data.depositDate) : null}
                                        className="w-full h-6 bg-slate-50 border-2 border-slate-300 rounded text-[9px] font-black ultra-compact-mfd-datepicker"
                                        onChange={d => updateField('depositDate', d ? d.format('YYYY-MM-DD') : '')}
                                        format="DD-MMM-YY"
                                    />
                                </div>

                                <div className="space-y-0.5">
                                    <label className={labelCls}>Rate (%)</label>
                                    <Input value={data.rate} onChange={e => updateField('rate', e.target.value)}
                                        className="h-6 bg-slate-50 border-2 border-slate-300 rounded text-[9px] font-black text-slate-700 text-center focus:bg-white focus:border-indigo-500 px-1.5" />
                                </div>
                                <div className="space-y-0.5">
                                    <label className={labelCls}>Deposit Unit</label>
                                    <Select value={data.depositUnit || undefined} onChange={v => updateField('depositUnit', v)}
                                        className="w-full h-6 ultra-compact-mfd-select" placeholder="Select unit">
                                        <Option value="1">Months</Option>
                                        <Option value="2">Years</Option>
                                        <Option value="3">Days</Option>
                                    </Select>
                                </div>

                                <div className="space-y-0.5">
                                    <label className={labelCls}>Deposit Period</label>
                                    <Input value={data.depositPeriod} onChange={e => updateField('depositPeriod', e.target.value)}
                                        className={`${inputCls} text-center`} />
                                </div>
                                <div className="space-y-0.5">
                                    <label className={labelCls}>Maturity Date</label>
                                    <DatePicker
                                        value={data.maturityDate ? dayjs(data.maturityDate) : null}
                                        className="w-full h-6 bg-slate-50 border-2 border-slate-300 rounded text-[9px] font-black ultra-compact-mfd-datepicker"
                                        onChange={d => updateField('maturityDate', d ? d.format('YYYY-MM-DD') : '')}
                                        format="DD-MMM-YY"
                                    />
                                </div>

                                <div className="space-y-0.5">
                                    <label className={labelCls}>Mode of Payment (Interest)</label>
                                    <Select value={data.modeOfPayment || undefined} onChange={v => updateField('modeOfPayment', v)}
                                        className="w-full h-6 ultra-compact-mfd-select" placeholder="Select mode">
                                        <Option value="1">On Maturity</Option>
                                        <Option value="2">Monthly</Option>
                                        <Option value="3">Quarterly</Option>
                                        <Option value="4">Half Yearly</Option>
                                        <Option value="5">Yearly</Option>
                                    </Select>
                                </div>
                                <div className="space-y-0.5">
                                    <label className={labelCls}>FD Amount</label>
                                    <Input value={data.fdAmount} onChange={e => updateField('fdAmount', e.target.value)}
                                        className={`${inputCls} text-right pr-2`} />
                                </div>

                                <div className="space-y-0.5">
                                    <label className={labelCls}>Maturity Amount</label>
                                    <Input value={data.maturityAmount} onChange={e => updateField('maturityAmount', e.target.value)}
                                        className="h-6 bg-slate-50 border-2 border-slate-300 rounded text-[9px] font-black text-slate-700 text-right pr-2 focus:bg-white focus:border-indigo-500 px-1.5" />
                                </div>
                                <div className="space-y-0.5">
                                    <label className={labelCls}>Int. Amount</label>
                                    <Input value={data.intAmount} onChange={e => updateField('intAmount', e.target.value)}
                                        className={`${inputCls} text-right pr-2`} />
                                </div>

                                <div className="space-y-0.5">
                                    <label className={labelCls}>Interest Balance</label>
                                    <Input value={data.interestBalance} onChange={e => updateField('interestBalance', e.target.value)}
                                        className={`${inputCls} text-right pr-2`} />
                                </div>
                                <div className="space-y-0.5">
                                    <label className={labelCls}>Last Int. Payment Date</label>
                                    <DatePicker
                                        value={data.lastIntPaymentDate ? dayjs(data.lastIntPaymentDate) : null}
                                        className="w-full h-6 bg-slate-50 border-2 border-slate-300 rounded text-[9px] font-black ultra-compact-mfd-datepicker"
                                        onChange={d => updateField('lastIntPaymentDate', d ? d.format('YYYY-MM-DD') : '')}
                                        format="DD-MMM-YY"
                                    />
                                </div>

                                <div className="space-y-0.5">
                                    <label className={labelCls}>Interest Paid</label>
                                    <Input value={data.interestPaid} onChange={e => updateField('interestPaid', e.target.value)}
                                        className={`${inputCls} text-right pr-2`} />
                                </div>
                                <div className="space-y-0.5">
                                    <label className={labelCls}>Status</label>
                                    <Select value={data.status || undefined} onChange={v => updateField('status', v)}
                                        className="w-full h-6 ultra-compact-mfd-select" placeholder="Select status">
                                        <Option value="0">Active</Option>
                                        <Option value="1">Matured</Option>
                                        <Option value="2">Closed</Option>
                                    </Select>
                                </div>
                            </div>
                        </motion.div>

                        {/* Nominee Details - Ultra-Compact with Scroll */}
                        <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                            className="bg-white border-2 border-slate-200 rounded shadow-sm overflow-hidden">
                            <div className="bg-gradient-to-r from-slate-900 to-indigo-900 px-2 py-1 flex items-center justify-between">
                                <div className="flex items-center gap-1.5 text-white">
                                    <Users size={12} className="text-indigo-400" />
                                    <h3 className="text-[7px] font-black uppercase tracking-wide">Nominee Details</h3>
                                </div>
                                <button onClick={addNominee}
                                    className="h-5 px-2 bg-white/10 hover:bg-white/20 text-white rounded text-[7px] font-black uppercase tracking-wide flex items-center gap-1 transition-all active:scale-95 border border-white/20">
                                    <Plus size={9} /> Add
                                </button>
                            </div>
                            <div className="p-0 max-h-[140px] overflow-auto nominee-scroll">
                                <Table
                                    columns={nomineeColumns}
                                    dataSource={data.nominees}
                                    pagination={false}
                                    size="small"
                                    className="ultra-compact-mfd-table"
                                    scroll={{ x: 'max-content' }}
                                    rowKey="id"
                                    locale={{ emptyText: <span className="text-[8px] text-slate-400 py-3 block text-center font-black">No nominees — click Add</span> }}
                                />
                            </div>
                        </motion.div>

                    </div>
                </div>

                {/* Compact Footer */}
                <div className="px-2 py-0.5 bg-white border-t-2 border-slate-200 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-1.5">
                        <Building2 size={9} className="text-slate-400" />
                        <span className="text-[8px] font-black text-slate-700 uppercase tracking-tight">Modify FD</span>
                        {data.selectFD && (
                            <>
                                <div className="w-px h-2 bg-slate-300" />
                                <span className="text-[6px] font-black text-slate-500">A/C: {data.selectFD}</span>
                            </>
                        )}
                    </div>
                    <div className="flex items-center gap-1 text-indigo-600">
                        <Calendar size={9} />
                        <span className="text-[6px] font-black uppercase tracking-wide">{dayjs().format('DD-MMM-YY')}</span>
                    </div>
                </div>

            </div>

            <style>{`
        /* Ultra-Compact Select Styles */
        .ultra-compact-mfd-select .ant-select-selector {
          background-color: #f8fafc !important;
          border: 2px solid #cbd5e1 !important;
          height: 24px !important;
          display: flex !important;
          align-items: center !important;
          border-radius: 4px !important;
          font-weight: 900 !important;
          font-size: 9px !important;
          color: #0f172a !important;
          box-shadow: inset 0 1px 2px 0 rgba(0, 0, 0, 0.05) !important;
          padding: 0 6px !important;
        }
        
        .ultra-compact-mfd-select.ant-select-focused .ant-select-selector {
           background-color: white !important;
           border: 2px solid #6366f1 !important;
           box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.1) !important;
        }
        
        .ultra-compact-mfd-select .ant-select-selection-item {
          line-height: 20px !important;
          font-weight: 900 !important;
        }
        
        .ultra-compact-mfd-select .ant-select-arrow {
          font-size: 10px !important;
        }
        
        .ultra-compact-mfd-select .ant-select-selection-placeholder {
          font-size: 8px !important;
          font-weight: 700 !important;
        }

        /* Ultra-Compact DatePicker */
        .ultra-compact-mfd-datepicker .ant-picker-input > input {
          font-size: 9px !important;
          font-weight: 900 !important;
        }
        
        .ultra-compact-mfd-datepicker .ant-picker-suffix {
          font-size: 10px !important;
        }

        /* Ultra-Compact Table */
        .ultra-compact-mfd-table .ant-table-thead > tr > th {
          background: #f8fafc !important;
          padding: 4px 8px !important;
          border-bottom: 2px solid #e2e8f0 !important;
        }

        .ultra-compact-mfd-table .ant-table-tbody > tr > td {
          padding: 3px 8px !important;
          border-bottom: 1px solid #f1f5f9 !important;
        }

        /* FD Details Scroll */
        .fd-details-scroll::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        
        .fd-details-scroll::-webkit-scrollbar-track {
          background: #f8fafc;
        }
        
        .fd-details-scroll::-webkit-scrollbar-thumb {
          background: #6366f1;
          border-radius: 4px;
        }
        
        .fd-details-scroll::-webkit-scrollbar-thumb:hover {
          background: #4f46e5;
        }

        /* Nominee Scroll */
        .nominee-scroll::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        
        .nominee-scroll::-webkit-scrollbar-track {
          background: #f8fafc;
        }
        
        .nominee-scroll::-webkit-scrollbar-thumb {
          background: #fbbf24;
          border-radius: 4px;
        }
        
        .nominee-scroll::-webkit-scrollbar-thumb:hover {
          background: #f59e0b;
        }

        /* Input Styles */
        .ant-input, .ant-picker, .ant-select-selector {
          box-shadow: inset 0 1px 2px 0 rgba(0, 0, 0, 0.05) !important;
          font-weight: 900 !important;
        }
        
        .ant-input:focus, .ant-picker-focused, .ant-select-focused .ant-select-selector {
          box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.1) !important;
        }
        
        .ant-input::placeholder {
          font-weight: 700 !important;
          font-size: 8px !important;
        }
      `}</style>
        </ConfigProvider>
    );
};

export default ModifyFDForm;
