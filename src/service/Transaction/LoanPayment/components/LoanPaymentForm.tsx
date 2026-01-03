// components/LoanPaymentForm.tsx

import React from 'react';
import {
    ConfigProvider,
    Input,
    Select,
    Radio,
    DatePicker,
    Table,
    Modal,
    Button
} from 'antd';
import {
    Banknote,
    RotateCcw,
    Save,
    X,
    ShieldCheck,
    Building2,
    Calendar,
    CreditCard,
    User,
    Wallet,
    Briefcase,
    FileText,
    BadgePercent,
    TrendingUp,
    Gavel,
    CheckCircle,
    AlertOctagon,
    Scale
} from 'lucide-react';
import { motion } from 'framer-motion';
import { LoanPaymentHookReturn, ModalData } from '../interface/LoanPaymentInterfaces';
import dayjs from 'dayjs';

const { Option } = Select;
const { TextArea } = Input;

const LoanPaymentForm: React.FC<LoanPaymentHookReturn> = ({
    formData,
    modalData,
    loanCases,
    isLoadingCases,
    actualAmount,
    bankBalance,
    totalReceipt,
    totalPayment,
    data,
    updateField,
    updateModalField,
    handleLoanCaseChange,
    openSanctionWindow,
    closeModal,
    handleModalSave,
    handleSave,
    handleReset,
    handleExit,
}) => {

    // Columns for the mini-ledger if needed in future
    const columns = [
        {
            title: 'Ref',
            dataIndex: 'srNo',
            width: '10%'
        }
    ];

    return (
        <ConfigProvider
            theme={{
                token: {
                    colorPrimary: '#e11d48', // Rose primary for Loan Liability/Payment
                    borderRadius: 8,
                },
            }}
        >
            <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-rose-100 overflow-hidden text-slate-900">

                {/* Compact Admin Header */}
                <div className="bg-slate-900 px-4 py-2 flex items-center justify-between z-10 shrink-0 shadow-lg border-b border-white/5">
                    <div className="flex items-center gap-2.5">
                        <div className="bg-rose-600 p-1.5 rounded-lg text-white shadow-lg shadow-rose-600/20">
                            <Gavel size={16} />
                        </div>
                        <div>
                            <h1 className="text-[11px] font-black text-white tracking-tight leading-none uppercase">Loan Disbursement Console</h1>
                            <div className="flex items-center gap-1.5 mt-0.5 text-[7px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                <ShieldCheck size={8} className="text-rose-400" /> Credit Fulfillment Unit
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button onClick={handleReset} className="h-7 px-3 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
                            <RotateCcw size={12} /> Reset
                        </button>
                        <button onClick={handleSave} className="h-7 px-4 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest shadow-lg shadow-rose-600/20">
                            <Save size={12} /> Disburse Loan
                        </button>
                        <div className="h-4 w-px bg-slate-700 mx-1" />
                        <button onClick={handleExit} className="h-7 px-3 bg-indigo-600/10 hover:bg-indigo-600 text-indigo-500 hover:text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
                            <X size={12} /> Exit
                        </button>
                    </div>
                </div>

                {/* Workspace */}
                <div className="flex-1 overflow-auto p-3 bg-slate-50/50">
                    <div className="max-w-7xl mx-auto space-y-3 pb-4">

                        {/* Case Selection & Control */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">

                            {/* Selection Panel */}
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="lg:col-span-12 xl:col-span-8 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col"
                            >
                                <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2 shrink-0">
                                    <Briefcase size={12} className="text-rose-600" />
                                    <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Case Identification</span>
                                </div>
                                <div className="p-3 flex gap-4 items-center">
                                    <div className="flex-1 space-y-1">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Active Loan Case</label>
                                        <Select
                                            showSearch
                                            value={formData.loanCaseNo}
                                            onChange={handleLoanCaseChange}
                                            loading={isLoadingCases}
                                            className="w-full h-9 custom-select-premium"
                                            placeholder="Select Pending Case..."
                                            optionFilterProp="children"
                                        >
                                            {loanCases.map(loan => (
                                                <Option key={loan.loanCaseNo} value={loan.loanCaseNo}>
                                                    {loan.loanCaseNo} - {loan.memberName} ({loan.loanType})
                                                </Option>
                                            ))}
                                        </Select>
                                    </div>

                                    {/* Sanction Trigger Button */}
                                    <div className="pt-4">
                                        <button
                                            onClick={openSanctionWindow}
                                            className={`h-9 px-4 rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center gap-2 transition-all transform active:scale-95 ${formData.sanctionLoanAmount ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' : 'bg-rose-600 text-white shadow-lg shadow-rose-600/20 hover:bg-rose-500'}`}
                                        >
                                            {formData.sanctionLoanAmount ? <CheckCircle size={14} /> : <Scale size={14} />}
                                            {formData.sanctionLoanAmount ? 'Sanction Approved' : 'Launch Sanction Protocol'}
                                        </button>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Sanction Status Monitor */}
                            <motion.div
                                initial={{ opacity: 0, x: 5 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.1 }}
                                className="lg:col-span-12 xl:col-span-4 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                            >
                                <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2 shrink-0">
                                    <BadgePercent size={12} className="text-indigo-600" />
                                    <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Sanction Status</span>
                                </div>
                                <div className="p-3 grid grid-cols-2 gap-3 h-full">
                                    <div className="bg-slate-50 rounded-lg p-2 border border-slate-100">
                                        <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block mb-0.5">Installments</span>
                                        <div className="text-lg font-black text-slate-700">{formData.noOfInstallments || '-'}</div>
                                    </div>
                                    <div className={`rounded-lg p-2 border flex flex-col justify-center ${formData.sanctionLoanAmount ? 'bg-emerald-50 border-emerald-100' : 'bg-slate-50 border-slate-100'}`}>
                                        <span className={`text-[8px] font-black uppercase tracking-widest block mb-0.5 ${formData.sanctionLoanAmount ? 'text-emerald-500' : 'text-slate-400'}`}>Sanction Limit</span>
                                        <div className={`text-xl font-black ${formData.sanctionLoanAmount ? 'text-emerald-600' : 'text-slate-300'}`}>
                                            ₹{formData.sanctionLoanAmount || '0.00'}
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        </div>

                        {/* Member Identity Matrix */}
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                        >
                            <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                <User size={12} className="text-indigo-600" />
                                <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Borrower Identity</span>
                            </div>
                            <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="space-y-1">
                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Member Name</label>
                                    <Input
                                        value={formData.memberName}
                                        readOnly
                                        className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold text-slate-700 inset-shadow-input"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Office / Dept</label>
                                    <Input
                                        value={formData.officeNo}
                                        onChange={(e) => updateField('officeNo', e.target.value)}
                                        className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold text-slate-700 inset-shadow-input"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Applied Amount</label>
                                    <div className="h-8 flex items-center px-3 bg-indigo-50 border border-indigo-100 rounded-lg text-indigo-700 font-black text-sm">
                                        ₹{formData.sanctionAmount || '0.00'}
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        {/* Disbursement Section */}
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                        >
                            <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                <Wallet size={12} className="text-rose-600" />
                                <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Disbursement Channel</span>
                            </div>
                            <div className="p-4 grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">

                                {/* Payment Mode Selector */}
                                <div className="lg:col-span-1 space-y-1">
                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Instrument Type</label>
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
                                            <div className="text-[8px] font-black text-indigo-400 uppercase tracking-widest mb-0.5">Net Payable</div>
                                            <div className="text-xl font-black text-indigo-700 tracking-tight leading-none">₹{actualAmount.toFixed(2)}</div>
                                        </div>
                                        <Banknote size={20} className="text-indigo-200" />
                                    </div>
                                    <div className="px-4 py-2 bg-emerald-50 rounded-lg border border-emerald-100 flex items-center justify-between">
                                        <div>
                                            <div className="text-[8px] font-black text-emerald-400 uppercase tracking-widest mb-0.5">Bank Liquidity</div>
                                            <div className="text-xl font-black text-emerald-700 tracking-tight leading-none">₹{bankBalance.toFixed(2)}</div>
                                        </div>
                                        <TrendingUp size={20} className="text-emerald-200" />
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
                                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-[7px]">Originating Bank</label>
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

                        {/* Narration */}
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 }}
                            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                        >
                            <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                                <FileText size={12} className="text-indigo-600" />
                                <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Administrative Remarks</span>
                            </div>
                            <div className="p-1">
                                <TextArea
                                    value={formData.narration}
                                    onChange={(e) => updateField('narration', e.target.value)}
                                    placeholder="Enter narration details..."
                                    rows={2}
                                    className="bg-white border-none text-[11px] font-bold p-3 resize-none focus:shadow-none inset-shadow-input rounded-lg"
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
                            <span className="text-[10px] font-black text-slate-800 uppercase tracking-tight leading-none">Credit Division</span>
                            <div className="w-px h-3 bg-slate-200" />
                            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                                Status: {formData.sanctionLoanAmount ? 'SANCTIONED' : 'PENDING'}
                            </span>
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-rose-500 text-[8px] font-black uppercase tracking-widest">
                        <ShieldCheck size={12} /> Encrypted Fulfillment
                    </div>
                </div>

                {/* Sanction Modal - Styled as a Premium Dialog */}
                <Modal
                    open={modalData.isOpen}
                    onCancel={closeModal}
                    footer={null}
                    width={900}
                    centered
                    className="premium-modal"
                    closeIcon={<div className="bg-rose-50 text-rose-500 rounded-full p-1 hover:bg-rose-100 transition-colors"><X size={16} /></div>}
                >
                    <div className="p-1">
                        <div className="flex items-center gap-3 mb-6 border-b border-slate-100 pb-4">
                            <div className="bg-rose-600 p-2 rounded-lg text-white shadow-lg shadow-rose-600/20">
                                <Scale size={20} />
                            </div>
                            <div>
                                <h2 className="text-lg font-black text-slate-800 tracking-tight">Sanction Authorization</h2>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Loan Case: {modalData.loanCaseNo}</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-6">
                            {/* Read Only Context */}
                            <div className="col-span-2 space-y-4">
                                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-3">
                                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><User size={10} /> Applicant Profile</span>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <div className="text-[10px] font-bold text-slate-500">Name</div>
                                            <div className="text-xs font-black text-slate-800">{modalData.memberName}</div>
                                        </div>
                                        <div>
                                            <div className="text-[10px] font-bold text-slate-500">Applied</div>
                                            <div className="text-xs font-black text-indigo-600">₹{modalData.appliedAmount}</div>
                                        </div>
                                        <div>
                                            <div className="text-[10px] font-bold text-slate-500">Net Pay</div>
                                            <div className="text-xs font-black text-slate-800">₹{modalData.basicPay}</div>
                                        </div>
                                        <div>
                                            <div className="text-[10px] font-bold text-slate-500">Share Capital</div>
                                            <div className="text-xs font-black text-emerald-600">₹{modalData.shareAmount}</div>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-100 space-y-3">
                                    <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest flex items-center gap-2"><Briefcase size={10} /> Surety Details</span>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <span className="text-[9px] font-black text-indigo-300 uppercase">Surety 01</span>
                                            <Input value={modalData.surety1Name} readOnly className="h-7 text-[10px] font-bold bg-white border-indigo-100" />
                                            <Input value={modalData.surety1Office} readOnly className="h-7 text-[10px] font-bold bg-white border-indigo-100" />
                                        </div>
                                        <div className="space-y-2">
                                            <span className="text-[9px] font-black text-indigo-300 uppercase">Surety 02</span>
                                            <Input value={modalData.surety2Name} readOnly className="h-7 text-[10px] font-bold bg-white border-indigo-100" />
                                            <Input value={modalData.surety2Office} readOnly className="h-7 text-[10px] font-bold bg-white border-indigo-100" />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Action Panel */}
                            <div className="col-span-1 bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col gap-4">
                                <span className="text-[9px] font-black text-rose-500 uppercase tracking-widest border-b border-rose-100 pb-2">Approval Parameters</span>

                                <div className="space-y-1">
                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Sanction Amount</label>
                                    <Input
                                        value={modalData.sanctionedAmount}
                                        onChange={(e) => updateModalField('sanctionedAmount', e.target.value)}
                                        className="h-9 font-black text-lg text-emerald-600 border-slate-200"
                                    />
                                </div>

                                <div className="space-y-1">
                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Interest Rate %</label>
                                    <div className="flex gap-2">
                                        <Input
                                            value={modalData.rate}
                                            onChange={(e) => updateModalField('rate', e.target.value)}
                                            placeholder="Norm"
                                            className="h-8 font-bold text-slate-700 border-slate-200"
                                        />
                                        <Input
                                            value={modalData.penalRate}
                                            onChange={(e) => updateModalField('penalRate', e.target.value)}
                                            placeholder="Penal"
                                            className="h-8 font-bold text-rose-600 border-slate-200"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Installments</label>
                                    <Input
                                        value={modalData.noOfInstallments}
                                        onChange={(e) => updateModalField('noOfInstallments', e.target.value)}
                                        className="h-8 font-bold text-slate-700 border-slate-200"
                                    />
                                </div>

                                <div className="mt-auto pt-4 border-t border-slate-100">
                                    <Button
                                        type="primary"
                                        onClick={handleModalSave}
                                        className="w-full bg-rose-600 hover:bg-rose-500 h-9 rounded-lg font-black uppercase tracking-widest shadow-lg shadow-rose-600/20 border-none"
                                    >
                                        Confirm Sanction
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </Modal>

            </div>

            <style>{`
        .inset-shadow-input {
          box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.04) !important;
        }
        
        .ant-input:focus, .ant-picker-focused, .ant-select-focused .ant-select-selector {
          box-shadow: none !important;
          border-color: #e11d48 !important;
        }

        .custom-select-premium .ant-select-selector {
           background-color: #f8fafc !important;
           border: 1px solid #f1f5f9 !important;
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

export default LoanPaymentForm;
