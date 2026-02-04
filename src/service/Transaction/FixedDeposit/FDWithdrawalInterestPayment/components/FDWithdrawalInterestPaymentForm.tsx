// components/FDWithdrawalForm.tsx

import {
    ConfigProvider,
    Input,
    Select,
    Table,
    Radio,
    DatePicker,
    Button,
    Modal
} from 'antd';
import {
    Landmark,
    RotateCcw,
    Save,
    X,
    ShieldCheck,
    Building2,
    User,
    Wallet,
    Briefcase,
    TrendingUp,
    FileText,
    ArrowRightLeft,
    Banknote,
    AlertCircle,
    Search
} from 'lucide-react';
import { motion } from 'framer-motion';
import { FDWithdrawalHookReturn, FDEntry } from '../interface/FDWithdrawalInterestPaymentInterfaces';
import dayjs from 'dayjs';
import MemberLookup from '../../../../../components/shared/MemberLookup/MemberLookup';

const { Option } = Select;
const { TextArea } = Input;

const FDWithdrawalForm: React.FC<FDWithdrawalHookReturn> = ({
    formData,
    actualAmount,
    bankBalance,
    data,
    updateField,
    handleSave,
    handleReset,
    handleExit,
    showLookupModal,
    setShowLookupModal,
    fetchMemberFDs,
    loading
}) => {

    const columns = [
        {
            title: 'Account No',
            dataIndex: 'acNo',
            key: 'acNo',
            width: '15%',
            render: (text: string) => <span className="text-[10px] font-mono font-bold text-slate-700">{text}</span>
        },
        // ... (rest of columns same as before)
        {
            title: 'Cert ID',
            dataIndex: 'certNo',
            key: 'certNo',
            width: '15%',
            render: (text: string) => <span className="text-[10px] font-mono font-medium text-slate-600">{text}</span>
        },
        {
            title: 'Principal',
            dataIndex: 'amount',
            key: 'amount',
            width: '15%',
            align: 'right' as const,
            render: (amount: number) => <span className="text-[10px] font-bold text-slate-700">₹{amount.toFixed(2)}</span>
        },
        {
            title: 'ROI %',
            dataIndex: 'rate',
            key: 'rate',
            width: '15%',
            align: 'right' as const,
            render: (rate: number) => <span className="text-[10px] font-medium text-indigo-600">{rate}%</span>
        },
        {
            title: 'Last Paid',
            dataIndex: 'lastPayDate',
            key: 'lastPayDate',
            width: '20%',
            render: (text: string) => <span className="text-[10px] font-medium text-slate-500">{text}</span>
        },
        {
            title: 'Interest',
            dataIndex: 'interest',
            key: 'interest',
            width: '20%',
            align: 'right' as const,
            render: (interest: number) => <span className="text-[10px] font-black text-emerald-600">₹{interest.toFixed(2)}</span>
        },
    ];

    const handleMemberSelect = (member: any) => {
        updateField('memberNo', member.memberNo.toString());
        if (fetchMemberFDs) fetchMemberFDs(member.memberNo.toString());
        if (setShowLookupModal) setShowLookupModal(false);
    };

    return (
        <ConfigProvider
            theme={{
                token: {
                    colorPrimary: '#e11d48', // Rose primary for withdrawal/outflow context
                    borderRadius: 8,
                },
            }}
        >
            <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-rose-100 overflow-hidden text-slate-900">

                {/* Compact Admin Header */}
                <div className="bg-slate-900 px-4 py-2 flex items-center justify-between z-10 shrink-0 shadow-lg border-b border-white/5">
                    <div className="flex items-center gap-2.5">
                        <div className="bg-rose-600 p-1.5 rounded-lg text-white shadow-lg shadow-rose-600/20">
                            <ArrowRightLeft size={16} />
                        </div>
                        <div>
                            <h1 className="text-[11px] font-black text-white tracking-tight leading-none uppercase">Term Deposit Settlement</h1>
                            <div className="flex items-center gap-1.5 mt-0.5 text-[7px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                <ShieldCheck size={8} className="text-rose-400" /> Capital & Interest Outflow
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button onClick={handleReset} className="h-7 px-3 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
                            <RotateCcw size={12} /> Reset
                        </button>
                        <Button
                            loading={loading}
                            onClick={handleSave}
                            className="h-7 px-4 bg-rose-600 hover:bg-rose-500 text-white border-none rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest shadow-lg shadow-rose-600/20"
                        >
                            <Save size={12} /> Commit Transaction
                        </Button>
                        <div className="h-4 w-px bg-slate-700 mx-1" />
                        <button onClick={handleExit} className="h-7 px-3 bg-indigo-600/10 hover:bg-indigo-600 text-indigo-500 hover:text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
                            <X size={12} /> Exit
                        </button>
                    </div>
                </div>

                {/* Workspace */}
                <div className="flex-1 overflow-auto p-3 bg-slate-50/50">
                    <div className="max-w-7xl mx-auto space-y-3 pb-4">

                        {/* Control & Identity Matrix */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">

                            {/* Left Panel: Transaction Control */}
                            <motion.div
                                initial={{ opacity: 0, x: -5 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="lg:col-span-4 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col"
                            >
                                <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2 shrink-0">
                                    <Briefcase size={12} className="text-rose-600" />
                                    <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Transaction Scope</span>
                                </div>
                                <div className="p-4 space-y-4">
                                    {/* Operation Mode */}
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Settlement Type</label>
                                        <div className="h-8 bg-slate-50 border border-slate-200 rounded-lg p-1 flex items-center">
                                            <Radio.Group
                                                value={formData.fdOption}
                                                onChange={(e) => updateField('fdOption', e.target.value)}
                                                className="flex w-full"
                                            >
                                                <Radio value="interest" className="flex-1 text-[10px] font-bold text-slate-600 hover:text-rose-600 transition-colors justify-center">Interest Payout</Radio>
                                                <Radio value="payment" className="flex-1 text-[10px] font-bold text-slate-600 hover:text-rose-600 transition-colors justify-center">Maturity/Closure</Radio>
                                            </Radio.Group>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-1">
                                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Voucher Ref</label>
                                            <Select
                                                value={formData.voucherNo}
                                                onChange={(val) => updateField('voucherNo', val)}
                                                className="w-full h-8 custom-select-premium"
                                                placeholder="V-XXXX"
                                            >
                                                <Option value="V001">V001</Option>
                                                <Option value="V002">V002</Option>
                                            </Select>
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Branch / Office</label>
                                            <Input
                                                value={formData.officeNo}
                                                onChange={(e) => updateField('officeNo', e.target.value)}
                                                placeholder="Office ID..."
                                                className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold text-slate-700 focus:bg-white inset-shadow-input"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-1">
                                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Member ID</label>
                                            <div className="relative group flex gap-1">
                                                <div className="relative flex-1">
                                                    <User size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-rose-500 transition-colors" />
                                                    <Input
                                                        value={formData.memberNo}
                                                        onChange={(e) => updateField('memberNo', e.target.value)}
                                                        onKeyDown={(e) => {
                                                            if (e.key === 'F2' && setShowLookupModal) setShowLookupModal(true);
                                                            if (e.key === 'Enter' && fetchMemberFDs) fetchMemberFDs(formData.memberNo);
                                                        }}
                                                        onBlur={() => fetchMemberFDs && fetchMemberFDs(formData.memberNo)}
                                                        placeholder="Member No..."
                                                        className="h-8 pl-9 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold text-slate-700 focus:bg-white inset-shadow-input"
                                                    />
                                                </div>
                                                <button onClick={() => setShowLookupModal && setShowLookupModal(true)} className="px-2 bg-rose-50 hover:bg-rose-100 text-rose-500 rounded-lg border border-rose-100 transition-colors">
                                                    <Search size={14} />
                                                </button>
                                            </div>
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Cert No</label>
                                            <Input
                                                value={formData.certNo}
                                                onChange={(e) => updateField('certNo', e.target.value)}
                                                placeholder="Certificate No..."
                                                className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold text-slate-700 focus:bg-white inset-shadow-input"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Right Panel: FD Telemetry */}
                            <motion.div
                                initial={{ opacity: 0, x: 5 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.1 }}
                                className="lg:col-span-8 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                            >
                                <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                    <TrendingUp size={12} className="text-indigo-600" />
                                    <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Investment Telemetry</span>
                                </div>
                                <div className="p-4">
                                    {/* Row 1: Core Stats */}
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                                        <div className="space-y-1">
                                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Certificate ID</label>
                                            <Input
                                                value={formData.fdCertNo}
                                                onChange={(e) => updateField('fdCertNo', e.target.value)}
                                                className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-mono font-bold text-slate-700 inset-shadow-input"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Principal Amount</label>
                                            <Input
                                                value={formData.fdAmount}
                                                onChange={(e) => updateField('fdAmount', e.target.value)}
                                                className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold text-indigo-700 inset-shadow-input"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Interest Rate</label>
                                            <Input
                                                value={formData.rate}
                                                onChange={(e) => updateField('rate', e.target.value)}
                                                className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold text-emerald-600 inset-shadow-input"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Total Maturity</label>
                                            <Input
                                                value={formData.maturityAmount}
                                                onChange={(e) => updateField('maturityAmount', e.target.value)}
                                                className="h-8 bg-emerald-50/50 border-emerald-100/50 rounded-lg text-[11px] font-black text-emerald-700 inset-shadow-input"
                                            />
                                        </div>
                                    </div>

                                    {/* Row 2: Timeline */}
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                                        <div className="space-y-1">
                                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Start Date</label>
                                            <Input
                                                value={formData.depositDate}
                                                onChange={(e) => updateField('depositDate', e.target.value)}
                                                className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[10px] font-bold text-slate-600 inset-shadow-input"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Maturity Date</label>
                                            <Input
                                                value={formData.maturityDate}
                                                onChange={(e) => updateField('maturityDate', e.target.value)}
                                                className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[10px] font-bold text-slate-600 inset-shadow-input"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Tenure (Period)</label>
                                            <div className="flex gap-1">
                                                <Input
                                                    value={formData.depPer}
                                                    onChange={(e) => updateField('depPer', e.target.value)}
                                                    className="w-16 h-8 bg-slate-50 border-slate-100 rounded-lg text-[10px] font-bold inset-shadow-input"
                                                />
                                                <Input
                                                    value={formData.depositUnit}
                                                    onChange={(e) => updateField('depositUnit', e.target.value)}
                                                    className="flex-1 h-8 bg-slate-50 border-slate-100 rounded-lg text-[10px] font-bold inset-shadow-input"
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Last Payout</label>
                                            <Input
                                                value={formData.lastIntPaidDate}
                                                onChange={(e) => updateField('lastIntPaidDate', e.target.value)}
                                                className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[10px] font-bold text-slate-500 inset-shadow-input"
                                            />
                                        </div>
                                    </div>

                                    {/* Row 3: Accruals */}
                                    <div className="grid grid-cols-3 gap-4 p-2 bg-slate-50 rounded-lg border border-slate-100">
                                        <div className="space-y-1">
                                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Calculated Interest</label>
                                            <Input
                                                value={formData.fdInterest}
                                                onChange={(e) => updateField('fdInterest', e.target.value)}
                                                className="h-8 bg-white border-slate-200 rounded-lg text-[11px] font-bold text-slate-700 inset-shadow-input"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Interest Disbursed</label>
                                            <Input
                                                value={formData.interestPaid}
                                                onChange={(e) => updateField('interestPaid', e.target.value)}
                                                className="h-8 bg-white border-slate-200 rounded-lg text-[11px] font-bold text-slate-700 inset-shadow-input"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Payout Frequency</label>
                                            <Input
                                                value={formData.intPaymentMode}
                                                onChange={(e) => updateField('intPaymentMode', e.target.value)}
                                                className="h-8 bg-white border-slate-200 rounded-lg text-[11px] font-bold text-slate-700 inset-shadow-input"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        </div>

                        {/* Payment & Liquidity Section */}
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                        >
                            <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                <Wallet size={12} className="text-rose-600" />
                                <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Disbursement Channel</span>
                            </div>
                            <div className="p-4 grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">

                                {/* Payment Mode Selector */}
                                <div className="lg:col-span-1 space-y-1">
                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Settlement Instrument</label>
                                    <div className="h-8 bg-slate-50 border border-slate-200 rounded-lg p-1 flex items-center">
                                        <Radio.Group
                                            value={formData.paymentMode}
                                            onChange={(e) => updateField('paymentMode', e.target.value)}
                                            className="flex w-full"
                                        >
                                            <Radio value="cash" className="flex-1 text-[10px] font-bold text-slate-600 hover:text-rose-600 transition-colors justify-center">CASH</Radio>
                                            <Radio value="bank" className="flex-1 text-[10px] font-bold text-slate-600 hover:text-rose-600 transition-colors justify-center">BANK</Radio>
                                        </Radio.Group>
                                    </div>
                                </div>

                                {/* Live Financials */}
                                <div className="lg:col-span-3 grid grid-cols-2 gap-4">
                                    <div className="px-4 py-2 bg-indigo-50 rounded-lg border border-indigo-100 flex items-center justify-between">
                                        <div>
                                            <div className="text-[8px] font-black text-indigo-400 uppercase tracking-widest mb-0.5">Calculated Payout</div>
                                            <div className="text-xl font-black text-indigo-700 tracking-tight leading-none">₹{actualAmount.toFixed(2)}</div>
                                        </div>
                                        <Banknote size={20} className="text-indigo-200" />
                                    </div>
                                    <div className="px-4 py-2 bg-emerald-50 rounded-lg border border-emerald-100 flex items-center justify-between">
                                        <div>
                                            <div className="text-[8px] font-black text-emerald-400 uppercase tracking-widest mb-0.5">Bank Liquidity</div>
                                            <div className="text-xl font-black text-emerald-700 tracking-tight leading-none">₹{bankBalance.toFixed(2)}</div>
                                        </div>
                                        <Landmark size={20} className="text-emerald-200" />
                                    </div>
                                </div>

                                {/* Bank Details (Conditional) */}
                                {formData.paymentMode === 'bank' && (
                                    <div className="lg:col-span-4 grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-100 animate-in fade-in slide-in-from-top-2 duration-300">
                                        <div className="space-y-1">
                                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Instrument Date</label>
                                            <DatePicker
                                                value={formData.chequeDate ? dayjs(formData.chequeDate) : null}
                                                onChange={(date) => updateField('chequeDate', date)}
                                                className="w-full h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold"
                                                format="DD-MMM-YYYY"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Cheque / Ref No.</label>
                                            <Input
                                                value={formData.chequeNo}
                                                onChange={(e) => updateField('chequeNo', e.target.value)}
                                                placeholder="CHQ-000000"
                                                className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-mono font-bold text-slate-700 inset-shadow-input"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Designated Bank</label>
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

                        {/* Ledger Table */}
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                        >
                            <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                <FileText size={12} className="text-indigo-600" />
                                <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Deposit Control Ledger</span>
                            </div>
                            <div className="p-0">
                                <Table
                                    columns={columns}
                                    dataSource={data}
                                    pagination={false}
                                    className="premium-monitor-table"
                                    size="small"
                                    locale={{
                                        emptyText: (
                                            <div className="py-6 flex flex-col items-center gap-2 opacity-50">
                                                <AlertCircle size={24} className="text-slate-300" />
                                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">No Deposit Records Found</span>
                                            </div>
                                        )
                                    }}
                                />
                            </div>
                        </motion.div>

                        {/* Administrative Annotation */}
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                        >
                            <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                <FileText size={12} className="text-indigo-600" />
                                <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Administrative Annotation</span>
                            </div>
                            <div className="p-1">
                                <TextArea
                                    value={formData.narration}
                                    onChange={(e) => updateField('narration', e.target.value)}
                                    placeholder="Enter narration details, authorization codes, or operational remarks..."
                                    rows={2}
                                    className="bg-white border-none text-[11px] font-bold p-3 resize-none focus:shadow-none inset-shadow-input rounded-lg"
                                />
                            </div>
                        </motion.div>

                    </div>
                </div>

                <div className="px-5 py-2 bg-white border-t border-slate-100 flex items-center justify-between opacity-60 shrink-0">
                    <div className="flex items-center gap-3">
                        <Building2 size={11} className="text-slate-400" />
                        <div className="flex items-center gap-3">
                            <span className="text-[10px] font-black text-slate-800 uppercase tracking-tight leading-none">Capital Operations Unit</span>
                            <div className="w-px h-3 bg-slate-200" />
                            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                Action: {formData.fdOption === 'interest' ? 'INTEREST_PAYOUT' : 'MATURITY_SETTLEMENT'}
                            </span>
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-rose-500 text-[8px] font-black uppercase tracking-widest">
                        <ShieldCheck size={12} /> Secure Settlement
                    </div>
                </div>

                <Modal
                    open={showLookupModal}
                    onCancel={() => setShowLookupModal && setShowLookupModal(false)}
                    footer={null}
                    width={900}
                    destroyOnClose
                >
                    <MemberLookup
                        isModal={true}
                        onClose={() => setShowLookupModal && setShowLookupModal(false)}
                        onSelect={handleMemberSelect}
                    />
                </Modal>
            </div>

            <style>{`
        .inset-shadow-input {
          box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.04) !important;
        }
        
        // ... (rest of styles)
        
        .ant-input:focus, .ant-picker-focused, .ant-select-focused .ant-select-selector {
          box-shadow: none !important;
          border-color: #e11d48 !important;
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

export default FDWithdrawalForm;
