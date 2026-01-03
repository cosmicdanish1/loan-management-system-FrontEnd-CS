// components/ModifyFDForm.tsx

import React from 'react';
import {
    ConfigProvider,
    Input,
    Select,
    DatePicker,
    Table
} from 'antd';
import {
    User,
    Landmark,
    Calendar,
    DollarSign,
    Users,
    Save,
    RotateCcw,
    Plus,
    Search,
    ShieldCheck,
    Building2,
    Info,
    X,
    Hash,
    Activity,
    UserCheck,
    Edit,
    ChevronDown,
    Trash2,
    FileText
} from 'lucide-react';
import { motion } from 'framer-motion';
import dayjs from 'dayjs';
import { ModifyFDHookReturn } from '../interfaces/interface';

const { Option } = Select;

const ModifyFDForm: React.FC<ModifyFDHookReturn> = ({
    data,
    updateSelectFD,
    updatePrefix,
    updateFirstName,
    updateMiddleName,
    updateLastName,
    updateCertificateNo,
    updateDepositDate,
    updateRate,
    updateDepositPeriod,
    updateMaturityDate,
    updateFdAmount,
    updateMaturityAmount,
    updateIntAmount,
    updateInterestBalance,
    updateLastIntPaymentDate,
    updateInterestPaid,
    updateStatus,
    addNominee,
    removeNominee,
    updateNominee,
    save,
    reset
}) => {

    const handleExit = () => {
        if (window.electron?.ipcRenderer) {
            window.electron.ipcRenderer.send('close-window');
        }
    };

    const nomineeColumns = [
        {
            title: <span className="uppercase tracking-widest text-[9px] text-slate-400 font-black">Nominee</span>,
            dataIndex: 'name',
            key: 'name',
            render: (text: string, record: any) => (
                <Input
                    value={text}
                    onChange={(e) => updateNominee(record.id, 'name', e.target.value)}
                    className="h-7 text-[10px] font-bold bg-slate-50/50 border-slate-100 rounded-lg focus:bg-white inset-shadow-input"
                />
            ),
        },
        {
            title: <span className="uppercase tracking-widest text-[9px] text-slate-400 font-black">Relation</span>,
            dataIndex: 'relation',
            key: 'relation',
            width: '150px',
            render: (text: string, record: any) => (
                <Input
                    value={text}
                    onChange={(e) => updateNominee(record.id, 'relation', e.target.value)}
                    className="h-7 text-[10px] font-bold bg-slate-50/50 border-slate-100 rounded-lg focus:bg-white inset-shadow-input"
                />
            ),
        },
        {
            title: <span className="uppercase tracking-widest text-[9px] text-slate-400 font-black text-center block">Age</span>,
            dataIndex: 'age',
            key: 'age',
            width: '80px',
            align: 'center' as const,
            render: (text: string, record: any) => (
                <Input
                    value={text}
                    onChange={(e) => updateNominee(record.id, 'age', e.target.value)}
                    className="h-7 text-[10px] font-bold bg-slate-50/50 border-slate-100 rounded-lg text-center focus:bg-white inset-shadow-input"
                />
            ),
        },
        {
            title: <span className="uppercase tracking-widest text-[9px] text-slate-400 font-black text-center block">Action</span>,
            key: 'action',
            width: '80px',
            align: 'center' as const,
            render: (_: any, record: any) => (
                <button
                    onClick={() => removeNominee(record.id)}
                    className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                >
                    <Trash2 size={14} />
                </button>
            ),
        },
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
                <div className="bg-slate-900 px-4 py-2 flex items-center justify-between z-10 shrink-0 shadow-lg">
                    <div className="flex items-center gap-2.5">
                        <div className="bg-indigo-600 p-1.5 rounded-lg text-white shadow-lg shadow-indigo-600/20">
                            <Edit size={16} />
                        </div>
                        <div>
                            <h1 className="text-[11px] font-black text-white tracking-tight leading-none uppercase">Modify FD Account</h1>
                            <div className="flex items-center gap-1.5 mt-0.5 text-[7px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                <ShieldCheck size={8} className="text-indigo-400" /> Administrative Update Terminal
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button onClick={reset} className="h-7 px-3 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
                            <RotateCcw size={12} /> Revert
                        </button>
                        <button onClick={save} className="h-7 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest shadow-lg shadow-indigo-600/20">
                            <Save size={12} /> Commit Changes
                        </button>
                        <div className="h-4 w-px bg-slate-700 mx-1" />
                        <button onClick={handleExit} className="h-7 px-3 bg-rose-600/10 hover:bg-rose-600 text-rose-500 hover:text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
                            <X size={12} /> Exit
                        </button>
                    </div>
                </div>

                {/* Workspace - Unified & High-Density */}
                <div className="flex-1 overflow-auto p-3 bg-slate-50/50">
                    <div className="max-w-6xl mx-auto space-y-3 pb-4">

                        {/* Identity & Discovery Strip */}
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col md:flex-row"
                        >
                            <div className="md:w-[15%] bg-slate-900 p-4 text-white flex flex-col justify-center items-center md:items-start text-center md:text-left relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                                    <Search size={100} strokeWidth={1} />
                                </div>
                                <div className="bg-indigo-500/10 w-fit p-2 rounded-lg mb-2 border border-indigo-500/20 text-indigo-400 relative z-10">
                                    <Hash size={18} />
                                </div>
                                <span className="text-[8px] font-black text-slate-400 uppercase tracking-[0.2em] relative z-10">Registry Lookup</span>
                            </div>
                            <div className="md:w-[85%] p-4 grid grid-cols-1 md:grid-cols-4 lg:grid-cols-5 gap-3 items-end bg-white">
                                <div className="space-y-1 lg:col-span-1">
                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Select FD Account</label>
                                    <div className="relative group">
                                        <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors z-10" />
                                        <Select
                                            value={data.selectFD}
                                            onChange={updateSelectFD}
                                            placeholder="Select Ledger..."
                                            className="w-full h-8 compact-fd-select pl-8"
                                            showSearch
                                        >
                                            <Option value="FD001">FD001 - John Doe</Option>
                                            <Option value="FD002">FD002 - Jane Smith</Option>
                                        </Select>
                                    </div>
                                </div>
                                <div className="space-y-1 lg:col-span-4">
                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Member Identity Profile</label>
                                    <div className="flex gap-1.5">
                                        <Select
                                            value={data.prefix}
                                            onChange={updatePrefix}
                                            className="w-[80px] h-8 compact-fd-select"
                                        >
                                            <Option value="Mr.">Mr.</Option>
                                            <Option value="Mrs.">Mrs.</Option>
                                            <Option value="Ms.">Ms.</Option>
                                        </Select>
                                        <Input value={data.firstName} onChange={(e) => updateFirstName(e.target.value)} placeholder="First Name" className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold focus:bg-white inset-shadow-input" />
                                        <Input value={data.middleName} onChange={(e) => updateMiddleName(e.target.value)} placeholder="Middle Name" className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold focus:bg-white inset-shadow-input" />
                                        <Input value={data.lastName} onChange={(e) => updateLastName(e.target.value)} placeholder="Last Name" className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold focus:bg-white inset-shadow-input" />
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        {/* Financial Parameters Matrix */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">

                            {/* Deposit Logic */}
                            <motion.div
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 }}
                                className="bg-white border border-slate-200 rounded-xl overflow-hidden"
                            >
                                <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                    <FileText size={12} className="text-indigo-600" />
                                    <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Term Deposit Schema</span>
                                </div>
                                <div className="p-4 grid grid-cols-2 gap-x-4 gap-y-3">
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Certificate No.</label>
                                        <Input value={data.certificateNo} onChange={(e) => updateCertificateNo(e.target.value)} className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-black text-indigo-600 inset-shadow-input" />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Deposit Date</label>
                                        <DatePicker
                                            value={data.depositDate ? dayjs(data.depositDate) : null}
                                            className="w-full h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold"
                                            onChange={(date) => updateDepositDate(date ? date.format('YYYY-MM-DD') : '')}
                                            format="DD-MMM-YYYY"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Interest Rate (%)</label>
                                        <Input value={data.rate} onChange={(e) => updateRate(e.target.value)} className="h-8 bg-indigo-50/20 border-indigo-100 rounded-lg text-[11px] font-black text-indigo-600 text-center inset-shadow-input" />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Period / Duration</label>
                                        <Input value={data.depositPeriod} onChange={(e) => updateDepositPeriod(e.target.value)} className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold text-center inset-shadow-input" />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Maturity Date</label>
                                        <DatePicker
                                            value={data.maturityDate ? dayjs(data.maturityDate) : null}
                                            className="w-full h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold"
                                            onChange={(date) => updateMaturityDate(date ? date.format('YYYY-MM-DD') : '')}
                                            format="DD-MMM-YYYY"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Maturity Value</label>
                                        <Input value={data.maturityAmount} onChange={(e) => updateMaturityAmount(e.target.value)} className="h-8 bg-emerald-50/20 border-emerald-100 rounded-lg text-[11px] font-black text-emerald-600 text-right pr-3 inset-shadow-input" />
                                    </div>
                                </div>
                            </motion.div>

                            {/* Financial Status & Interest Flow */}
                            <motion.div
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.15 }}
                                className="bg-white border border-slate-200 rounded-xl overflow-hidden"
                            >
                                <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                    <DollarSign size={12} className="text-indigo-600" />
                                    <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Internal Ledger Status</span>
                                </div>
                                <div className="p-4 grid grid-cols-2 gap-x-4 gap-y-3">
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Principal Amount</label>
                                        <Input value={data.fdAmount} onChange={(e) => updateFdAmount(e.target.value)} className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-black text-right pr-3 inset-shadow-input" />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Interest Balance</label>
                                        <Input value={data.interestBalance} onChange={(e) => updateInterestBalance(e.target.value)} className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold text-right pr-3 inset-shadow-input" />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Interest Accrued</label>
                                        <Input value={data.intAmount} onChange={(e) => updateIntAmount(e.target.value)} className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold text-right pr-3 inset-shadow-input" />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Interest Disbursed</label>
                                        <Input value={data.interestPaid} onChange={(e) => updateInterestPaid(e.target.value)} className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold text-right pr-3 inset-shadow-input" />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Last Payment Date</label>
                                        <DatePicker
                                            value={data.lastIntPaymentDate ? dayjs(data.lastIntPaymentDate) : null}
                                            className="w-full h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold"
                                            onChange={(date) => updateLastIntPaymentDate(date ? date.format('YYYY-MM-DD') : '')}
                                            format="DD-MMM-YYYY"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Operational Status</label>
                                        <Select
                                            value={data.status}
                                            onChange={updateStatus}
                                            className="w-full h-8 compact-fd-select"
                                        >
                                            <Option value="Active">Active</Option>
                                            <Option value="Matured">Matured</Option>
                                            <Option value="Closed">Closed</Option>
                                        </Select>
                                    </div>
                                </div>
                            </motion.div>
                        </div>

                        {/* Nominee Registry Section */}
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                        >
                            <div className="bg-slate-900 px-5 py-2 flex items-center justify-between">
                                <div className="flex items-center gap-2.5 text-white">
                                    <Users size={14} className="text-indigo-400" />
                                    <h3 className="text-[9px] font-black uppercase tracking-widest">Nominee Designation Registry</h3>
                                </div>
                                <button
                                    onClick={addNominee}
                                    className="h-6 px-3 bg-white/10 hover:bg-white/20 text-white rounded-md text-[8px] font-black uppercase tracking-widest flex items-center gap-1.5 transition-all shadow-lg active:scale-95"
                                >
                                    <Plus size={10} /> Add Entry
                                </button>
                            </div>
                            <div className="p-1">
                                <Table
                                    columns={nomineeColumns}
                                    dataSource={data.nominees}
                                    pagination={false}
                                    size="small"
                                    className="compact-fd-table"
                                    scroll={{ y: 150 }}
                                    rowClassName={(record, index) => index % 2 === 0 ? 'bg-white' : 'bg-slate-50/20'}
                                />
                            </div>
                        </motion.div>

                    </div>
                </div>

                {/* Global System Footer */}
                <div className="px-5 py-2 bg-white border-t border-slate-100 flex items-center justify-between opacity-60 shrink-0">
                    <div className="flex items-center gap-3">
                        <Building2 size={11} className="text-slate-400" />
                        <div className="flex items-center gap-3">
                            <span className="text-[10px] font-black text-slate-800 uppercase tracking-tight leading-none">Term Deposit Registry</span>
                            <div className="w-px h-3 bg-slate-200" />
                            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">Authorized Node Access</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-indigo-500">
                        <Calendar size={11} />
                        <span className="text-[8px] font-black uppercase tracking-widest italic">{dayjs().format('DD-MMM-YYYY')}</span>
                    </div>
                </div>
            </div>

            <style>{`
        .compact-fd-select .ant-select-selector {
          background-color: #f8fafc !important;
          border: 1px solid #f1f5f9 !important;
          height: 32px !important;
          display: flex !important;
          align-items: center !important;
          border-radius: 8px !important;
          font-weight: 700 !important;
          font-size: 11px !important;
          color: #334155 !important;
          box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.05) !important;
        }
        
        .compact-fd-select.ant-select-focused .ant-select-selector {
           background-color: white !important;
           border: 1px solid #6366f1 !important;
           box-shadow: none !important;
        }

        .compact-fd-table .ant-table-thead > tr > th {
          background: #f8fafc !important;
          padding: 8px 12px !important;
          border-bottom: 2px solid #f1f5f9 !important;
          height: 32px !important;
        }

        .compact-fd-table .ant-table-tbody > tr > td {
          padding: 4px 12px !important;
          border-bottom: 1px solid #f1f5f9 !important;
        }

        .inset-shadow-input {
          box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.05) !important;
        }
        
        .ant-input:focus, .ant-picker-focused {
          box-shadow: none !important;
        }

        .ant-picker {
           box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.05) !important;
        }
      `}</style>
        </ConfigProvider>
    );
};

export default ModifyFDForm;
