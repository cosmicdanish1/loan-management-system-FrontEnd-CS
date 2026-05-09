// components/FixedDepositForm.tsx

import React, { useEffect, useState } from 'react';
import { ConfigProvider, Input, Select, Table, Radio, DatePicker, Checkbox, Modal } from 'antd';
import {
    Landmark, RotateCcw, Save, X, ShieldCheck,
    Printer, Search, Users,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { FixedDepositHookReturn } from '../interface/FixedDepositReceiptInterfaces';
import dayjs from 'dayjs';
import { useSelector } from 'react-redux';
import { RootState } from '../../../../../store';
import { apiService } from '../../../../../services/api';
import MemberLookup from '../../../../../components/shared/MemberLookup/MemberLookup';

const { Option } = Select;

const FixedDepositForm: React.FC<FixedDepositHookReturn> = ({
    formData,
    nomineeData,
    isLoading,
    showLookupModal,
    setShowLookupModal,
    updateField,
    handleSave: originalHandleSave,
    handlePrint,
    handleReset: originalHandleReset,
    handleExit,
}) => {
    const themeState = useSelector((state: RootState) => state.theme);
    const [bankHeads, setBankHeads] = useState<{ code: string; name: string }[]>([]);
    const [showRefLookup, setShowRefLookup] = useState(false);
    const [lastSaved, setLastSaved] = useState<{ certificateNo: string; memberNo: string; amount: number } | null>(null);

    // Wrap handleSave to capture lastSaved data
    const handleSave = async () => {
        const result = await originalHandleSave();
        if (result) {
            setLastSaved(result);
        }
    };

    // Wrap handleReset to clear lastSaved
    const handleReset = () => {
        originalHandleReset();
        setLastSaved(null);
    };

    useEffect(() => {
        apiService.get('/utilities/head-master')
            .then(response => {
                const all = Array.isArray(response.data) ? response.data : [];
                const banks = all
                    .filter((h: any) => h.code && h.code.startsWith('A10'))
                    .map((h: any) => ({ code: h.code, name: h.headName || h.head_name || h.code }));
                setBankHeads(banks.length > 0 ? banks : [
                    { code: 'A1008', name: 'CURRENT ACCOUNT PRAGTI MAHILA SAH.BANK' },
                    { code: 'A1009', name: 'CURRENT ACCOUNT ANDHRA BANK' },
                    { code: 'A1010', name: 'CURRENT ACCOUNT APEX BANK' },
                    { code: 'A1011', name: 'CURRENT ACCOUNT SBI RAJHARA' },
                    { code: 'A1012', name: 'CURRENT ACCOUNT SBI NANDINI' },
                    { code: 'A1013', name: 'CURRENT ACCOUNT BANK OF BARODA' },
                ]);
            })
            .catch(() => setBankHeads([
                { code: 'A1008', name: 'CURRENT ACCOUNT PRAGTI MAHILA SAH.BANK' },
                { code: 'A1009', name: 'CURRENT ACCOUNT ANDHRA BANK' },
                { code: 'A1010', name: 'CURRENT ACCOUNT APEX BANK' },
            ]));
    }, []);

    const nomineeColumns = [
        { title: <span className="text-[8px] font-black text-slate-500 uppercase tracking-wider">Name</span>, dataIndex: 'name', key: 'name', width: '30%', render: (t: string) => <span className="text-[9px] font-bold text-slate-700">{t}</span> },
        { title: <span className="text-[8px] font-black text-slate-500 uppercase tracking-wider">Address</span>, dataIndex: 'address', key: 'address', width: '40%', render: (t: string) => <span className="text-[9px] text-slate-600">{t}</span> },
        { title: <span className="text-[8px] font-black text-slate-500 uppercase tracking-wider">Age</span>, dataIndex: 'age', key: 'age', width: '10%', align: 'center' as const, render: (t: number) => <span className="text-[9px] font-mono text-slate-500">{t}</span> },
        { title: <span className="text-[8px] font-black text-slate-500 uppercase tracking-wider">Relation</span>, dataIndex: 'relation', key: 'relation', width: '20%', render: (t: string) => <span className="text-[9px] text-amber-600">{t}</span> },
    ];

    return (
        <ConfigProvider theme={{ token: { colorPrimary: themeState.accentColor, borderRadius: 6, fontSize: 11 } }}>
            <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 via-amber-50/20 to-slate-50 font-sans selection:bg-amber-100 overflow-hidden">

                {/* Compact Header */}
                <div className="bg-white/90 backdrop-blur-sm border-b border-slate-200/60 px-3 py-2 flex items-center justify-between z-10 shrink-0 shadow-sm">
                    <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-lg text-white shadow-md" style={{ background: `linear-gradient(135deg, ${themeState.accentColor} 0%, ${themeState.accentColor}dd 100%)` }}>
                            <Landmark size={14} />
                        </div>
                        <div>
                            <h1 className="text-[10px] font-black text-slate-800 tracking-tight leading-none uppercase">Fixed Deposit Receipt</h1>
                            <div className="flex items-center gap-1 mt-0.5 text-[7px] font-bold text-slate-400 uppercase tracking-wide leading-none">
                                <ShieldCheck size={7} className="text-amber-500" /> fdmaster + ledger (CR A003/FD)
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <button onClick={handleReset} className="h-7 px-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-[8px] font-black transition-all flex items-center gap-1 active:scale-95 uppercase tracking-wide">
                            <RotateCcw size={10} /> Reset
                        </button>
                        <button onClick={handlePrint} className="h-7 px-2.5 bg-amber-50 hover:bg-amber-500 text-amber-600 hover:text-white rounded-lg text-[8px] font-black transition-all flex items-center gap-1 active:scale-95 uppercase tracking-wide">
                            <Printer size={10} /> Print
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={isLoading}
                            className={`h-7 px-3 text-white rounded-lg text-[8px] font-black transition-all flex items-center gap-1 active:scale-95 uppercase tracking-wide shadow-md ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                            style={{ background: `linear-gradient(135deg, ${themeState.accentColor} 0%, ${themeState.accentColor}dd 100%)` }}
                        >
                            {isLoading ? <RotateCcw size={10} className="animate-spin" /> : <Save size={10} />}
                            {isLoading ? 'Saving' : 'Save'}
                        </button>
                        <button onClick={handleExit} className="h-7 px-2.5 bg-rose-50 hover:bg-rose-500 text-rose-600 hover:text-white rounded-lg text-[8px] font-black transition-all flex items-center gap-1 active:scale-95 uppercase tracking-wide">
                            <X size={10} /> Exit
                        </button>
                    </div>
                </div>

                {/* Compact Workspace */}
                <div className="flex-1 overflow-auto p-1.5 custom-scrollbar-fd">
                    <div className="max-w-6xl mx-auto space-y-1.5">

                        {/* Success banner — compact */}
                        <AnimatePresence>
                            {lastSaved && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="bg-gradient-to-r from-amber-50 to-amber-100/50 border border-amber-300 rounded-lg p-2 flex items-center justify-between overflow-hidden"
                                >
                                    <div className="flex items-center gap-2">
                                        <div className="bg-amber-500 p-1 rounded-lg text-white shrink-0">
                                            <Save size={11} />
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div>
                                                <div className="text-[6px] font-bold text-amber-600 uppercase tracking-wide">Certificate No</div>
                                                <div className="text-[10px] font-black text-amber-800">{lastSaved.certificateNo}</div>
                                            </div>
                                            <div>
                                                <div className="text-[6px] font-bold text-amber-600 uppercase tracking-wide">Member No</div>
                                                <div className="text-[9px] font-bold text-amber-800">{lastSaved.memberNo}</div>
                                            </div>
                                            <div>
                                                <div className="text-[6px] font-bold text-amber-600 uppercase tracking-wide">Amount</div>
                                                <div className="text-[10px] font-black text-amber-800">
                                                    ₹{lastSaved.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => { handleReset(); setLastSaved(null); }}
                                        className="text-[7px] font-black text-amber-600 hover:text-amber-800 uppercase tracking-wide flex items-center gap-1 shrink-0 px-1.5 py-0.5 hover:bg-amber-200/50 rounded transition-all"
                                    >
                                        <RotateCcw size={8} /> New
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Member + Reference + Name + FD Head */}
                        <motion.div initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }}
                            className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg shadow-sm p-2">
                            {/* Row 1: Member No + Reference Member No */}
                            <div className="grid grid-cols-12 gap-1.5">
                                <div className="col-span-6 space-y-0.5">
                                    <label className="text-[6px] font-black text-slate-700 uppercase tracking-wide ml-0.5">Member No <span className="text-rose-600">*</span></label>
                                    <div className="flex gap-1">
                                        <Input value={formData.memberNo}
                                            onChange={e => updateField('memberNo', e.target.value)}
                                            placeholder="Member No..."
                                            className="h-6 bg-slate-50 border-slate-300 rounded text-[9px] font-black text-slate-900 focus:bg-white focus:border-amber-400 flex-1" />
                                        <button onClick={() => setShowLookupModal(true)}
                                            className="h-6 px-1.5 bg-slate-100 hover:bg-amber-500 hover:text-white rounded flex items-center gap-0.5 text-slate-600 transition-all active:scale-90 text-[7px] font-black">
                                            <Search size={9} /> ...
                                        </button>
                                    </div>
                                </div>
                                <div className="col-span-6 space-y-0.5">
                                    <label className="text-[6px] font-black text-slate-700 uppercase tracking-wide ml-0.5">Reference Member No</label>
                                    <div className="flex gap-1">
                                        <Input value={formData.referenceMemberNo}
                                            onChange={e => updateField('referenceMemberNo', e.target.value)}
                                            placeholder="Reference Member No..."
                                            className="h-6 bg-slate-50 border-slate-300 rounded text-[9px] font-black text-slate-900 focus:bg-white focus:border-amber-400 flex-1" />
                                        <button onClick={() => setShowRefLookup(true)}
                                            className="h-6 px-1.5 bg-slate-100 hover:bg-amber-500 hover:text-white rounded flex items-center gap-0.5 text-slate-600 transition-all active:scale-90 text-[7px] font-black">
                                            <Search size={9} /> ...
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Row 2: Prefix + First + Middle + Last + FD Head (combined in one row) */}
                            <div className="grid grid-cols-12 gap-1.5 mt-1.5">
                                <div className="col-span-1">
                                    <label className="text-[6px] font-black text-slate-700 uppercase tracking-wide ml-0.5">Prefix</label>
                                    <Select value={formData.prefix || undefined} onChange={v => updateField('prefix', v)}
                                        className="w-full h-6 fd-select" placeholder="—">
                                        <Option value="Mr">Mr</Option>
                                        <Option value="Mrs">Mrs</Option>
                                        <Option value="Ms">Ms</Option>
                                        <Option value="Dr">Dr</Option>
                                    </Select>
                                </div>
                                <div className="col-span-3">
                                    <label className="text-[6px] font-black text-slate-700 uppercase tracking-wide ml-0.5">First Name</label>
                                    <Input value={formData.firstName} onChange={e => updateField('firstName', e.target.value)} placeholder="First" className="h-6 bg-slate-50 border-slate-300 rounded text-[9px] font-black text-slate-900 focus:bg-white focus:border-amber-400" />
                                </div>
                                <div className="col-span-2">
                                    <label className="text-[6px] font-black text-slate-700 uppercase tracking-wide ml-0.5">Middle</label>
                                    <Input value={formData.middleName} onChange={e => updateField('middleName', e.target.value)} placeholder="Middle" className="h-6 bg-slate-50 border-slate-300 rounded text-[9px] font-black text-slate-900 focus:bg-white focus:border-amber-400" />
                                </div>
                                <div className="col-span-2">
                                    <label className="text-[6px] font-black text-slate-700 uppercase tracking-wide ml-0.5">Last Name</label>
                                    <Input value={formData.lastName} onChange={e => updateField('lastName', e.target.value)} placeholder="Last" className="h-6 bg-slate-50 border-slate-300 rounded text-[9px] font-black text-slate-900 focus:bg-white focus:border-amber-400" />
                                </div>
                                <div className="col-span-4">
                                    <label className="text-[6px] font-black text-slate-700 uppercase tracking-wide ml-0.5">FD Head Name</label>
                                    <Select value={formData.fdHeadName || undefined} onChange={v => updateField('fdHeadName', v)}
                                        className="w-full h-6 fd-select" placeholder="Select FD Head...">
                                        <Option value="A003">A003 — FIXED DEPOSIT</Option>
                                    </Select>
                                </div>
                            </div>
                        </motion.div>

                        {/* Modify + Deposit Details */}
                        <motion.div initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.03 }}
                            className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg shadow-sm p-2">
                            {/* Modify checkbox + Adjustment/Renewal */}
                            <div className="flex items-center gap-2 mb-1.5">
                                <Checkbox checked={formData.isModify} onChange={e => updateField('isModify', e.target.checked)}
                                    className="text-[9px] font-black text-slate-800">Modify</Checkbox>
                                {formData.isModify && (
                                    <Radio.Group value={formData.isAdjustment ? 'adjustment' : formData.isRenewal ? 'renewal' : ''}
                                        onChange={e => {
                                            updateField('isAdjustment', e.target.value === 'adjustment');
                                            updateField('isRenewal', e.target.value === 'renewal');
                                        }} className="flex gap-2">
                                        <Radio value="adjustment" className="text-[9px] font-black text-slate-800">Adjustment</Radio>
                                        <Radio value="renewal" className="text-[9px] font-black text-slate-800">Renewal</Radio>
                                    </Radio.Group>
                                )}
                            </div>

                            {/* Ultra-compact 12-column grid */}
                            <div className="grid grid-cols-12 gap-1.5">
                                {/* Certificate No */}
                                <div className="col-span-3 space-y-0.5">
                                    <label className="text-[6px] font-black text-slate-700 uppercase tracking-wide ml-0.5">Certificate No.</label>
                                    <Input value={formData.certificateNo} onChange={e => updateField('certificateNo', e.target.value)} className="h-6 bg-slate-50 border-slate-300 rounded text-[9px] font-black text-slate-900 focus:bg-white focus:border-amber-400" />
                                </div>
                                {/* Deposit Date */}
                                <div className="col-span-3 space-y-0.5">
                                    <label className="text-[6px] font-black text-slate-700 uppercase tracking-wide ml-0.5">Deposit Date <span className="text-rose-600">*</span></label>
                                    <DatePicker value={formData.depositDate ? dayjs(formData.depositDate) : null}
                                        onChange={d => updateField('depositDate', d)}
                                        className="w-full h-6 fd-datepicker"
                                        format="DD-MMM-YY" />
                                </div>
                                {/* Rate */}
                                <div className="col-span-2 space-y-0.5">
                                    <label className="text-[6px] font-black text-slate-700 uppercase tracking-wide ml-0.5">Rate (%)</label>
                                    <Input value={formData.rate} onChange={e => updateField('rate', e.target.value)} className="h-6 bg-slate-50 border-slate-300 rounded text-[9px] font-black text-slate-900 focus:bg-white focus:border-amber-400" />
                                </div>
                                {/* Deposit Period */}
                                <div className="col-span-2 space-y-0.5">
                                    <label className="text-[6px] font-black text-slate-700 uppercase tracking-wide ml-0.5">Period</label>
                                    <Input value={formData.depositPeriod} onChange={e => updateField('depositPeriod', e.target.value)} className="h-6 bg-slate-50 border-slate-300 rounded text-[9px] font-black text-slate-900 focus:bg-white focus:border-amber-400" />
                                </div>
                                {/* Deposit Unit */}
                                <div className="col-span-2 space-y-0.5">
                                    <label className="text-[6px] font-black text-slate-700 uppercase tracking-wide ml-0.5">Unit</label>
                                    <Select value={formData.depositUnit} onChange={v => updateField('depositUnit', v)} className="w-full h-6 fd-select">
                                        <Option value="Months">Months</Option>
                                        <Option value="Years">Years</Option>
                                        <Option value="Days">Days</Option>
                                    </Select>
                                </div>

                                {/* Int. Calculation Method */}
                                <div className="col-span-4 space-y-0.5">
                                    <label className="text-[6px] font-black text-slate-700 uppercase tracking-wide ml-0.5">Int. Calculation</label>
                                    <Select value={formData.intCalculationMethod || undefined} onChange={v => updateField('intCalculationMethod', v)} className="w-full h-6 fd-select" placeholder="Select...">
                                        <Option value="1">Simple Interest</Option>
                                        <Option value="2">Compound Interest</Option>
                                    </Select>
                                </div>
                                {/* Maturity Date */}
                                <div className="col-span-3 space-y-0.5">
                                    <label className="text-[6px] font-black text-slate-700 uppercase tracking-wide ml-0.5">Maturity Date <span className="text-rose-600">*</span></label>
                                    <DatePicker value={formData.maturityDate ? dayjs(formData.maturityDate) : null}
                                        onChange={d => updateField('maturityDate', d)}
                                        className="w-full h-6 fd-datepicker"
                                        format="DD-MMM-YY" />
                                </div>
                                {/* Mode Of Payment (Interest) */}
                                <div className="col-span-5 space-y-0.5">
                                    <label className="text-[6px] font-black text-slate-700 uppercase tracking-wide ml-0.5">Mode Of Payment (Interest)</label>
                                    <Select value={formData.modeOfPayment || undefined} onChange={v => updateField('modeOfPayment', v)} className="w-full h-6 fd-select" placeholder="Select...">
                                        <Option value="1">On Maturity</Option>
                                        <Option value="2">Monthly</Option>
                                        <Option value="3">Quarterly</Option>
                                        <Option value="4">Half Yearly</Option>
                                        <Option value="5">Yearly</Option>
                                    </Select>
                                </div>

                                {/* Deposit Amount */}
                                <div className="col-span-4 space-y-0.5">
                                    <label className="text-[6px] font-black text-slate-700 uppercase tracking-wide ml-0.5">Deposit Amount <span className="text-rose-600">*</span></label>
                                    <Input type="number" value={formData.depositAmount} onChange={e => updateField('depositAmount', e.target.value)}
                                        className="h-6 bg-amber-50/40 border-amber-300 rounded text-[9px] font-black text-slate-900 text-right pr-2 focus:bg-white focus:border-amber-500" />
                                </div>
                                {/* Int. Amount */}
                                <div className="col-span-4 space-y-0.5">
                                    <label className="text-[6px] font-black text-slate-700 uppercase tracking-wide ml-0.5">Int. Amount</label>
                                    <Input type="number" value={formData.intAmount} onChange={e => updateField('intAmount', e.target.value)} className="h-6 bg-slate-50 border-slate-300 rounded text-[9px] font-black text-slate-900 text-right pr-2 focus:bg-white focus:border-amber-400" />
                                </div>
                                {/* Maturity Amount */}
                                <div className="col-span-4 space-y-0.5">
                                    <label className="text-[6px] font-black text-slate-700 uppercase tracking-wide ml-0.5">Maturity Amount</label>
                                    <Input type="number" value={formData.maturityAmount} onChange={e => updateField('maturityAmount', e.target.value)}
                                        className="h-6 bg-emerald-50/40 border-emerald-300 rounded text-[9px] font-black text-slate-900 text-right pr-2 focus:bg-white focus:border-emerald-500" />
                                </div>
                            </div>
                        </motion.div>

                        {/* Nominee Details + Mode Of Receipt - Side by Side */}
                        <div className="grid grid-cols-2 gap-1.5">
                            {/* Nominee Details */}
                            <motion.div initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 }}
                                className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg shadow-sm overflow-hidden">
                                <div className="bg-gradient-to-r from-slate-50 to-amber-50/30 px-2 py-0.5 border-b border-slate-200 flex items-center gap-1">
                                    <Users size={9} className="text-amber-600" />
                                    <span className="text-[7px] font-black text-slate-700 uppercase tracking-wide">Nominee Details</span>
                                </div>
                                <div className="p-0.5">
                                    <Table columns={nomineeColumns} dataSource={nomineeData} pagination={false}
                                        size="small" className="fd-compact-table" rowKey="key" scroll={{ y: 80 }}
                                        locale={{ emptyText: <span className="text-[8px] text-slate-400 py-2 block text-center">No nominees</span> }} />
                                </div>
                            </motion.div>

                            {/* Mode Of Receipt */}
                            <motion.div initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.09 }}
                                className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg shadow-sm p-2">
                                <div className="flex items-center gap-3 flex-wrap mb-1.5">
                                    <div className="space-y-0.5">
                                        <label className="text-[6px] font-black text-slate-500 uppercase tracking-wide ml-0.5">Mode Of Receipt</label>
                                        <Radio.Group value={formData.paymentMode} onChange={e => updateField('paymentMode', e.target.value)} className="flex gap-2">
                                            <Radio value="cash" className="text-[9px] font-bold text-slate-700">CASH</Radio>
                                            <Radio value="bank" className="text-[9px] font-bold text-slate-700">BANK</Radio>
                                        </Radio.Group>
                                    </div>
                                </div>

                                {/* Cheque Details — slide in/out with AnimatePresence */}
                                <AnimatePresence>
                                    {formData.paymentMode === 'bank' && (
                                        <motion.div
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: 'auto' }}
                                            exit={{ opacity: 0, height: 0 }}
                                            className="border-t border-slate-200 pt-1.5 space-y-1"
                                        >
                                            <div className="text-[6px] font-black text-slate-500 uppercase tracking-wide mb-1">Cheque Details</div>
                                            <div className="space-y-1">
                                                <div className="grid grid-cols-2 gap-1">
                                                    <div className="space-y-0.5">
                                                        <label className="text-[6px] font-black text-slate-400 uppercase tracking-wide ml-0.5">Date</label>
                                                        <Input value={dayjs().format('DD-MMM-YY')} readOnly className="h-6 bg-slate-100 border-slate-200 rounded text-[9px] font-bold" />
                                                    </div>
                                                    <div className="space-y-0.5">
                                                        <label className="text-[6px] font-black text-slate-400 uppercase tracking-wide ml-0.5">Cheque No</label>
                                                        <Input value={formData.chequeNo} onChange={e => updateField('chequeNo', e.target.value)}
                                                            placeholder="Cheque No..."
                                                            className="h-6 bg-slate-50 border-slate-200 rounded text-[9px] font-bold focus:bg-white focus:border-amber-300" />
                                                    </div>
                                                </div>
                                                <div className="space-y-0.5">
                                                    <label className="text-[6px] font-black text-slate-400 uppercase tracking-wide ml-0.5">Bank</label>
                                                    <Select value={formData.bankName || undefined} onChange={v => updateField('bankName', v)}
                                                        className="w-full h-6 fd-select" placeholder="Select bank..."
                                                        showSearch optionFilterProp="children">
                                                        {bankHeads.map(b => <Option key={b.code} value={b.code}>{b.code} — {b.name}</Option>)}
                                                    </Select>
                                                </div>
                                                <div className="space-y-0.5">
                                                    <label className="text-[6px] font-black text-slate-400 uppercase tracking-wide ml-0.5">Customer's Bank</label>
                                                    <Input value={formData.customerBankName} onChange={e => updateField('customerBankName', e.target.value)}
                                                        placeholder="Customer's bank..." className="h-6 bg-slate-50 border-slate-200 rounded text-[9px] font-bold focus:bg-white focus:border-amber-300" />
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </motion.div>
                        </div>

                    </div>
                </div>

                {/* Compact Footer */}
                <div className="px-3 py-1.5 bg-white/80 backdrop-blur-sm border-t border-slate-200/60 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1">
                            <div className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse" />
                            <span className="text-[8px] font-black text-slate-600 uppercase tracking-wide">Fixed Deposit Receipt</span>
                        </div>
                        {formData.memberNo && (
                            <>
                                <div className="w-px h-2.5 bg-slate-200" />
                                <span className="text-[8px] font-semibold text-slate-400">Member: {formData.memberNo}</span>
                            </>
                        )}
                    </div>
                    <div className="flex items-center gap-1.5">
                        <div className="bg-amber-50 px-2 py-0.5 rounded flex items-center gap-1">
                            <ShieldCheck size={9} className="text-amber-600" />
                            <span className="text-[7px] font-black text-amber-600 uppercase tracking-wide">fdmaster + ledger CR A003</span>
                        </div>
                    </div>
                </div>

            </div>

            {/* Member Lookup Modal */}
            <Modal open={showLookupModal} onCancel={() => setShowLookupModal(false)} footer={null}
                width={900} centered styles={{ body: { padding: 0 } }} destroyOnClose>
                <MemberLookup isModal={true} onClose={() => setShowLookupModal(false)}
                    onSelect={(member) => {
                        updateField('memberNo', member.memberNo.toString());
                        updateField('firstName', member.memberName?.split(' ')[0] || '');
                        setShowLookupModal(false);
                    }} />
            </Modal>

            {/* Reference Member Lookup Modal */}
            <Modal open={showRefLookup} onCancel={() => setShowRefLookup(false)} footer={null}
                width={900} centered styles={{ body: { padding: 0 } }} destroyOnClose>
                <MemberLookup isModal={true} onClose={() => setShowRefLookup(false)}
                    onSelect={(member) => {
                        updateField('referenceMemberNo', member.memberNo.toString());
                        setShowRefLookup(false);
                    }} />
            </Modal>

            <style>{`
        .custom-scrollbar-fd::-webkit-scrollbar { width: 6px; height: 6px; }
        .custom-scrollbar-fd::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar-fd::-webkit-scrollbar-thumb { background: linear-gradient(to bottom, #fef3c7, #fde68a); border-radius: 10px; }
        .custom-scrollbar-fd::-webkit-scrollbar-thumb:hover { background: linear-gradient(to bottom, #fde68a, #fcd34d); }
        
        /* Override all h-6 inputs to h-7 for larger text */
        .ant-input.h-6, .ant-btn.h-6 {
          height: 28px !important;
          min-height: 28px !important;
        }
        
        .fd-select .ant-select-selector {
          background: #f8fafc !important;
          border-color: #cbd5e1 !important;
          height: 28px !important;
          min-height: 28px !important;
          padding: 0 8px !important;
          border-radius: 6px !important;
          font-size: 11px !important;
          font-weight: 900 !important;
          color: #0f172a !important;
        }
        
        .fd-select .ant-select-selection-item {
          line-height: 26px !important;
          font-size: 11px !important;
          font-weight: 900 !important;
          color: #0f172a !important;
        }
        
        .fd-select:hover .ant-select-selector,
        .fd-select.ant-select-focused .ant-select-selector {
          background: white !important;
          border-color: #f59e0b !important;
          box-shadow: 0 0 0 2px rgba(245, 158, 11, 0.15) !important;
        }
        
        .fd-datepicker {
          background: #f8fafc !important;
          border-color: #cbd5e1 !important;
          border-radius: 6px !important;
          font-size: 11px !important;
          font-weight: 900 !important;
          height: 28px !important;
        }
        
        .fd-datepicker .ant-picker-input {
          height: 26px !important;
        }
        
        .fd-datepicker:hover,
        .fd-datepicker.ant-picker-focused {
          background: white !important;
          border-color: #f59e0b !important;
          box-shadow: 0 0 0 2px rgba(245, 158, 11, 0.15) !important;
        }
        
        .fd-datepicker .ant-picker-input > input {
          font-size: 11px !important;
          font-weight: 900 !important;
          color: #0f172a !important;
        }
        
        .fd-compact-table .ant-table-thead > tr > th { 
          background: #f8fafc !important; 
          padding: 5px 7px !important; 
          border-bottom: 2px solid #e2e8f0 !important;
          font-weight: 900 !important;
          font-size: 10px !important;
        }
        .fd-compact-table .ant-table-tbody > tr > td { 
          padding: 3px 5px !important; 
          border-bottom: 1px solid #f1f5f9 !important;
          font-weight: 800 !important;
          color: #1e293b !important;
          font-size: 11px !important;
        }
        .fd-compact-table .ant-table-tbody > tr:hover > td {
          background: #fffbeb !important;
        }
        
        .ant-input {
          font-weight: 900 !important;
          color: #0f172a !important;
          font-size: 11px !important;
        }
        
        .ant-input:focus, .ant-picker-focused, .ant-input-number-focused { 
          box-shadow: 0 0 0 2px rgba(245, 158, 11, 0.15) !important; 
        }
        
        input[type=number]::-webkit-inner-spin-button,
        input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
        input[type=number] { -moz-appearance: textfield; }
        
        .ant-radio-wrapper { font-size: 11px !important; font-weight: 900 !important; color: #1e293b !important; }
        .ant-radio-inner { width: 14px !important; height: 14px !important; }
        .ant-radio-inner::after { width: 14px !important; height: 14px !important; top: 2px !important; left: 2px !important; }
        
        .ant-checkbox-wrapper { font-size: 11px !important; font-weight: 900 !important; color: #1e293b !important; }
        .ant-checkbox-inner { width: 14px !important; height: 14px !important; }
        
        .ant-select-dropdown .ant-select-item {
          font-weight: 800 !important;
          color: #1e293b !important;
          font-size: 11px !important;
        }
        
        /* Override all small text sizes globally */
        [class*="text-[6px]"], [class*="text-[7px]"], [class*="text-[8px]"], [class*="text-[9px]"] {
          font-size: 11px !important;
        }
      `}</style>
        </ConfigProvider>
    );
};

export default FixedDepositForm;
