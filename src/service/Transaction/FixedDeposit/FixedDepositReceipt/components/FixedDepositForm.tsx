// components/FixedDepositForm.tsx

import React from 'react';
import {
    ConfigProvider,
    Input,
    Select,
    Table,
    Radio,
    DatePicker,
    Checkbox,
    Modal
} from 'antd';
import {
    Landmark,
    RotateCcw,
    Save,
    X,
    ShieldCheck,
    Building2,
    CreditCard,
    User,
    Wallet,
    Users,
    Printer,
    BadgePercent,
    TrendingUp,
    Clock,
    Briefcase,
    Search
} from 'lucide-react';
import { motion } from 'framer-motion';
import { FixedDepositHookReturn } from '../interface/FixedDepositReceiptInterfaces';
import dayjs from 'dayjs';

const { Option } = Select;
import MemberLookup from '../../../../../components/shared/MemberLookup/MemberLookup';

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

    const nomineeColumns = [
        {
            title: 'Nominee Name',
            dataIndex: 'name',
            key: 'name',
            width: '30%',
            render: (text: string) => <span className="text-[10px] font-bold text-slate-700">{text}</span>
        },
        {
            title: 'Address',
            dataIndex: 'address',
            key: 'address',
            width: '40%',
            render: (text: string) => <span className="text-[10px] font-medium text-slate-600 truncate block max-w-[200px]">{text}</span>
        },
        {
            title: 'Age',
            dataIndex: 'age',
            key: 'age',
            width: '15%',
            render: (text: number) => <span className="text-[10px] font-mono font-medium text-slate-500">{text}</span>
        },
        {
            title: 'Relation',
            dataIndex: 'relation',
            key: 'relation',
            width: '15%',
            render: (text: string) => <span className="text-[10px] font-medium text-indigo-600">{text}</span>
        },
    ];

    return (
        <ConfigProvider
            theme={{
                token: {
                    colorPrimary: '#8b5cf6', // Violet primary
                    borderRadius: 8,
                },
            }}
        >
            <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-violet-100 overflow-hidden text-slate-900">

                {/* Compact Admin Header */}
                <div className="bg-slate-900 px-4 py-2 flex items-center justify-between z-10 shrink-0 shadow-lg border-b border-white/5">
                    <div className="flex items-center gap-2.5">
                        <div className="bg-violet-600 p-1.5 rounded-lg text-white shadow-lg shadow-violet-600/20">
                            <Landmark size={16} />
                        </div>
                        <div>
                            <h1 className="text-[11px] font-black text-white tracking-tight leading-none uppercase">Fixed Deposit Registry</h1>
                            <div className="flex items-center gap-1.5 mt-0.5 text-[7px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                <ShieldCheck size={8} className="text-violet-400" /> Term Investment Core
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button onClick={handleReset} className="h-7 px-3 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
                            <RotateCcw size={12} /> Reset
                        </button>
                        <button onClick={handlePrint} className="h-7 px-3 bg-indigo-600/10 hover:bg-indigo-600 text-indigo-400 hover:text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
                            <Printer size={12} /> Print Cert
                        </button>
                        <button onClick={handleSave} className="h-7 px-4 bg-violet-600 hover:bg-violet-500 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest shadow-lg shadow-violet-600/20">
                            <Save size={12} /> Issue Deposit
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

                        {/* Investment Context & Identity */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">

                            {/* Identity Block */}
                            <motion.div
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="lg:col-span-8 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                            >
                                <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                    <User size={12} className="text-violet-600" />
                                    <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Investor Identity</span>
                                </div>
                                <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Member Identification</label>
                                        <div className="relative group flex gap-2">
                                            <div className="relative flex-1">
                                                <CreditCard size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-violet-500 transition-colors" />
                                                <Input
                                                    value={formData.memberNo}
                                                    onChange={(e) => updateField('memberNo', e.target.value)}
                                                    placeholder="Membership No..."
                                                    className="h-8 pl-9 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold text-slate-700 focus:bg-white inset-shadow-input"
                                                    disabled={isLoading}
                                                />
                                            </div>
                                            <button
                                                onClick={() => setShowLookupModal(true)}
                                                className="h-8 w-8 bg-violet-50 hover:bg-violet-100 text-violet-500 rounded-lg flex items-center justify-center transition-all active:scale-95 border border-violet-100"
                                            >
                                                <Search size={14} />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="col-span-1 grid grid-cols-4 gap-2">
                                        <div className="col-span-1 space-y-1">
                                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Prefix</label>
                                            <Select
                                                value={formData.prefix}
                                                onChange={(val) => updateField('prefix', val)}
                                                className="w-full h-8 custom-select-premium"
                                                placeholder="Title"
                                            >
                                                <Option value="Mr">Mr</Option>
                                                <Option value="Mrs">Mrs</Option>
                                                <Option value="Ms">Ms</Option>
                                            </Select>
                                        </div>
                                        <div className="col-span-3 space-y-1">
                                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Full Legal Name</label>
                                            <div className="flex gap-2">
                                                <Input
                                                    value={formData.firstName}
                                                    onChange={(e) => updateField('firstName', e.target.value)}
                                                    placeholder="First Name"
                                                    className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold text-slate-700 focus:bg-white inset-shadow-input"
                                                />
                                                <Input
                                                    value={formData.lastName}
                                                    onChange={(e) => updateField('lastName', e.target.value)}
                                                    placeholder="Last Name"
                                                    className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold text-slate-700 focus:bg-white inset-shadow-input"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Deposit Classification</label>
                                        <Select
                                            value={formData.fdHeadName}
                                            onChange={(val) => updateField('fdHeadName', val)}
                                            className="w-full h-8 custom-select-premium"
                                            placeholder="Select Scheme"
                                        >
                                            <Option value="fd1">Standard Term Deposit</Option>
                                            <Option value="fd2">Senior Citizen Scheme</Option>
                                            <Option value="fd3">Tax Saver FD</Option>
                                        </Select>
                                    </div>

                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Operational Flag</label>
                                        <div className="h-8 bg-slate-50 border border-slate-100 rounded-lg px-3 flex items-center gap-4">
                                            {['Modify', 'Adjustment', 'Renewal'].map((label, idx) => (
                                                <Checkbox
                                                    key={label}
                                                    checked={label === 'Modify' ? formData.isModify : label === 'Adjustment' ? formData.isAdjustment : formData.isRenewal}
                                                    onChange={(e) => updateField(label === 'Modify' ? 'isModify' : label === 'Adjustment' ? 'isAdjustment' : 'isRenewal', e.target.checked)}
                                                    className="text-[10px] font-bold text-slate-600"
                                                >
                                                    {label}
                                                </Checkbox>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Financial Projection */}
                            <motion.div
                                initial={{ opacity: 0, x: 5 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.1 }}
                                className="lg:col-span-4 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col"
                            >
                                <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2 shrink-0">
                                    <TrendingUp size={12} className="text-emerald-600" />
                                    <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Growth Projection</span>
                                </div>
                                <div className="p-3 flex-1 flex flex-col justify-center gap-3">
                                    <div className="bg-violet-50/50 p-3 rounded-lg border border-violet-100/50">
                                        <span className="text-[8px] font-black text-violet-400 uppercase tracking-widest block mb-0.5">Principal Amount</span>
                                        <Input
                                            value={formData.depositAmount}
                                            onChange={(e) => updateField('depositAmount', e.target.value)}
                                            className="h-9 bg-transparent border-none p-0 text-2xl font-black text-violet-700 placeholder:text-violet-200 focus:shadow-none"
                                            placeholder="0.00"
                                        />
                                    </div>
                                    <div className="bg-emerald-50/50 p-3 rounded-lg border border-emerald-100/50">
                                        <span className="text-[8px] font-black text-emerald-400 uppercase tracking-widest block mb-0.5">Maturity Projection</span>
                                        <div className="text-xl font-black text-emerald-700 tracking-tight leading-none min-h-[1.5rem]">
                                            {formData.maturityAmount || '₹0.00'}
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        </div>

                        {/* Terms & Conditions Matrix */}
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                        >
                            <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                <Clock size={12} className="text-indigo-600" />
                                <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Temporal & Fiscal Terms</span>
                            </div>
                            <div className="p-4 grid grid-cols-1 lg:grid-cols-4 gap-4">

                                <div className="space-y-1">
                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Certificate ID</label>
                                    <Input
                                        value={formData.certificateNo}
                                        onChange={(e) => updateField('certificateNo', e.target.value)}
                                        placeholder="CERT-0000"
                                        className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-mono font-bold text-slate-700 inset-shadow-input"
                                    />
                                </div>

                                <div className="space-y-1">
                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Interest Logic</label>
                                    <div className="grid grid-cols-2 gap-2">
                                        <div className="relative">
                                            <BadgePercent size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" />
                                            <Input
                                                value={formData.rate}
                                                onChange={(e) => updateField('rate', e.target.value)}
                                                placeholder="Rate %"
                                                className="h-8 pl-9 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold text-emerald-600 inset-shadow-input"
                                            />
                                        </div>
                                        <Select
                                            value={formData.intCalculationMethod}
                                            onChange={(val) => updateField('intCalculationMethod', val)}
                                            className="w-full h-8 custom-select-premium"
                                            placeholder="Method"
                                        >
                                            <Option value="simple">Simple</Option>
                                            <Option value="compound">Compound</Option>
                                        </Select>
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Investment Horizon</label>
                                    <div className="grid grid-cols-2 gap-2">
                                        <Input
                                            value={formData.depositPeriod}
                                            onChange={(e) => updateField('depositPeriod', e.target.value)}
                                            placeholder="Period"
                                            className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold text-slate-700 inset-shadow-input"
                                        />
                                        <Select
                                            value={formData.depositUnit}
                                            onChange={(val) => updateField('depositUnit', val)}
                                            className="w-full h-8 custom-select-premium"
                                        >
                                            <Option value="Months">Months</Option>
                                            <Option value="Years">Years</Option>
                                        </Select>
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Timeline</label>
                                    <div className="grid grid-cols-2 gap-2">
                                        <DatePicker
                                            value={formData.depositDate ? dayjs(formData.depositDate) : null}
                                            onChange={(date) => updateField('depositDate', date)}
                                            className="w-full h-8 bg-slate-50 border-slate-100 rounded-lg text-[10px] font-bold"
                                            format="DD/MM/YYYY"
                                            placeholder="Start"
                                        />
                                        <DatePicker
                                            value={formData.maturityDate ? dayjs(formData.maturityDate) : null}
                                            onChange={(date) => updateField('maturityDate', date)}
                                            className="w-full h-8 bg-slate-50 border-slate-100 rounded-lg text-[10px] font-bold"
                                            format="DD/MM/YYYY"
                                            placeholder="End"
                                        />
                                    </div>
                                </div>

                            </div>
                        </motion.div>

                        {/* Payment & Settlement Section */}
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                        >
                            <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                <Wallet size={12} className="text-violet-600" />
                                <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Inflow Mechanism</span>
                            </div>
                            <div className="p-4 grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">

                                {/* Payment Mode Selector */}
                                <div className="lg:col-span-1 space-y-1">
                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Settlement Instrument</label>
                                    <div className="h-8 bg-slate-50 border border-slate-200 rounded-lg p-1 flex items-center">
                                        <Radio.Group
                                            value={formData.paymentMode}
                                            onChange={(e) => updateField('paymentMode', e.target.value)}
                                            className="flex w-full"
                                        >
                                            <Radio value="cash" className="flex-1 text-[10px] font-bold text-slate-600 hover:text-violet-600 transition-colors justify-center">CASH</Radio>
                                            <Radio value="bank" className="flex-1 text-[10px] font-bold text-slate-600 hover:text-violet-600 transition-colors justify-center">BANK</Radio>
                                        </Radio.Group>
                                    </div>
                                </div>

                                {/* Bank Details (Conditional) */}
                                {formData.paymentMode === 'bank' && (
                                    <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-4 animate-in fade-in slide-in-from-top-2 duration-300">
                                        <div className="space-y-1">
                                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Instrument Date</label>
                                            <DatePicker
                                                value={formData.chequeDate ? dayjs(formData.chequeDate) : null}
                                                onChange={(date) => updateField('chequeDate', date)}
                                                className="w-full h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold"
                                                format="DD-MMM-YYYY"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Cheque / Ref No.</label>
                                            <Input
                                                value={formData.chequeNo}
                                                onChange={(e) => updateField('chequeNo', e.target.value)}
                                                placeholder="CHQ-000000"
                                                className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-mono font-bold text-slate-700 inset-shadow-input"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Originating Bank</label>
                                            <Select
                                                value={formData.bankName}
                                                onChange={(val) => updateField('bankName', val)}
                                                className="w-full h-8 custom-select-premium"
                                                placeholder="Select Bank"
                                            >
                                                <Option value="sbi">State Bank of India</Option>
                                                <Option value="hdfc">HDFC Bank</Option>
                                                <Option value="icici">ICICI Bank</Option>
                                            </Select>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </motion.div>

                        {/* Nominee Table */}
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                        >
                            <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                <Users size={12} className="text-indigo-600" />
                                <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Beneficiary Registry</span>
                            </div>
                            <div className="p-0">
                                <Table
                                    columns={nomineeColumns}
                                    dataSource={nomineeData}
                                    pagination={false}
                                    className="premium-monitor-table"
                                    size="small"
                                    locale={{
                                        emptyText: (
                                            <div className="py-6 flex flex-col items-center gap-2 opacity-50">
                                                <Briefcase size={24} className="text-slate-300" />
                                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">No Nominees Assigned</span>
                                            </div>
                                        )
                                    }}
                                />
                            </div>
                        </motion.div>

                    </div>
                </div>

                {/* Global Footer Metadata */}
                <div className="px-5 py-2 bg-white border-t border-slate-100 flex items-center justify-between opacity-60 shrink-0">
                    <div className="flex items-center gap-3">
                        <Building2 size={11} className="text-slate-400" />
                        <div className="flex items-center gap-3">
                            <span className="text-[10px] font-black text-slate-800 uppercase tracking-tight leading-none">Term Deposit Bureau</span>
                            <div className="w-px h-3 bg-slate-200" />
                            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                Mode: {formData.paymentMode.toUpperCase()}
                            </span>
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-violet-500 text-[8px] font-black uppercase tracking-widest">
                        <ShieldCheck size={12} /> Encrypted Record
                    </div>
                </div>
            </div>

            <Modal
                open={showLookupModal}
                onCancel={() => setShowLookupModal(false)}
                footer={null}
                width={900}
                centered
                destroyOnClose
                className="premium-lookup-modal"
                styles={{ content: { padding: 0, borderRadius: 16, overflow: 'hidden' } }}
            >
                <MemberLookup
                    isModal={true}
                    onClose={() => setShowLookupModal(false)}
                    onSelect={(member) => {
                        updateField('memberNo', member.memberNo.toString());
                        updateField('firstName', member.memberName.split(' ')[0] || ''); // Simple assumption
                        updateField('lastName', member.memberName.split(' ').slice(1).join(' ') || '');
                        updateField('prefix', 'Mr'); // Default
                        setShowLookupModal(false);
                    }}
                />
            </Modal>

            <style>{`
        .inset-shadow-input {
          box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.04) !important;
        }
        
        .ant-input:focus, .ant-picker-focused, .ant-select-focused .ant-select-selector {
          box-shadow: none !important;
          border-color: #8b5cf6 !important;
        }

        .custom-select-premium .ant-select-selector {
           background-color: #f8fafc !important;
           border: 1px solid #f1f5f9 !important;
           height: 32px !important;
           padding: 0 12px !important;
           display: flex !important;
           align-items: center !important;
           border-radius: 8px !important;
           font-weight: 700 !important;
           font-size: 11px !important;
           color: #334155 !important;
           box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.04) !important;
        }

        .premium-monitor-table .ant-table-thead > tr > th {
          background: #f8fafc !important;
          color: #64748b !important;
          font-size: 8px !important;
          font-weight: 900 !important;
          text-transform: uppercase !important;
          letter-spacing: 0.1em !important;
          border-bottom: 1px solid #f1f5f9 !important;
          padding: 8px 12px !important;
        }

        .premium-monitor-table .ant-table-tbody > tr > td {
          padding: 4px 12px !important;
          border-bottom: 1px solid #f8fafc !important;
        }

        .ant-radio-wrapper {
           margin-right: 0 !important;
           display: flex !important;
           align-items: center !important;
           justify-content: center !important;
        }
      `}</style>
        </ConfigProvider>
    );
};

export default FixedDepositForm;
