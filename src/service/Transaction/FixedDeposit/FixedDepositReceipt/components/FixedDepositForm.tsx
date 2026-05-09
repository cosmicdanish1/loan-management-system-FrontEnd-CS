// components/FixedDepositForm.tsx

import React, { useEffect, useState } from 'react';
import { ConfigProvider, Input, Select, Table, Radio, DatePicker, Checkbox, Modal } from 'antd';
import {
    Landmark, RotateCcw, Save, X, ShieldCheck, Building2,
    Printer, Search, Users,
} from 'lucide-react';
import { motion } from 'framer-motion';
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
    handleSave,
    handlePrint,
    handleReset,
    handleExit,
}) => {
    const themeState = useSelector((state: RootState) => state.theme);
    const [bankHeads, setBankHeads] = useState<{ code: string; name: string }[]>([]);
    const [showRefLookup, setShowRefLookup] = useState(false);

    const labelCls = "text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1";
    const inputCls = "h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold focus:bg-white";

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
        { title: <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Name</span>, dataIndex: 'name', key: 'name', width: '30%', render: (t: string) => <span className="text-[10px] font-bold text-slate-700">{t}</span> },
        { title: <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Address</span>, dataIndex: 'address', key: 'address', width: '40%', render: (t: string) => <span className="text-[10px] text-slate-600">{t}</span> },
        { title: <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Age</span>, dataIndex: 'age', key: 'age', width: '10%', align: 'center' as const, render: (t: number) => <span className="text-[10px] font-mono text-slate-500">{t}</span> },
        { title: <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Relation</span>, dataIndex: 'relation', key: 'relation', width: '20%', render: (t: string) => <span className="text-[10px] text-indigo-600">{t}</span> },
    ];

    return (
        <ConfigProvider theme={{ token: { colorPrimary: themeState.accentColor, borderRadius: themeState.cornerRadius } }}>
            <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 overflow-hidden text-slate-900">

                {/* Header */}
                <div className="bg-slate-900 px-4 py-2 flex items-center justify-between z-10 shrink-0 shadow-lg">
                    <div className="flex items-center gap-2.5">
                        <div className="p-1.5 rounded-lg text-white shadow-lg" style={{ backgroundColor: themeState.accentColor }}>
                            <Landmark size={16} />
                        </div>
                        <div>
                            <h1 className="text-[11px] font-black text-white tracking-tight leading-none uppercase">Application For The Special Deposit with The Society</h1>
                            <div className="flex items-center gap-1.5 mt-0.5 text-[7px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                <ShieldCheck size={8} className="text-indigo-400" /> fdmaster + ledger (CR A003/FD)
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button onClick={handleReset} className="h-7 px-3 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 active:scale-95 uppercase tracking-widest">
                            <RotateCcw size={12} /> Reset
                        </button>
                        <button onClick={handlePrint} className="h-7 px-3 bg-indigo-600/10 hover:bg-indigo-600 text-indigo-400 hover:text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 active:scale-95 uppercase tracking-widest">
                            <Printer size={12} /> Print
                        </button>
                        <button onClick={handleSave} disabled={isLoading}
                            className={`h-7 px-4 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 active:scale-95 uppercase tracking-widest shadow-lg ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                            style={{ backgroundColor: themeState.accentColor }}>
                            {isLoading ? <RotateCcw size={12} className="animate-spin" /> : <Save size={12} />}
                            {isLoading ? 'Saving...' : 'Save'}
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

                        {/* Member + Reference + Name + FD Head */}
                        <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm p-4 space-y-3">
                            {/* Row 1: Member No + Reference Member No */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className={labelCls}>Member No</label>
                                    <div className="flex gap-1.5">
                                        <div className="relative flex-1 group">
                                            <Input value={formData.memberNo}
                                                onChange={e => updateField('memberNo', e.target.value)}
                                                placeholder="Member No..."
                                                className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-mono font-bold text-indigo-600 focus:bg-white" />
                                        </div>
                                        <button onClick={() => setShowLookupModal(true)}
                                            className="h-8 px-2 bg-slate-100 hover:bg-indigo-600 hover:text-white rounded-lg flex items-center gap-1 text-slate-400 transition-all active:scale-90 text-[9px] font-black">
                                            <Search size={12} /> ...
                                        </button>
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <label className={labelCls}>Reference Member No</label>
                                    <div className="flex gap-1.5">
                                        <Input value={formData.referenceMemberNo}
                                            onChange={e => updateField('referenceMemberNo', e.target.value)}
                                            placeholder="Reference Member No..."
                                            className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-mono font-bold text-slate-600 focus:bg-white flex-1" />
                                        <button onClick={() => setShowRefLookup(true)}
                                            className="h-8 px-2 bg-slate-100 hover:bg-indigo-600 hover:text-white rounded-lg flex items-center gap-1 text-slate-400 transition-all active:scale-90 text-[9px] font-black">
                                            <Search size={12} /> ...
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Row 2: Prefix + First + Middle + Last */}
                            <div className="space-y-1">
                                <label className={labelCls}>Name — Prefix / First / Middle / Last</label>
                                <div className="grid grid-cols-[80px_1fr_1fr_1fr] gap-2">
                                    <Select value={formData.prefix || undefined} onChange={v => updateField('prefix', v)}
                                        className="h-8 fd-select" placeholder="—">
                                        <Option value="Mr">Mr</Option>
                                        <Option value="Mrs">Mrs</Option>
                                        <Option value="Ms">Ms</Option>
                                        <Option value="Dr">Dr</Option>
                                    </Select>
                                    <Input value={formData.firstName} onChange={e => updateField('firstName', e.target.value)} placeholder="First" className={inputCls} />
                                    <Input value={formData.middleName} onChange={e => updateField('middleName', e.target.value)} placeholder="Middle" className={inputCls} />
                                    <Input value={formData.lastName} onChange={e => updateField('lastName', e.target.value)} placeholder="Last" className={inputCls} />
                                </div>
                            </div>

                            {/* Row 3: FD Head Name */}
                            <div className="space-y-1">
                                <label className={labelCls}>FD Head Name</label>
                                <Select value={formData.fdHeadName || undefined} onChange={v => updateField('fdHeadName', v)}
                                    className="w-full h-8 fd-select" placeholder="Select FD Head...">
                                    <Option value="A003">A003 — FIXED DEPOSIT</Option>
                                </Select>
                            </div>
                        </motion.div>

                        {/* Modify + Deposit Details */}
                        <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm p-4 space-y-3">
                            {/* Modify checkbox + Adjustment/Renewal */}
                            <div className="flex items-center gap-4">
                                <Checkbox checked={formData.isModify} onChange={e => updateField('isModify', e.target.checked)}
                                    className="text-[11px] font-bold text-slate-700">Modify</Checkbox>
                                {formData.isModify && (
                                    <Radio.Group value={formData.isAdjustment ? 'adjustment' : formData.isRenewal ? 'renewal' : ''}
                                        onChange={e => {
                                            updateField('isAdjustment', e.target.value === 'adjustment');
                                            updateField('isRenewal', e.target.value === 'renewal');
                                        }} className="flex gap-4">
                                        <Radio value="adjustment" className="text-[11px] font-bold text-slate-700">Adjustment</Radio>
                                        <Radio value="renewal" className="text-[11px] font-bold text-slate-700">Renewal</Radio>
                                    </Radio.Group>
                                )}
                                <div className="ml-auto flex items-center gap-4 text-[9px] font-black text-rose-500 uppercase tracking-widest">
                                    <span>Deposit Date *</span>
                                    <span>Maturity Date *</span>
                                </div>
                            </div>

                            {/* 2-column grid matching legacy */}
                            <div className="grid grid-cols-2 gap-x-8 gap-y-3">
                                {/* Left column */}
                                <div className="space-y-1">
                                    <label className={labelCls}>Certificate No.</label>
                                    <Input value={formData.certificateNo} onChange={e => updateField('certificateNo', e.target.value)} className={inputCls} />
                                </div>
                                {/* Right column */}
                                <div className="space-y-1">
                                    <label className={labelCls}>Deposit Date <span className="text-rose-500">*</span></label>
                                    <DatePicker value={formData.depositDate ? dayjs(formData.depositDate) : null}
                                        onChange={d => updateField('depositDate', d)}
                                        className="w-full h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold"
                                        format="DD-MMM-YYYY" />
                                </div>

                                <div className="space-y-1">
                                    <label className={labelCls}>Rate</label>
                                    <Input value={formData.rate} onChange={e => updateField('rate', e.target.value)} className={inputCls} />
                                </div>
                                <div className="space-y-1">
                                    <label className={labelCls}>Deposit Unit</label>
                                    <Select value={formData.depositUnit} onChange={v => updateField('depositUnit', v)} className="w-full h-8 fd-select">
                                        <Option value="Months">Months</Option>
                                        <Option value="Years">Years</Option>
                                        <Option value="Days">Days</Option>
                                    </Select>
                                </div>

                                <div className="space-y-1">
                                    <label className={labelCls}>Deposit Period</label>
                                    <Input value={formData.depositPeriod} onChange={e => updateField('depositPeriod', e.target.value)} className={inputCls} />
                                </div>
                                <div className="space-y-1">
                                    <label className={labelCls}>Maturity Date <span className="text-rose-500">*</span></label>
                                    <DatePicker value={formData.maturityDate ? dayjs(formData.maturityDate) : null}
                                        onChange={d => updateField('maturityDate', d)}
                                        className="w-full h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold"
                                        format="DD-MMM-YYYY" />
                                </div>

                                <div className="space-y-1">
                                    <label className={labelCls}>Int. Calculation Method</label>
                                    <Select value={formData.intCalculationMethod || undefined} onChange={v => updateField('intCalculationMethod', v)} className="w-full h-8 fd-select" placeholder="Select...">
                                        <Option value="1">Simple Interest</Option>
                                        <Option value="2">Compound Interest</Option>
                                    </Select>
                                </div>
                                <div className="space-y-1">
                                    <label className={labelCls}>Mode Of Payment (Interest)</label>
                                    <Select value={formData.modeOfPayment || undefined} onChange={v => updateField('modeOfPayment', v)} className="w-full h-8 fd-select" placeholder="Select...">
                                        <Option value="1">On Maturity</Option>
                                        <Option value="2">Monthly</Option>
                                        <Option value="3">Quarterly</Option>
                                        <Option value="4">Half Yearly</Option>
                                        <Option value="5">Yearly</Option>
                                    </Select>
                                </div>

                                <div className="space-y-1">
                                    <label className={labelCls}>Deposit Amount</label>
                                    <Input type="number" value={formData.depositAmount} onChange={e => updateField('depositAmount', e.target.value)}
                                        className="h-8 bg-indigo-50/20 border-indigo-100 rounded-lg text-[11px] font-black text-indigo-700 text-right pr-3 focus:bg-white" />
                                </div>
                                <div className="space-y-1">
                                    <label className={labelCls}>Int. Amount</label>
                                    <Input type="number" value={formData.intAmount} onChange={e => updateField('intAmount', e.target.value)} className={inputCls} />
                                </div>

                                <div className="space-y-1">
                                    <label className={labelCls}>Maturity Amount</label>
                                    <Input type="number" value={formData.maturityAmount} onChange={e => updateField('maturityAmount', e.target.value)}
                                        className="h-8 bg-emerald-50/20 border-emerald-100 rounded-lg text-[11px] font-black text-emerald-700 text-right pr-3 focus:bg-white" />
                                </div>
                                <div /> {/* spacer */}
                            </div>
                        </motion.div>

                        {/* Nominee Details */}
                        <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                            <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                <Users size={12} className="text-indigo-600" />
                                <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Nominee Details</span>
                            </div>
                            <div className="p-1">
                                <Table columns={nomineeColumns} dataSource={nomineeData} pagination={false}
                                    size="small" className="fd-table" rowKey="key" scroll={{ y: 120 }}
                                    locale={{ emptyText: <span className="text-[10px] text-slate-400 py-4 block text-center">No nominees added</span> }} />
                            </div>
                        </motion.div>

                        {/* Mode Of Receipt */}
                        <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm p-4 space-y-3">
                            <div className="flex items-center gap-6 flex-wrap">
                                <div className="space-y-1">
                                    <label className={labelCls}>Mode Of Receipt</label>
                                    <Radio.Group value={formData.paymentMode} onChange={e => updateField('paymentMode', e.target.value)} className="flex gap-4">
                                        <Radio value="cash" className="text-[11px] font-bold text-slate-700">CASH</Radio>
                                        <Radio value="bank" className="text-[11px] font-bold text-slate-700">BANK</Radio>
                                    </Radio.Group>
                                </div>
                            </div>

                            {/* Cheque Details — always visible */}
                            <div className="border border-slate-100 rounded-lg p-3 bg-slate-50/50">
                                <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Cheque Details</div>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                    <div className="space-y-1">
                                        <label className={labelCls}>Date</label>
                                        <Input value={dayjs().format('DD-MMM-YYYY')} readOnly className={`${inputCls} bg-slate-100`} />
                                    </div>
                                    <div className="space-y-1">
                                        <label className={labelCls}>Cheque No</label>
                                        <Input value={formData.chequeNo} onChange={e => updateField('chequeNo', e.target.value)}
                                            disabled={formData.paymentMode !== 'bank'} className={inputCls} />
                                    </div>
                                    <div className="space-y-1">
                                        <label className={labelCls}>Bank Bal</label>
                                        <div className="h-8 flex items-center px-3 bg-slate-50 border border-slate-100 rounded-lg text-[11px] font-black text-slate-500">0</div>
                                    </div>
                                    <div className="space-y-1">
                                        <label className={labelCls}>Bank</label>
                                        <Select value={formData.bankName || undefined} onChange={v => updateField('bankName', v)}
                                            className="w-full h-8 fd-select" placeholder="Select bank..."
                                            disabled={formData.paymentMode !== 'bank'} showSearch optionFilterProp="children">
                                            {bankHeads.map(b => <Option key={b.code} value={b.code}>{b.code} — {b.name}</Option>)}
                                        </Select>
                                    </div>
                                    <div className="md:col-span-4 space-y-1">
                                        <label className={labelCls}>Customer's Bank Name</label>
                                        <Input value={formData.customerBankName} onChange={e => updateField('customerBankName', e.target.value)}
                                            disabled={formData.paymentMode !== 'bank'} placeholder="Customer's bank name..." className={inputCls} />
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                    </div>
                </div>

                {/* Footer */}
                <div className="px-5 py-2 bg-white border-t border-slate-100 flex items-center justify-between opacity-60 shrink-0">
                    <div className="flex items-center gap-3">
                        <Building2 size={11} className="text-slate-400" />
                        <span className="text-[10px] font-black text-slate-800 uppercase tracking-tight">Fixed Deposit Receipt</span>
                        {formData.memberNo && (
                            <>
                                <div className="w-px h-3 bg-slate-200" />
                                <span className="text-[8px] font-bold text-slate-400">Member: {formData.memberNo}</span>
                            </>
                        )}
                    </div>
                    <div className="flex items-center gap-1.5 text-indigo-500">
                        <ShieldCheck size={12} />
                        <span className="text-[8px] font-black uppercase tracking-widest">fdmaster + ledger CR A003</span>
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
        .fd-select .ant-select-selector {
          background-color: #f8fafc !important; border: 1px solid #f1f5f9 !important;
          height: 32px !important; display: flex !important; align-items: center !important;
          border-radius: 8px !important; font-weight: 700 !important; font-size: 11px !important; color: #334155 !important;
        }
        .fd-select.ant-select-focused .ant-select-selector { background-color: white !important; border-color: #6366f1 !important; box-shadow: none !important; }
        .fd-table .ant-table-thead > tr > th { background: #f8fafc !important; padding: 8px 12px !important; border-bottom: 2px solid #f1f5f9 !important; }
        .fd-table .ant-table-tbody > tr > td { padding: 4px 12px !important; border-bottom: 1px solid #f1f5f9 !important; }
        .ant-input:focus, .ant-picker-focused { box-shadow: none !important; }
        .ant-picker { box-shadow: inset 0 2px 4px 0 rgba(0,0,0,0.05) !important; }
        input[type=number]::-webkit-inner-spin-button, input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; }
        input[type=number] { -moz-appearance: textfield; }
      `}</style>
        </ConfigProvider>
    );
};

export default FixedDepositForm;
