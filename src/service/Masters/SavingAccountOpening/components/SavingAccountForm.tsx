// components/SavingAccountForm.tsx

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
    UserCheck
} from 'lucide-react';
import { motion } from 'framer-motion';
import dayjs from 'dayjs';
import { SavingAccountHookReturn } from '../interfaces/interface';

const { Option } = Select;
const { TextArea } = Input;

const SavingAccountForm: React.FC<SavingAccountHookReturn> = ({
    data,
    updateField,
    addNominee,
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
            title: <span className="uppercase tracking-wide text-[7px] text-slate-600 font-black">Nominee</span>,
            dataIndex: 'name',
            key: 'name',
            render: (text: string, record: any) => (
                <Input
                    value={text}
                    onChange={(e) => updateNominee(record.id, 'name', e.target.value)}
                    className="h-5 text-[8px] font-black bg-slate-50 border-2 border-slate-300 rounded focus:bg-white focus:border-indigo-500 px-1.5"
                />
            ),
        },
        {
            title: <span className="uppercase tracking-wide text-[7px] text-slate-600 font-black">Address</span>,
            dataIndex: 'address',
            key: 'address',
            render: (text: string, record: any) => (
                <Input
                    value={text}
                    onChange={(e) => updateNominee(record.id, 'address', e.target.value)}
                    className="h-5 text-[8px] font-black bg-slate-50 border-2 border-slate-300 rounded focus:bg-white focus:border-indigo-500 px-1.5"
                />
            ),
        },
        {
            title: <span className="uppercase tracking-wide text-[7px] text-slate-600 font-black text-center block">Age</span>,
            dataIndex: 'age',
            key: 'age',
            width: '70px',
            align: 'center' as const,
            render: (text: string, record: any) => (
                <Input
                    value={text}
                    onChange={(e) => updateNominee(record.id, 'age', e.target.value)}
                    className="h-5 text-[8px] font-black bg-slate-50 border-2 border-slate-300 rounded text-center focus:bg-white focus:border-indigo-500 px-1"
                />
            ),
        },
        {
            title: <span className="uppercase tracking-wide text-[7px] text-slate-600 font-black text-center block">Relation</span>,
            dataIndex: 'relation',
            key: 'relation',
            width: '110px',
            align: 'center' as const,
            render: (text: string, record: any) => (
                <Input
                    value={text}
                    onChange={(e) => updateNominee(record.id, 'relation', e.target.value)}
                    className="h-5 text-[8px] font-black bg-slate-50 border-2 border-slate-300 rounded text-center focus:bg-white focus:border-indigo-500 px-1"
                />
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

                {/* Ultra-Compact Header */}
                <div className="bg-gradient-to-r from-slate-900 via-indigo-900 to-slate-900 px-2 py-1 flex items-center justify-between z-10 shrink-0 shadow-lg border-b-2 border-indigo-600">
                    <div className="flex items-center gap-1.5">
                        <div className="bg-indigo-600 p-1 rounded border border-indigo-400 shadow-lg">
                            <Activity size={12} className="text-white" />
                        </div>
                        <div>
                            <h1 className="text-[9px] font-black text-white tracking-wide leading-none uppercase">Saving Account Opening</h1>
                            <div className="flex items-center gap-1 mt-0.5 text-[6px] font-black text-indigo-300 uppercase tracking-wide leading-none">
                                <ShieldCheck size={7} className="text-indigo-400" /> Registry Terminal
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-1">
                        <button onClick={reset} className="h-5 px-2 bg-white/10 hover:bg-white/20 text-white rounded text-[7px] font-black transition-all flex items-center gap-1 transform active:scale-95 uppercase tracking-wide border border-white/20">
                            <RotateCcw size={10} /> Purge
                        </button>
                        <button onClick={save} className="h-5 px-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-[7px] font-black transition-all flex items-center gap-1 transform active:scale-95 uppercase tracking-wide shadow-lg border border-indigo-400">
                            <Save size={10} /> Save
                        </button>
                        <div className="h-3 w-px bg-slate-700" />
                        <button onClick={handleExit} className="h-5 px-2 bg-rose-600/20 hover:bg-rose-600 text-rose-400 hover:text-white rounded text-[7px] font-black transition-all flex items-center gap-1 transform active:scale-95 uppercase tracking-wide border border-rose-500/30">
                            <X size={10} /> Exit
                        </button>
                    </div>
                </div>

                {/* Workspace - Ultra-Compact */}
                <div className="flex-1 overflow-auto p-1.5 bg-slate-50">
                    <div className="max-w-5xl mx-auto space-y-1.5 pb-2">

                        {/* Identity Strip - Ultra-Compact */}
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white border-2 border-slate-200 rounded shadow-sm overflow-hidden flex flex-col md:flex-row"
                        >
                            <div className="md:w-1/6 bg-gradient-to-br from-slate-900 to-indigo-900 p-2 text-white flex flex-col justify-center items-center text-center relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-2 opacity-5 pointer-events-none">
                                    <UserCheck size={60} strokeWidth={1} />
                                </div>
                                <div className="bg-indigo-500/20 w-fit p-1.5 rounded border border-indigo-400/30 text-indigo-300 relative z-10 mb-1">
                                    <User size={16} />
                                </div>
                                <span className="text-[6px] font-black text-slate-400 uppercase tracking-wide relative z-10">Identity</span>
                            </div>
                            <div className="md:w-5/6 p-1.5 grid grid-cols-1 md:grid-cols-5 gap-1.5 items-end bg-white">
                                <div className="space-y-0.5">
                                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Member Ref</label>
                                    <div className="flex gap-1">
                                        <div className="relative flex-1 group">
                                            <Hash size={11} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
                                            <Input
                                                value={data.memberNo}
                                                onChange={(e) => updateField('memberNo', e.target.value)}
                                                className="h-6 pl-8 bg-slate-50 border-2 border-slate-300 rounded text-[9px] font-mono font-black text-indigo-700 focus:bg-white focus:border-indigo-500 px-1.5"
                                                placeholder="M-00XX"
                                            />
                                        </div>
                                        <button className="h-6 w-6 bg-slate-100 hover:bg-indigo-600 hover:text-white rounded flex items-center justify-center text-slate-400 transition-all active:scale-90 flex-shrink-0">
                                            <Search size={12} />
                                        </button>
                                    </div>
                                </div>
                                <div className="space-y-0.5">
                                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Salutation</label>
                                    <Select
                                        value={data.prefix}
                                        onChange={(value) => updateField('prefix', value)}
                                        className="w-full h-6 ultra-compact-sa-select"
                                    >
                                        <Option value="Mr.">Mr.</Option>
                                        <Option value="Mrs.">Mrs.</Option>
                                        <Option value="Ms.">Ms.</Option>
                                        <Option value="Dr.">Dr.</Option>
                                    </Select>
                                </div>
                                <div className="space-y-0.5 md:col-span-3">
                                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Member Name (First / Middle / Last)</label>
                                    <div className="flex gap-1">
                                        <Input value={data.firstName} onChange={(e) => updateField('firstName', e.target.value)} placeholder="First" className="h-6 bg-slate-50 border-2 border-slate-300 rounded text-[9px] font-black focus:bg-white focus:border-indigo-500 px-1.5" />
                                        <Input value={data.middleName} onChange={(e) => updateField('middleName', e.target.value)} placeholder="Middle" className="h-6 bg-slate-50 border-2 border-slate-300 rounded text-[9px] font-black focus:bg-white focus:border-indigo-500 px-1.5" />
                                        <Input value={data.lastName} onChange={(e) => updateField('lastName', e.target.value)} placeholder="Last" className="h-6 bg-slate-50 border-2 border-slate-300 rounded text-[9px] font-black focus:bg-white focus:border-indigo-500 px-1.5" />
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        {/* Account Parameters Grid - Ultra-Compact */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-1.5">

                            {/* Ledger Metrics - Ultra-Compact */}
                            <motion.div
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 }}
                                className="bg-white border-2 border-slate-200 rounded shadow-sm overflow-hidden"
                            >
                                <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-2 py-0.5 border-b-2 border-slate-200 flex items-center justify-between">
                                    <div className="flex items-center gap-1">
                                        <Landmark size={11} className="text-slate-600" />
                                        <h3 className="text-[7px] font-black text-slate-900 uppercase tracking-wide leading-none">Account Schema</h3>
                                    </div>
                                </div>
                                <div className="p-1.5 grid grid-cols-2 gap-1.5">
                                    <div className="space-y-0.5">
                                        <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Account Number</label>
                                        <div className="relative group">
                                            <Hash size={11} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600" />
                                            <Input value={data.accountNo} onChange={(e) => updateField('accountNo', e.target.value)} className="h-6 pl-8 bg-slate-50 border-2 border-slate-300 rounded text-[9px] font-black text-indigo-700 focus:bg-white focus:border-indigo-500 px-1.5" />
                                        </div>
                                    </div>
                                    <div className="space-y-0.5">
                                        <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Opening Date</label>
                                        <DatePicker
                                            value={data.openingDate ? dayjs(data.openingDate) : null}
                                            className="w-full h-6 bg-slate-50 border-2 border-slate-300 rounded text-[9px] font-black ultra-compact-sa-datepicker"
                                            onChange={(date) => updateField('openingDate', date ? date.format('YYYY-MM-DD') : '')}
                                            format="DD-MMM-YY"
                                        />
                                    </div>
                                    <div className="space-y-0.5">
                                        <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Ledger Group</label>
                                        <Select value={data.ledgerGroup} onChange={(value) => updateField('ledgerGroup', value)} className="w-full h-6 ultra-compact-sa-select">
                                            <Option value="General">General Savings</Option>
                                            <Option value="Staff">Staff Savings</Option>
                                            <Option value="Institutional">Institutional</Option>
                                        </Select>
                                    </div>
                                    <div className="space-y-0.5">
                                        <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Initial Balance</label>
                                        <div className="relative group">
                                            <DollarSign size={11} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400" />
                                            <Input value={data.openingBalance} onChange={(e) => updateField('openingBalance', e.target.value)} className="h-6 pl-7 bg-slate-50 border-2 border-slate-300 rounded text-[9px] font-black text-slate-700 focus:bg-white focus:border-indigo-500 text-right px-1.5" />
                                        </div>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Instruction & Status Block - Ultra-Compact */}
                            <motion.div
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.15 }}
                                className="flex flex-col gap-1.5"
                            >
                                <div className="flex-1 bg-white border-2 border-slate-200 rounded p-1.5 space-y-1 shadow-sm">
                                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5 flex items-center gap-1">
                                        <Info size={10} className="text-slate-600" /> Technical Directives
                                    </label>
                                    <TextArea
                                        value={data.specialInstructions}
                                        onChange={(e) => updateField('specialInstructions', e.target.value)}
                                        rows={3}
                                        className="bg-slate-50 border-2 border-slate-300 rounded text-[8px] font-bold p-1 resize-none focus:bg-white focus:border-indigo-500"
                                        placeholder="Special instructions..."
                                    />
                                </div>
                            </motion.div>
                        </div>

                        {/* Nominee Registry Section - Ultra-Compact with Scroll */}
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="bg-white border-2 border-slate-200 rounded shadow-sm overflow-hidden"
                        >
                            <div className="bg-gradient-to-r from-slate-900 to-indigo-900 px-2 py-1 flex items-center justify-between">
                                <div className="flex items-center gap-1.5 text-white">
                                    <Users size={12} className="text-indigo-400" />
                                    <h3 className="text-[7px] font-black uppercase tracking-wide">Nominee Registry</h3>
                                </div>
                                <button
                                    onClick={addNominee}
                                    className="h-5 px-2 bg-white/10 hover:bg-white/20 text-white rounded text-[7px] font-black uppercase tracking-wide flex items-center gap-1 transition-all active:scale-95 border border-white/20"
                                >
                                    <Plus size={9} /> Add
                                </button>
                            </div>
                            <div className="p-0 max-h-[180px] overflow-auto nominee-scroll">
                                <Table
                                    columns={nomineeColumns}
                                    dataSource={data.nominees}
                                    pagination={false}
                                    size="small"
                                    className="ultra-compact-sa-table"
                                    scroll={{ x: 'max-content' }}
                                    rowClassName={(record, index) => index % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'}
                                />
                            </div>
                        </motion.div>

                    </div>
                </div>

                {/* Compact Footer */}
                <div className="px-2 py-0.5 bg-white border-t-2 border-slate-200 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-1.5">
                        <Building2 size={9} className="text-slate-400" />
                        <div className="flex items-center gap-1.5">
                            <span className="text-[8px] font-black text-slate-700 uppercase tracking-tight leading-none">Saving Ledger System</span>
                            <div className="w-px h-2 bg-slate-300" />
                            <span className="text-[6px] font-black text-slate-500 uppercase tracking-wide leading-none">Authorized</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-1 text-indigo-600">
                        <Calendar size={9} />
                        <span className="text-[6px] font-black uppercase tracking-wide">{dayjs().format('DD-MMM-YY')}</span>
                    </div>
                </div>
            </div>

            <style>{`
        /* Ultra-Compact Select Styles */
        .ultra-compact-sa-select .ant-select-selector {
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
        
        .ultra-compact-sa-select.ant-select-focused .ant-select-selector {
           background-color: white !important;
           border: 2px solid #6366f1 !important;
           box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.1) !important;
        }
        
        .ultra-compact-sa-select .ant-select-selection-item {
          line-height: 20px !important;
          font-weight: 900 !important;
        }
        
        .ultra-compact-sa-select .ant-select-arrow {
          font-size: 10px !important;
        }
        
        .ultra-compact-sa-select .ant-select-selection-placeholder {
          font-size: 8px !important;
          font-weight: 700 !important;
        }

        /* Ultra-Compact DatePicker */
        .ultra-compact-sa-datepicker .ant-picker-input > input {
          font-size: 9px !important;
          font-weight: 900 !important;
        }
        
        .ultra-compact-sa-datepicker .ant-picker-suffix {
          font-size: 10px !important;
        }

        /* Ultra-Compact Table */
        .ultra-compact-sa-table .ant-table-thead > tr > th {
          background: #f8fafc !important;
          padding: 4px 8px !important;
          border-bottom: 2px solid #e2e8f0 !important;
        }

        .ultra-compact-sa-table .ant-table-tbody > tr > td {
          padding: 3px 8px !important;
          border-bottom: 1px solid #f1f5f9 !important;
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
        
        /* TextArea */
        .ant-input-textarea textarea {
          font-weight: 900 !important;
        }
        
        .ant-input-textarea textarea::placeholder {
          font-weight: 700 !important;
          font-size: 7px !important;
        }
      `}</style>
        </ConfigProvider>
    );
};

export default SavingAccountForm;
