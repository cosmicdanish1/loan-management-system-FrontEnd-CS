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
            title: <span className="uppercase tracking-widest text-[9px] text-slate-400 font-black">Name</span>,
            dataIndex: 'name', key: 'name',
            render: (text: string, record: any) => (
                <Input value={text} onChange={(e) => updateNominee(record.id, 'name', e.target.value)}
                    className="h-7 text-[10px] font-bold bg-slate-50/50 border-slate-100 rounded-lg focus:bg-white" />
            ),
        },
        {
            title: <span className="uppercase tracking-widest text-[9px] text-slate-400 font-black">Address</span>,
            dataIndex: 'address', key: 'address',
            render: (text: string, record: any) => (
                <Input value={text} onChange={(e) => updateNominee(record.id, 'address', e.target.value)}
                    className="h-7 text-[10px] font-bold bg-slate-50/50 border-slate-100 rounded-lg focus:bg-white" />
            ),
        },
        {
            title: <span className="uppercase tracking-widest text-[9px] text-slate-400 font-black text-center block">Age</span>,
            dataIndex: 'age', key: 'age', width: 70, align: 'center' as const,
            render: (text: string, record: any) => (
                <Input value={text} onChange={(e) => updateNominee(record.id, 'age', e.target.value)}
                    className="h-7 text-[10px] font-bold bg-slate-50/50 border-slate-100 rounded-lg text-center focus:bg-white" />
            ),
        },
        {
            title: <span className="uppercase tracking-widest text-[9px] text-slate-400 font-black">Relation</span>,
            dataIndex: 'relation', key: 'relation', width: 130,
            render: (text: string, record: any) => (
                <Input value={text} onChange={(e) => updateNominee(record.id, 'relation', e.target.value)}
                    className="h-7 text-[10px] font-bold bg-slate-50/50 border-slate-100 rounded-lg focus:bg-white" />
            ),
        },
        {
            title: '', key: 'action', width: 44, align: 'center' as const,
            render: (_: any, record: any) => (
                <button onClick={() => removeNominee(record.id)}
                    className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors">
                    <Trash2 size={13} />
                </button>
            ),
        },
    ];

    const inputCls = "h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold focus:bg-white";
    const labelCls = "text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1";

    return (
        <ConfigProvider theme={{ token: { colorPrimary: themeState.accentColor, borderRadius: themeState.cornerRadius } }}>
            <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 overflow-hidden text-slate-900">

                {/* Header */}
                <div className="bg-slate-900 px-4 py-2 flex items-center justify-between z-10 shrink-0 shadow-lg">
                    <div className="flex items-center gap-2.5">
                        <div className="p-1.5 rounded-lg text-white shadow-lg" style={{ backgroundColor: themeState.accentColor }}>
                            <Edit size={16} />
                        </div>
                        <div>
                            <h1 className="text-[11px] font-black text-white tracking-tight leading-none uppercase">Modify Fixed Deposit</h1>
                            <div className="flex items-center gap-1.5 mt-0.5 text-[7px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                <ShieldCheck size={8} className="text-indigo-400" /> Writes to fdmaster
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button onClick={reset} className="h-7 px-3 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 active:scale-95 uppercase tracking-widest">
                            <RotateCcw size={12} /> Revert
                        </button>
                        <button onClick={save} className="h-7 px-4 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 active:scale-95 uppercase tracking-widest shadow-lg" style={{ backgroundColor: themeState.accentColor }}>
                            <Save size={12} /> Save
                        </button>
                        <div className="h-4 w-px bg-slate-700 mx-1" />
                        <button onClick={handleExit} className="h-7 px-3 bg-rose-600/10 hover:bg-rose-600 text-rose-500 hover:text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 active:scale-95 uppercase tracking-widest">
                            <X size={12} /> Exit
                        </button>
                    </div>
                </div>

                {/* Workspace */}
                <div className="flex-1 overflow-auto p-3 bg-slate-50">
                    <div className="max-w-5xl mx-auto space-y-3 pb-4">

                        {/* Top card: Select FD + Name */}
                        <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                            <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                <Landmark size={12} className="text-indigo-600" />
                                <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Account Selection</span>
                            </div>
                            <div className="p-4 space-y-3">
                                {/* Select FD — full width */}
                                <div className="space-y-1">
                                    <label className={labelCls}>
                                        Select FD
                                        {data.allFdAccounts.length > 0 && (
                                            <span className="ml-2 text-indigo-500 normal-case font-bold">({data.allFdAccounts.length} accounts)</span>
                                        )}
                                    </label>
                                    <Select
                                        value={data.selectFD || undefined}
                                        onChange={handleFdSelect}
                                        placeholder="Select FD account..."
                                        className="w-full h-8 mfd-select"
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
                                <div className="space-y-1">
                                    <label className={labelCls}>Account Holder Name</label>
                                    <div className="grid grid-cols-[80px_1fr_1fr_1fr] gap-2">
                                        <div className="space-y-0.5">
                                            <span className="text-[8px] text-slate-400 ml-1">Prefix</span>
                                            <Select value={data.prefix || undefined} onChange={v => updateField('prefix', v)}
                                                className="w-full h-8 mfd-select" placeholder="—">
                                                <Option value="Mr.">Mr.</Option>
                                                <Option value="Mrs.">Mrs.</Option>
                                                <Option value="Ms.">Ms.</Option>
                                                <Option value="Dr.">Dr.</Option>
                                            </Select>
                                        </div>
                                        <div className="space-y-0.5">
                                            <span className="text-[8px] text-slate-400 ml-1">First</span>
                                            <Input value={data.firstName} onChange={e => updateField('firstName', e.target.value)} className={inputCls} placeholder="First name" />
                                        </div>
                                        <div className="space-y-0.5">
                                            <span className="text-[8px] text-slate-400 ml-1">Middle</span>
                                            <Input value={data.middleName} onChange={e => updateField('middleName', e.target.value)} className={inputCls} placeholder="Middle name" />
                                        </div>
                                        <div className="space-y-0.5">
                                            <span className="text-[8px] text-slate-400 ml-1">Last</span>
                                            <Input value={data.lastName} onChange={e => updateField('lastName', e.target.value)} className={inputCls} placeholder="Last name" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        {/* FD Details card — 2-column grid matching legacy */}
                        <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                            <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                <Landmark size={12} className="text-indigo-600" />
                                <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">FD Details</span>
                            </div>
                            <div className="p-4 grid grid-cols-2 gap-x-8 gap-y-3">
                                {/* Left column */}
                                <div className="space-y-1">
                                    <label className={labelCls}>Certificate No.</label>
                                    <Input value={data.certificateNo} onChange={e => updateField('certificateNo', e.target.value)}
                                        className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-black text-indigo-600 focus:bg-white" />
                                </div>
                                {/* Right column */}
                                <div className="space-y-1">
                                    <label className={labelCls}>Deposit Date</label>
                                    <DatePicker
                                        value={data.depositDate ? dayjs(data.depositDate) : null}
                                        className="w-full h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold"
                                        onChange={d => updateField('depositDate', d ? d.format('YYYY-MM-DD') : '')}
                                        format="DD-MMM-YYYY"
                                    />
                                </div>

                                <div className="space-y-1">
                                    <label className={labelCls}>Rate (%)</label>
                                    <Input value={data.rate} onChange={e => updateField('rate', e.target.value)}
                                        className="h-8 bg-indigo-50/20 border-indigo-100 rounded-lg text-[11px] font-black text-indigo-600 text-center focus:bg-white" />
                                </div>
                                <div className="space-y-1">
                                    <label className={labelCls}>Deposit Unit</label>
                                    <Select value={data.depositUnit || undefined} onChange={v => updateField('depositUnit', v)}
                                        className="w-full h-8 mfd-select" placeholder="Select unit">
                                        <Option value="1">Months</Option>
                                        <Option value="2">Years</Option>
                                        <Option value="3">Days</Option>
                                    </Select>
                                </div>

                                <div className="space-y-1">
                                    <label className={labelCls}>Deposit Period</label>
                                    <Input value={data.depositPeriod} onChange={e => updateField('depositPeriod', e.target.value)}
                                        className={`${inputCls} text-center`} />
                                </div>
                                <div className="space-y-1">
                                    <label className={labelCls}>Maturity Date</label>
                                    <DatePicker
                                        value={data.maturityDate ? dayjs(data.maturityDate) : null}
                                        className="w-full h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold"
                                        onChange={d => updateField('maturityDate', d ? d.format('YYYY-MM-DD') : '')}
                                        format="DD-MMM-YYYY"
                                    />
                                </div>

                                <div className="space-y-1">
                                    <label className={labelCls}>Mode of Payment (Interest)</label>
                                    <Select value={data.modeOfPayment || undefined} onChange={v => updateField('modeOfPayment', v)}
                                        className="w-full h-8 mfd-select" placeholder="Select mode">
                                        <Option value="1">On Maturity</Option>
                                        <Option value="2">Monthly</Option>
                                        <Option value="3">Quarterly</Option>
                                        <Option value="4">Half Yearly</Option>
                                        <Option value="5">Yearly</Option>
                                    </Select>
                                </div>
                                <div className="space-y-1">
                                    <label className={labelCls}>FD Amount</label>
                                    <Input value={data.fdAmount} onChange={e => updateField('fdAmount', e.target.value)}
                                        className={`${inputCls} text-right pr-3`} />
                                </div>

                                <div className="space-y-1">
                                    <label className={labelCls}>Maturity Amount</label>
                                    <Input value={data.maturityAmount} onChange={e => updateField('maturityAmount', e.target.value)}
                                        className="h-8 bg-emerald-50/20 border-emerald-100 rounded-lg text-[11px] font-black text-emerald-600 text-right pr-3 focus:bg-white" />
                                </div>
                                <div className="space-y-1">
                                    <label className={labelCls}>Int. Amount</label>
                                    <Input value={data.intAmount} onChange={e => updateField('intAmount', e.target.value)}
                                        className={`${inputCls} text-right pr-3`} />
                                </div>

                                <div className="space-y-1">
                                    <label className={labelCls}>Interest Balance</label>
                                    <Input value={data.interestBalance} onChange={e => updateField('interestBalance', e.target.value)}
                                        className={`${inputCls} text-right pr-3`} />
                                </div>
                                <div className="space-y-1">
                                    <label className={labelCls}>Last Int. Payment Date</label>
                                    <DatePicker
                                        value={data.lastIntPaymentDate ? dayjs(data.lastIntPaymentDate) : null}
                                        className="w-full h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold"
                                        onChange={d => updateField('lastIntPaymentDate', d ? d.format('YYYY-MM-DD') : '')}
                                        format="DD-MMM-YYYY"
                                    />
                                </div>

                                <div className="space-y-1">
                                    <label className={labelCls}>Interest Paid</label>
                                    <Input value={data.interestPaid} onChange={e => updateField('interestPaid', e.target.value)}
                                        className={`${inputCls} text-right pr-3`} />
                                </div>
                                <div className="space-y-1">
                                    <label className={labelCls}>Status</label>
                                    <Select value={data.status || undefined} onChange={v => updateField('status', v)}
                                        className="w-full h-8 mfd-select" placeholder="Select status">
                                        <Option value="0">Active</Option>
                                        <Option value="1">Matured</Option>
                                        <Option value="2">Closed</Option>
                                    </Select>
                                </div>
                            </div>
                        </motion.div>

                        {/* Nominee Details */}
                        <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                            <div className="bg-slate-900 px-5 py-2 flex items-center justify-between">
                                <div className="flex items-center gap-2.5 text-white">
                                    <Users size={14} className="text-indigo-400" />
                                    <h3 className="text-[9px] font-black uppercase tracking-widest">Nominee Details</h3>
                                </div>
                                <button onClick={addNominee}
                                    className="h-6 px-3 bg-white/10 hover:bg-white/20 text-white rounded-md text-[8px] font-black uppercase tracking-widest flex items-center gap-1.5 transition-all active:scale-95">
                                    <Plus size={10} /> Add
                                </button>
                            </div>
                            <div className="p-1">
                                <Table
                                    columns={nomineeColumns}
                                    dataSource={data.nominees}
                                    pagination={false}
                                    size="small"
                                    className="compact-fd-table"
                                    scroll={{ y: 160 }}
                                    rowKey="id"
                                    locale={{ emptyText: <span className="text-[10px] text-slate-400 py-4 block text-center">No nominees — click Add to enter nominee details</span> }}
                                />
                            </div>
                        </motion.div>

                    </div>
                </div>

                {/* Footer */}
                <div className="px-5 py-2 bg-white border-t border-slate-100 flex items-center justify-between opacity-60 shrink-0">
                    <div className="flex items-center gap-3">
                        <Building2 size={11} className="text-slate-400" />
                        <span className="text-[10px] font-black text-slate-800 uppercase tracking-tight">Modify Fixed Deposit</span>
                        {data.selectFD && (
                            <>
                                <div className="w-px h-3 bg-slate-200" />
                                <span className="text-[8px] font-bold text-slate-400">A/C: {data.selectFD}</span>
                            </>
                        )}
                    </div>
                    <div className="flex items-center gap-1.5 text-indigo-500">
                        <Calendar size={11} />
                        <span className="text-[8px] font-black uppercase tracking-widest italic">{dayjs().format('DD-MMM-YYYY')}</span>
                    </div>
                </div>

            </div>

            <style>{`
        .mfd-select .ant-select-selector {
          background-color: #f8fafc !important;
          border: 1px solid #f1f5f9 !important;
          height: 32px !important;
          display: flex !important;
          align-items: center !important;
          border-radius: 8px !important;
          font-weight: 700 !important;
          font-size: 11px !important;
          color: #334155 !important;
          box-shadow: inset 0 2px 4px 0 rgba(0,0,0,0.05) !important;
        }
        .mfd-select.ant-select-focused .ant-select-selector {
          background-color: white !important;
          border-color: #6366f1 !important;
          box-shadow: none !important;
        }
        .compact-fd-table .ant-table-thead > tr > th {
          background: #f8fafc !important;
          padding: 8px 12px !important;
          border-bottom: 2px solid #f1f5f9 !important;
        }
        .compact-fd-table .ant-table-tbody > tr > td {
          padding: 4px 12px !important;
          border-bottom: 1px solid #f1f5f9 !important;
        }
        .ant-input:focus, .ant-picker-focused { box-shadow: none !important; }
        .ant-picker { box-shadow: inset 0 2px 4px 0 rgba(0,0,0,0.05) !important; }
      `}</style>
        </ConfigProvider>
    );
};

export default ModifyFDForm;
