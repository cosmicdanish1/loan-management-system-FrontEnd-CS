// components/MemberBalanceTransferForm.tsx

import React, { useRef } from 'react';
import {
    ConfigProvider,
    Select,
} from 'antd';
import {
    ArrowRightLeft,
    RotateCcw,
    Save,
    X,
    ShieldCheck,
    Building2,
    Users,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    MoreHorizontal,
    Wallet,
    Coins,
    PiggyBank,
    CheckCircle,
    AlertCircle
} from 'lucide-react';
import { motion } from 'framer-motion';
import {
    MemberBalanceTransferHookReturn,
    MemberBalance,
    BalanceDetails
} from '../interface/MemberBalanceTransferInterfaces';

const { Option } = Select;

const MemberBalanceTransferForm: React.FC<MemberBalanceTransferHookReturn> = ({
    state,
    wings,
    setSelectedWing,
    navigateMember,
    updateBalance,
    resetForm,
    handleExit,
    handleSave,
    isLoading
}) => {
    const containerRef = useRef<HTMLDivElement>(null);

    // Animation variants
    const fadeIn = {
        initial: { opacity: 0, y: 10 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -10 }
    };

    const handleBalanceChange = (category: keyof MemberBalance, field: keyof BalanceDetails) => (e: React.ChangeEvent<HTMLInputElement>) => {
        updateBalance(category, field, e.target.value);
    };

    return (
        <ConfigProvider
            theme={{
                token: {
                    colorPrimary: '#0ea5e9', // Sky/Cyan primary for Transfer
                    borderRadius: 8,
                },
            }}
        >
            <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-sky-100 overflow-hidden text-slate-900" ref={containerRef}>

                {/* Compact Admin Header */}
                <div className="bg-slate-900 px-4 py-2 flex items-center justify-between z-10 shrink-0 shadow-lg border-b border-white/5">
                    <div className="flex items-center gap-2.5">
                        <div className="bg-sky-600 p-1.5 rounded-lg text-white shadow-lg shadow-sky-600/20">
                            <ArrowRightLeft size={16} />
                        </div>
                        <div>
                            <h1 className="text-[11px] font-black text-white tracking-tight leading-none uppercase">Balance Transfer Console</h1>
                            <div className="flex items-center gap-1.5 mt-0.5 text-[7px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                <ShieldCheck size={8} className="text-sky-400" /> Member Data Migration
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <div className="px-3 py-1 bg-white/5 rounded-lg text-[9px] font-bold text-slate-400 border border-white/5 hidden md:block">
                            OPERATION: UPDATE
                        </div>
                        <div className="h-4 w-px bg-slate-700 mx-1" />
                        <button onClick={resetForm} className="h-7 px-3 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
                            <RotateCcw size={12} /> Reset
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={isLoading}
                            className={`h-7 px-4 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest shadow-lg shadow-sky-600/20 ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                            {isLoading ? <RotateCcw size={12} className="animate-spin" /> : <Save size={12} />}
                            {isLoading ? 'Updating...' : 'Update Balance'}
                        </button>
                        <button onClick={handleExit} className="h-7 px-3 bg-rose-600/10 hover:bg-rose-600 text-rose-500 hover:text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
                            <X size={12} /> Exit
                        </button>
                    </div>
                </div>

                {/* Workspace */}
                <div className="flex-1 overflow-auto p-3 bg-slate-50/50">
                    <div className="max-w-6xl mx-auto space-y-3 pb-4">

                        {/* Top Control Bar: Wing & Navigation */}
                        <motion.div
                            variants={fadeIn}
                            initial="initial"
                            animate="animate"
                            className="grid grid-cols-1 lg:grid-cols-12 gap-3"
                        >
                            {/* Wing Selector */}
                            <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl shadow-sm p-3 flex flex-col justify-center">
                                <div className="flex items-center gap-3">
                                    <div className="bg-slate-100 p-2 rounded-lg text-slate-500">
                                        <Building2 size={16} />
                                    </div>
                                    <div className="flex-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Administrative Wing</label>
                                        <Select
                                            value={state.selectedWing?.id}
                                            onChange={(val) => {
                                                const wing = wings.find(w => w.id === val);
                                                if (wing) setSelectedWing(wing);
                                            }}
                                            className="w-full h-9 custom-select-premium"
                                            placeholder="Select Wing..."
                                            optionFilterProp="children"
                                        >
                                            {wings.map(wing => (
                                                <Option key={wing.id} value={wing.id}>{wing.name}</Option>
                                            ))}
                                        </Select>
                                    </div>
                                </div>
                            </div>

                            {/* Member Navigator */}
                            <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl shadow-sm p-3 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="bg-indigo-50 p-2 rounded-lg text-indigo-600">
                                        <Users size={16} />
                                    </div>
                                    <div>
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-0.5">Member Identity</label>
                                        <div className="text-sm font-black text-slate-800">{state.currentMember}</div>
                                    </div>
                                </div>

                                <div className="flex items-center bg-slate-50 rounded-lg p-1 border border-slate-200">
                                    <button onClick={() => navigateMember('first')} className="hover:bg-white hover:text-sky-600 hover:shadow-sm text-slate-400 p-1.5 rounded-md transition-all" title="First"><ChevronsLeft size={16} /></button>
                                    <button onClick={() => navigateMember('prev')} className="hover:bg-white hover:text-sky-600 hover:shadow-sm text-slate-400 p-1.5 rounded-md transition-all" title="Previous"><ChevronLeft size={16} /></button>
                                    <div className="w-px h-4 bg-slate-200 mx-1"></div>
                                    <button onClick={() => navigateMember('next')} className="hover:bg-white hover:text-sky-600 hover:shadow-sm text-slate-400 p-1.5 rounded-md transition-all" title="Next"><ChevronRight size={16} /></button>
                                    <button onClick={() => navigateMember('last')} className="hover:bg-white hover:text-sky-600 hover:shadow-sm text-slate-400 p-1.5 rounded-md transition-all" title="Last"><ChevronsRight size={16} /></button>
                                    <div className="w-px h-4 bg-slate-200 mx-1"></div>
                                    <button className="hover:bg-white hover:text-sky-600 hover:shadow-sm text-slate-400 p-1.5 rounded-md transition-all"><MoreHorizontal size={16} /></button>
                                </div>
                            </div>
                        </motion.div>

                        {/* Main Balance Matrix */}
                        <motion.div
                            variants={fadeIn}
                            initial="initial"
                            animate="animate"
                            transition={{ delay: 0.1 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                        >
                            <div className="bg-slate-50 px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Wallet size={14} className="text-sky-600" />
                                    <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Financial Ledger</span>
                                </div>
                                <div className="flex items-center gap-2 text-[10px] text-slate-400">
                                    <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-emerald-400"></div> Opening</span>
                                    <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-blue-400"></div> Installment</span>
                                    <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-amber-400"></div> Suspense</span>
                                </div>
                            </div>

                            <div className="p-4 grid grid-cols-12 gap-6">

                                {/* Row 1: SHARES */}
                                <div className="col-span-12 md:col-span-4 lg:col-span-3 flex items-center md:items-start pt-2">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-purple-50 rounded-lg text-purple-600 border border-purple-100">
                                            <PiggyBank size={18} />
                                        </div>
                                        <div>
                                            <div className="text-[11px] font-black text-slate-700">SHARE CAPITAL</div>
                                            <div className="text-[9px] font-medium text-slate-400">Member Ownership</div>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-span-12 md:col-span-8 lg:col-span-9 grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="relative group">
                                        <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest absolute -top-2 left-2 bg-white px-1">Opening Bal</label>
                                        <input
                                            type="text"
                                            value={state.memberBalance.shares.openingBalance}
                                            onChange={handleBalanceChange('shares', 'openingBalance')}
                                            className="w-full h-10 border border-slate-200 rounded-lg pl-3 pr-3 text-sm font-bold text-slate-700 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none transition-all inset-shadow-input"
                                            placeholder="0.00"
                                        />
                                    </div>
                                    <div className="relative group">
                                        <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest absolute -top-2 left-2 bg-white px-1">Installment</label>
                                        <input
                                            type="text"
                                            value={state.memberBalance.shares.installAmount}
                                            onChange={handleBalanceChange('shares', 'installAmount')}
                                            className="w-full h-10 border border-slate-200 rounded-lg pl-3 pr-3 text-sm font-bold text-slate-700 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none transition-all inset-shadow-input"
                                            placeholder="0.00"
                                        />
                                    </div>
                                    {/* Placeholder for alignment */}
                                    <div className="hidden md:block"></div>
                                </div>

                                <div className="col-span-12 h-px bg-slate-100 my-1"></div>

                                {/* Row 2: Monthly Contribution */}
                                <div className="col-span-12 md:col-span-4 lg:col-span-3 flex items-center md:items-start pt-2">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-blue-50 rounded-lg text-blue-600 border border-blue-100">
                                            <Coins size={18} />
                                        </div>
                                        <div>
                                            <div className="text-[11px] font-black text-slate-700">MONTHLY CONTRI</div>
                                            <div className="text-[9px] font-medium text-slate-400">Recurring Deposit</div>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-span-12 md:col-span-8 lg:col-span-9 grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="relative group">
                                        <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest absolute -top-2 left-2 bg-white px-1">Opening Bal</label>
                                        <input
                                            type="text"
                                            value={state.memberBalance.monthlyContribution.openingBalance}
                                            onChange={handleBalanceChange('monthlyContribution', 'openingBalance')}
                                            className="w-full h-10 border border-slate-200 rounded-lg pl-3 pr-3 text-sm font-bold text-slate-700 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all inset-shadow-input"
                                            placeholder="0.00"
                                        />
                                    </div>
                                    <div className="relative group">
                                        <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest absolute -top-2 left-2 bg-white px-1">Installment</label>
                                        <input
                                            type="text"
                                            value={state.memberBalance.monthlyContribution.installAmount}
                                            onChange={handleBalanceChange('monthlyContribution', 'installAmount')}
                                            className="w-full h-10 border border-slate-200 rounded-lg pl-3 pr-3 text-sm font-bold text-slate-700 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all inset-shadow-input"
                                            placeholder="0.00"
                                        />
                                    </div>
                                    {/* Placeholder for alignment */}
                                    <div className="hidden md:block"></div>
                                </div>

                                <div className="col-span-12 h-px bg-slate-100 my-1"></div>

                                {/* Row 3: Compulsory Deposit */}
                                <div className="col-span-12 md:col-span-4 lg:col-span-3 flex items-center md:items-start pt-2">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600 border border-emerald-100">
                                            <ShieldCheck size={18} />
                                        </div>
                                        <div>
                                            <div className="text-[11px] font-black text-slate-700">COMPULSORY DEPOSIT</div>
                                            <div className="text-[9px] font-medium text-slate-400">Mandatory Savings</div>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-span-12 md:col-span-8 lg:col-span-9 grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="relative group">
                                        <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest absolute -top-2 left-2 bg-white px-1">Opening Bal</label>
                                        <input
                                            type="text"
                                            value={state.memberBalance.compulsoryDeposit.openingBalance}
                                            onChange={handleBalanceChange('compulsoryDeposit', 'openingBalance')}
                                            className="w-full h-10 border border-slate-200 rounded-lg pl-3 pr-3 text-sm font-bold text-slate-700 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all inset-shadow-input"
                                            placeholder="0.00"
                                        />
                                    </div>
                                    <div className="relative group">
                                        <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest absolute -top-2 left-2 bg-white px-1">Installment</label>
                                        <input
                                            type="text"
                                            value={state.memberBalance.compulsoryDeposit.installAmount}
                                            onChange={handleBalanceChange('compulsoryDeposit', 'installAmount')}
                                            className="w-full h-10 border border-slate-200 rounded-lg pl-3 pr-3 text-sm font-bold text-slate-700 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all inset-shadow-input"
                                            placeholder="0.00"
                                        />
                                    </div>
                                    <div className="relative group">
                                        <label className="text-[8px] font-black text-amber-500 uppercase tracking-widest absolute -top-2 left-2 bg-white px-1 flex items-center gap-1"><AlertCircle size={8} /> Suspense Bal</label>
                                        <input
                                            type="text"
                                            value={state.memberBalance.compulsoryDeposit.suspenseBalance}
                                            onChange={handleBalanceChange('compulsoryDeposit', 'suspenseBalance')}
                                            className="w-full h-10 border border-amber-200 bg-amber-50/20 rounded-lg pl-3 pr-3 text-sm font-bold text-amber-700 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none transition-all inset-shadow-input"
                                            placeholder="0.00"
                                        />
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                    </div>
                </div>

                {/* Global Footer Metadata */}
                <div className="px-5 py-2 bg-white border-t border-slate-100 flex items-center justify-between opacity-60 shrink-0">
                    <div className="flex items-center gap-3">
                        <Building2 size={11} className="text-slate-400" />
                        <div className="flex items-center gap-3">
                            <span className="text-[10px] font-black text-slate-800 uppercase tracking-tight leading-none">Data Migration Unit</span>
                            <div className="w-px h-3 bg-slate-200" />
                            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                Mode: ADMINISTRATIVE
                            </span>
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-sky-500 text-[8px] font-black uppercase tracking-widest">
                        <ShieldCheck size={12} /> Sync Active
                    </div>
                </div>

            </div>

            <style>{`
        .inset-shadow-input {
          box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.04) !important;
        }
        
        .custom-select-premium .ant-select-selector {
           background-color: #f8fafc !important;
           border: 1px solid #e2e8f0 !important;
           height: 36px !important;
           padding: 0 12px !important;
           display: flex !important;
           align-items: center !important;
           border-radius: 8px !important;
           font-weight: 700 !important;
           font-size: 11px !important;
           color: #334155 !important;
           box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.04) !important;
        }
        
        .ant-select-focused .ant-select-selector {
           border-color: #0ea5e9 !important;
           box-shadow: none !important;
        }
      `}</style>
        </ConfigProvider>
    );
};

export default MemberBalanceTransferForm;
