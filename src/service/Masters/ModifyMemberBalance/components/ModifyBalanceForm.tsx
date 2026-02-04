// components/ModifyBalanceForm.tsx

import React from 'react';
import {
    ConfigProvider,
    Input,
    Select,
    Table
} from 'antd';
import {
    User,
    Landmark,
    Calendar,
    DollarSign,
    RotateCcw,
    Save,
    X,
    ShieldCheck,
    Building2,
    Hash,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    MoreHorizontal,
    Activity,
    UserCheck,
    CreditCard,
    PieChart,
    Info
} from 'lucide-react';
import { motion } from 'framer-motion';
import dayjs from 'dayjs';

const { Option } = Select;

interface ModifyBalanceFormProps {
    formData: any;
    wing: string;
    setWing: (value: string) => void;
    members: any[];
    selectedMember: any;
    setSelectedMember: (member: any) => void;
    setShareAmount: (value: string) => void;
    setSavingAmount: (value: string) => void;
    setSuspense: (value: string) => void;
    handleNestedChange: (field: string, key: string, value: string) => void;
    save: () => void;
    reset: () => void;
}

const ModifyBalanceForm: React.FC<ModifyBalanceFormProps> = ({
    formData,
    wing,
    setWing,
    members,
    selectedMember,
    setSelectedMember,
    setShareAmount,
    setSavingAmount,
    setSuspense,
    handleNestedChange,
    save,
    reset
}) => {

    const handleExit = () => {
        if (window.electron?.ipcRenderer) {
            window.electron.ipcRenderer.send('close-window');
        }
    };

    const tableColumns = [
        { title: 'Ledger Code', dataIndex: 'col1', key: 'col1' },
        { title: 'Folio No', dataIndex: 'col2', key: 'col2' },
        { title: 'Investment', dataIndex: 'col3', key: 'col3' },
        { title: 'Current Val', dataIndex: 'col4', key: 'col4' },
        { title: 'Profit/Loss', dataIndex: 'col5', key: 'col5' },
        { title: 'Dividends', dataIndex: 'col6', key: 'col6' },
        { title: 'Status', dataIndex: 'col7', key: 'col7' },
        { title: 'Last Audit', dataIndex: 'col8', key: 'col8' },
    ].map(col => ({
        ...col,
        title: <span className="uppercase tracking-widest text-[9px] text-slate-400 font-black">{col.title}</span>,
        className: 'text-[10px] font-bold text-slate-600',
        align: 'center' as const,
    }));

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
                            <Activity size={16} />
                        </div>
                        <div>
                            <h1 className="text-[11px] font-black text-white tracking-tight leading-none uppercase">Modify Member Balance</h1>
                            <div className="flex items-center gap-1.5 mt-0.5 text-[7px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                <ShieldCheck size={8} className="text-indigo-400" /> Operational Audit Terminal
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button onClick={reset} className="h-7 px-3 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
                            <RotateCcw size={12} /> Revert
                        </button>
                        <button onClick={save} className="h-7 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest shadow-lg shadow-indigo-600/20">
                            <Save size={12} /> Commit Audit
                        </button>
                        <div className="h-4 w-px bg-slate-700 mx-1" />
                        <button onClick={handleExit} className="h-7 px-3 bg-rose-600/10 hover:bg-rose-600 text-rose-500 hover:text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
                            <X size={12} /> Exit
                        </button>
                    </div>
                </div>

                {/* Workspace */}
                <div className="flex-1 overflow-auto p-3 bg-slate-50/50">
                    <div className="max-w-6xl mx-auto space-y-3 pb-4">

                        {/* Context Matrix Strip */}
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col md:flex-row"
                        >
                            <div className="md:w-[15%] bg-slate-900 p-4 text-white flex flex-col justify-center items-center md:items-start text-center md:text-left relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                                    <UserCheck size={100} strokeWidth={1} />
                                </div>
                                <div className="bg-indigo-500/10 w-fit p-2 rounded-lg mb-2 border border-indigo-500/20 text-indigo-400 relative z-10">
                                    <Building2 size={18} />
                                </div>
                                <span className="text-[8px] font-black text-slate-400 uppercase tracking-[0.2em] relative z-10">Registry Focus</span>
                            </div>
                            <div className="md:w-[85%] p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-end bg-white">
                                <div className="space-y-1">
                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Administrative Wing</label>
                                    <Select
                                        value={wing}
                                        onChange={(value) => setWing(value)}
                                        placeholder="Select Wing"
                                        className="w-full h-8 compact-mb-select"
                                    >
                                        <Option value="A">Wing A</Option>
                                        <Option value="B">Wing B</Option>
                                        <Option value="C">Wing C</Option>
                                    </Select>
                                </div>
                                <div className="space-y-1 lg:col-span-2">
                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Member Navigation & Selection</label>
                                    <div className="flex gap-1">
                                        <div className="flex rounded-lg overflow-hidden border border-slate-200 shadow-sm border-separate shrink-0">
                                            <button className="h-8 w-8 flex items-center justify-center bg-white hover:bg-slate-50 text-slate-400 border-r border-slate-100 transition-colors active:scale-95"><ChevronsLeft size={14} /></button>
                                            <button className="h-8 w-8 flex items-center justify-center bg-white hover:bg-slate-50 text-slate-400 border-r border-slate-100 transition-colors active:scale-95"><ChevronLeft size={14} /></button>
                                        </div>

                                        <Select
                                            value={selectedMember?.id || ''}
                                            onChange={(value) => {
                                                const member = members.find(m => m.id === value) || null;
                                                setSelectedMember(member);
                                            }}
                                            placeholder="Select Member Strategy..."
                                            className="flex-1 h-8 compact-mb-select"
                                            showSearch
                                        >
                                            {members.map((member) => (
                                                <Option key={member.id} value={member.id}>
                                                    {member.name}
                                                </Option>
                                            ))}
                                        </Select>

                                        <div className="flex rounded-lg overflow-hidden border border-slate-200 shadow-sm border-separate shrink-0">
                                            <button className="h-8 w-8 flex items-center justify-center bg-white hover:bg-slate-50 text-slate-400 border-r border-slate-100 transition-colors active:scale-95"><ChevronRight size={14} /></button>
                                            <button className="h-8 w-8 flex items-center justify-center bg-white hover:bg-slate-50 text-slate-400 border-r border-slate-100 transition-colors active:scale-95"><ChevronsRight size={14} /></button>
                                            <button className="h-8 w-8 flex items-center justify-center bg-white hover:bg-slate-50 text-indigo-500 transition-colors active:scale-95"><MoreHorizontal size={14} /></button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        {/* Financial Ledger Matrix */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">

                            {/* Share Capital Logic */}
                            <motion.div
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 }}
                                className="bg-white border border-slate-200 rounded-xl overflow-hidden"
                            >
                                <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                    <PieChart size={12} className="text-indigo-600" />
                                    <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Share Capital Schema</span>
                                </div>
                                <div className="p-4 space-y-3">
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Opening Equity</label>
                                        <div className="relative group">
                                            <Hash size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500" />
                                            <Input value={formData.shareAmount} onChange={(e) => setShareAmount(e.target.value)} className="h-8 pl-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-black text-indigo-600 focus:bg-white inset-shadow-input text-right pr-3" />
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Capital Installment</label>
                                        <div className="relative group">
                                            <DollarSign size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500" />
                                            <Input value={formData.shareAmount} onChange={(e) => setShareAmount(e.target.value)} className="h-8 pl-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold text-slate-600 focus:bg-white inset-shadow-input text-right pr-3" />
                                        </div>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Voluntary Savings Logic */}
                            <motion.div
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.15 }}
                                className="bg-white border border-slate-200 rounded-xl overflow-hidden"
                            >
                                <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                    <CreditCard size={12} className="text-indigo-600" />
                                    <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Savings Subscription</span>
                                </div>
                                <div className="p-4 space-y-3">
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Subscription Opening</label>
                                        <div className="relative group">
                                            <Hash size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500" />
                                            <Input value={formData.savingAmount} onChange={(e) => setSavingAmount(e.target.value)} className="h-8 pl-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-black text-indigo-600 focus:bg-white inset-shadow-input text-right pr-3" />
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Monthly Contribution</label>
                                        <div className="relative group">
                                            <DollarSign size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500" />
                                            <Input value={formData.savingAmount} onChange={(e) => setSavingAmount(e.target.value)} className="h-8 pl-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold text-slate-600 focus:bg-white inset-shadow-input text-right pr-3" />
                                        </div>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Operational & Suspense Matrix */}
                            <motion.div
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                                className="bg-white border border-slate-200 rounded-xl overflow-hidden"
                            >
                                <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                    <Activity size={12} className="text-indigo-600" />
                                    <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Operational Flow</span>
                                </div>
                                <div className="p-4 space-y-3">
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Compulsory Deposit Val</label>
                                        <div className="flex gap-1.5">
                                            <Input value={formData.deposit.opening} onChange={(e) => handleNestedChange('deposit', 'opening', e.target.value)} className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[10px] font-bold text-center inset-shadow-input" placeholder="Op." />
                                            <Input value={formData.deposit.current} onChange={(e) => handleNestedChange('deposit', 'current', e.target.value)} className="h-8 bg-indigo-50/20 border-indigo-100 rounded-lg text-[10px] font-black text-indigo-600 text-center inset-shadow-input" placeholder="Cur." />
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Suspense Settlement Bal</label>
                                        <div className="relative group">
                                            <Info size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-300" />
                                            <Input value={formData.suspense} onChange={(e) => setSuspense(e.target.value)} className="h-8 pl-8 bg-rose-50/20 border-rose-100 rounded-lg text-[11px] font-black text-rose-600 text-right pr-3 inset-shadow-input" />
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        </div>

                        {/* Comprehensive Balance Registry Section */}
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.25 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                        >
                            <div className="bg-slate-900 px-5 py-2 flex items-center justify-between">
                                <div className="flex items-center gap-2.5 text-white">
                                    <Landmark size={14} className="text-indigo-400" />
                                    <h3 className="text-[9px] font-black uppercase tracking-widest">Comprehensive Balance Registry</h3>
                                </div>
                                <div className="px-2.5 py-0.5 bg-white/10 text-white rounded-full text-[8px] font-black uppercase tracking-wider border border-white/5">
                                    Live Ledger Stream
                                </div>
                            </div>
                            <div className="p-1">
                                <Table
                                    columns={tableColumns}
                                    dataSource={[]}
                                    pagination={false}
                                    size="small"
                                    className="compact-mb-table"
                                    scroll={{ y: 200 }}
                                    locale={{
                                        emptyText: (
                                            <div className="py-12 text-center opacity-40">
                                                <User size={30} className="mx-auto mb-2 text-slate-300" />
                                                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">No Registry Match Found</p>
                                            </div>
                                        )
                                    }}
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
                            <span className="text-[10px] font-black text-slate-800 uppercase tracking-tight leading-none">Audit Management</span>
                            <div className="w-px h-3 bg-slate-200" />
                            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                {selectedMember?.name ? `Context: ${selectedMember.name}` : 'Awaiting Context'}
                            </span>
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-indigo-500">
                        <Calendar size={11} />
                        <span className="text-[8px] font-black uppercase tracking-widest italic">{dayjs().format('DD-MMM-YYYY')}</span>
                    </div>
                </div>
            </div>

            <style>{`
        .compact-mb-select .ant-select-selector {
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
        
        .compact-mb-select.ant-select-focused .ant-select-selector {
           background-color: white !important;
           border: 1px solid #6366f1 !important;
           box-shadow: none !important;
        }

        .compact-mb-table .ant-table-thead > tr > th {
          background: #f8fafc !important;
          padding: 8px 12px !important;
          border-bottom: 2px solid #f1f5f9 !important;
          height: 32px !important;
        }

        .compact-mb-table .ant-table-tbody > tr > td {
          padding: 6px 12px !important;
          border-bottom: 1px solid #f1f5f9 !important;
        }

        .inset-shadow-input {
          box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.05) !important;
        }
        
        .ant-input:focus, .ant-picker-focused {
          box-shadow: none !important;
        }
      `}</style>
        </ConfigProvider>
    );
};

export default ModifyBalanceForm;
