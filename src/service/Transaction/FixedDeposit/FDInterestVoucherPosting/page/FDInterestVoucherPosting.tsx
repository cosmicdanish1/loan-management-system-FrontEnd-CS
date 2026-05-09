import React, { useState } from 'react';
import { Input, Select, Radio, Table, message, Modal, ConfigProvider } from 'antd';
import { Landmark, RotateCcw, Save, X, ShieldCheck, Search, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import MemberLookup from '../../../../../components/shared/MemberLookup/MemberLookup';
import { apiService } from '../../../../../services/api';
import dayjs from 'dayjs';
import { useSelector } from 'react-redux';
import { RootState } from '../../../../../store';

const { Option } = Select;
const { TextArea } = Input;

interface FDEntry {
  key: string;
  acNo: string;
  certNo: string;
  amount: number;
  rate: number;
  lastPayDate: string;
  interest: number;
}

const FDInterestVoucherPosting: React.FC = () => {
  const themeState = useSelector((state: RootState) => state.theme);
  
  // Local state for form fields
  const [voucherNo, setVoucherNo] = useState('');
  const [fdOption, setFdOption] = useState('interest');
  const [memberNo, setMemberNo] = useState('');
  const [certNo, setCertNo] = useState<string | undefined>(undefined);
  const [officeNo, setOfficeNo] = useState('');
  const [lastSaved, setLastSaved] = useState<{ voucherNo: string; amount: number } | null>(null);

  // FD Details
  const [fdDetails, setFdDetails] = useState({
    certNo: '',
    depositDate: '',
    rate: '',
    depositUnit: '',
    depPer: '',
    maturityDate: '',
    fdInterest: '',
    lastIntPaidDate: '',
    fdAmount: '',
    interestPaid: '',
    intPaymentMode: '',
    maturityAmount: ''
  });

  // Calculation fields
  const [applRate, setApplRate] = useState('');
  const [periodAsOnDate, setPeriodAsOnDate] = useState('');
  const [calculatedIntt, setCalculatedIntt] = useState('');
  const [inttToPay, setInttToPay] = useState('');

  const [narration, setNarration] = useState('');
  // totalAmount is derived from inttToPay

  // Aux State
  const [showLookupModal, setShowLookupModal] = useState(false);
  const [memberFDs, setMemberFDs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchMemberFDs = async (mbNo: string) => {
    if (!mbNo) return;
    setLoading(true);
    try {
      const res = await apiService.getMemberActiveFDs(mbNo);
      if (res.success && Array.isArray(res.data)) {
        setMemberFDs(res.data);
        if (res.data.length > 0) {
          message.success(`Found ${res.data.length} active FD(s)`);
        } else {
          message.info('No active FDs found for this member');
        }
      } else {
        setMemberFDs([]);
        message.info('No active FDs found for this member');
      }
    } catch (error) {
      console.error(error);
      message.error('Failed to fetch FDs');
    } finally {
      setLoading(false);
    }
  };

  const handleMemberSelect = (member: any) => {
    setMemberNo(member.memberNo.toString());
    fetchMemberFDs(member.memberNo.toString());
    setShowLookupModal(false);
  };

  const handleCertSelect = (val: string) => {
    setCertNo(val);
    if (val === 'all') return;
    const fd = memberFDs.find(f => f.certNo === val);
    if (fd) {
      setFdDetails({
        certNo: fd.certNo || '',
        depositDate: fd.depositDate ? dayjs(fd.depositDate).format('DD-MMM-YYYY') : '',
        rate: fd.rate?.toString() || '',
        depositUnit: fd.depositUnit === 1 ? 'Months' : fd.depositUnit === 2 ? 'Years' : '',
        depPer: fd.depositPeriod?.toString() || '',
        maturityDate: fd.maturityDate ? dayjs(fd.maturityDate).format('DD-MMM-YYYY') : '',
        fdInterest: fd.interestAmount?.toString() || '0',
        lastIntPaidDate: fd.lastIntPayDate ? dayjs(fd.lastIntPayDate).format('DD-MMM-YYYY') : '',
        fdAmount: fd.fdAmount?.toString() || '',
        interestPaid: fd.interestPaid?.toString() || '0',
        intPaymentMode: fd.intPaymentMode?.toString() || '',
        maturityAmount: fd.maturityAmount?.toString() || ''
      });
      setApplRate(fd.rate?.toString() || '');
      // Calculate interest: Principal Ã— Rate Ã— Period / (12 Ã— 100)
      const principal = parseFloat(fd.fdAmount || 0);
      const rate = parseFloat(fd.rate || 0);
      const period = parseFloat(fd.depositPeriod || 12);
      const interest = (principal * rate * period) / (12 * 100);
      const alreadyPaid = parseFloat(fd.interestPaid || 0);
      const toPay = Math.max(0, interest - alreadyPaid);
      setCalculatedIntt(interest.toFixed(2));
      setInttToPay(toPay.toFixed(2));
    }
  };

  const handleSave = async () => {
    if (!memberNo || !certNo) {
      message.error('Please select Member and Certificate');
      return;
    }

    const selectedFd = memberFDs.find(f => f.certNo === certNo);
    if (!selectedFd) {
      message.error('FD account not found');
      return;
    }

    const interestAmt = parseFloat(inttToPay) || 0;
    if (interestAmt <= 0) {
      message.error('Please enter interest amount to pay');
      return;
    }

    try {
      const payload = {
        memberNo: parseInt(memberNo),
        accountNumber: selectedFd.accountNumber,
        certNo: selectedFd.certNo,
        interestAmount: interestAmt,
        transDate: dayjs().format('YYYY-MM-DD'),
        narration: narration || `FD Interest Credit - ${selectedFd.certNo}`,
      };

      const res = await apiService.createInterestVoucher(payload);
      if (res.success) {
        const result = res.data;
        message.success(result?.message || `Interest voucher ${result?.voucherNo} posted`);
        
        // Set lastSaved for success banner
        setLastSaved({
          voucherNo: result?.voucherNo || 'N/A',
          amount: interestAmt
        });
        
        // Reset form
        setMemberNo('');
        setFdDetails({
          certNo: '', depositDate: '', rate: '', depositUnit: '', depPer: '',
          maturityDate: '', fdInterest: '', lastIntPaidDate: '', fdAmount: '',
          interestPaid: '', intPaymentMode: '', maturityAmount: ''
        });
        setCertNo(undefined);
        setMemberFDs([]);
        setInttToPay('');
        setCalculatedIntt('');
        setNarration('');
      } else {
        message.error(res.error || 'Failed to post interest voucher');
      }
    } catch (e) {
      console.error(e);
      message.error('Error posting interest voucher');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // Convert memberFDs to table data
  const data: FDEntry[] = memberFDs.map((fd, idx) => ({
    key: idx.toString(),
    acNo: fd.accountNumber?.toString() || '',
    certNo: fd.certNo || '',
    amount: parseFloat(fd.fdAmount || 0),
    rate: parseFloat(fd.rate || 0),
    lastPayDate: fd.lastIntPayDate ? dayjs(fd.lastIntPayDate).format('DD-MMM-YYYY') : '-',
    interest: parseFloat(fd.interestAmount || 0)
  }));

  const columns = [
    { title: <span className="text-[10px] font-black text-slate-700 uppercase tracking-wide">AcNo</span>, dataIndex: 'acNo', key: 'acNo', width: '15%', render: (val: string) => <span className="text-[11px] font-black text-slate-900">{val}</span> },
    { title: <span className="text-[10px] font-black text-slate-700 uppercase tracking-wide">CertNo</span>, dataIndex: 'certNo', key: 'certNo', width: '15%', render: (val: string) => <span className="text-[11px] font-black text-slate-900">{val}</span> },
    { title: <span className="text-[10px] font-black text-slate-700 uppercase tracking-wide">Amount</span>, dataIndex: 'amount', key: 'amount', width: '15%', render: (val: number) => <span className="text-[11px] font-black text-slate-900">â‚¹{val.toFixed(2)}</span> },
    { title: <span className="text-[10px] font-black text-slate-700 uppercase tracking-wide">Rate</span>, dataIndex: 'rate', key: 'rate', width: '15%', render: (val: number) => <span className="text-[11px] font-black text-slate-900">{val}%</span> },
    { title: <span className="text-[10px] font-black text-slate-700 uppercase tracking-wide">LastPayDate</span>, dataIndex: 'lastPayDate', key: 'lastPayDate', width: '20%', render: (val: string) => <span className="text-[11px] font-black text-slate-900">{val}</span> },
    { title: <span className="text-[10px] font-black text-slate-700 uppercase tracking-wide">Interest</span>, dataIndex: 'interest', key: 'interest', width: '20%', render: (val: number) => <span className="text-[11px] font-black text-slate-900">â‚¹{val.toFixed(2)}</span> },
  ];

  return (
    <ConfigProvider theme={{ token: { colorPrimary: themeState.accentColor, borderRadius: 6, fontSize: 11 } }}>
      <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 via-purple-50/20 to-slate-50 font-sans selection:bg-purple-100 overflow-hidden">
        
        {/* Compact Header */}
        <div className="bg-white/90 backdrop-blur-sm border-b border-slate-200/60 px-3 py-2 flex items-center justify-between z-10 shrink-0 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg text-white shadow-md" style={{ background: `linear-gradient(135deg, ${themeState.accentColor} 0%, ${themeState.accentColor}dd 100%)` }}>
              <Landmark size={14} />
            </div>
            <div>
              <h1 className="text-[11px] font-black text-slate-800 tracking-tight leading-none uppercase">FD / Interest Voucher Posting</h1>
              <div className="flex items-center gap-1 mt-0.5 text-[8px] font-bold text-slate-400 uppercase tracking-wide leading-none">
                <ShieldCheck size={7} className="text-purple-500" /> fdmaster + ledger + voucher
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button onClick={() => { setLastSaved(null); /* reset logic */ }} className="h-7 px-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-[9px] font-black transition-all flex items-center gap-1 active:scale-95 uppercase tracking-wide">
              <RotateCcw size={10} /> Reset
            </button>
            <button onClick={handlePrint} className="h-7 px-2.5 bg-purple-50 hover:bg-purple-500 text-purple-600 hover:text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1 active:scale-95 uppercase tracking-wide">
              Print
            </button>
            <button
              onClick={handleSave}
              className={`h-7 px-3 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1 active:scale-95 uppercase tracking-wide shadow-md`}
              style={{ background: `linear-gradient(135deg, ${themeState.accentColor} 0%, ${themeState.accentColor}dd 100%)` }}
            >
              <Save size={10} /> Save
            </button>
            <button onClick={() => window.close()} className="h-7 px-2.5 bg-rose-50 hover:bg-rose-500 text-rose-600 hover:text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1 active:scale-95 uppercase tracking-wide">
              <X size={10} /> Exit
            </button>
          </div>
        </div>

        {/* Compact Workspace */}
        <div className="flex-1 overflow-auto p-1.5 custom-scrollbar-fdv">
          <div className="max-w-7xl mx-auto space-y-1.5">

            {/* Success Banner */}
            <AnimatePresence>
              {lastSaved && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-gradient-to-r from-purple-50 to-purple-100/50 border border-purple-300 rounded-lg p-2 flex items-center justify-between overflow-hidden"
                >
                  <div className="flex items-center gap-2">
                    <div className="bg-purple-500 p-1 rounded-lg text-white shrink-0">
                      <Save size={11} />
                    </div>
                    <div className="flex items-center gap-3">
                      <div>
                        <div className="text-[7px] font-bold text-purple-600 uppercase tracking-wide">Voucher No</div>
                        <div className="text-[11px] font-black text-purple-800">{lastSaved.voucherNo}</div>
                      </div>
                      <div>
                        <div className="text-[7px] font-bold text-purple-600 uppercase tracking-wide">Amount</div>
                        <div className="text-[11px] font-black text-purple-800">â‚¹{lastSaved.amount.toFixed(2)}</div>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setLastSaved(null)}
                    className="text-[8px] font-black text-purple-600 hover:text-purple-800 uppercase tracking-wide flex items-center gap-1 shrink-0 px-1.5 py-0.5 hover:bg-purple-200/50 rounded transition-all"
                  >
                    <RotateCcw size={8} /> New
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Voucher No + Trans Date + Radio Options */}
            <motion.div initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }}
              className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg shadow-sm p-2">
              <div className="grid grid-cols-12 gap-2">
                <div className="col-span-3 space-y-0.5">
                  <label className="text-[8px] font-black text-slate-700 uppercase tracking-wide ml-0.5">Voucher No.</label>
                  <Input value={voucherNo} onChange={e => setVoucherNo(e.target.value)} placeholder="Auto-generated" className="h-7 bg-slate-50 border-slate-300 rounded text-[11px] font-black text-slate-900 focus:bg-white focus:border-purple-400" />
                </div>
                <div className="col-span-3 space-y-0.5">
                  <label className="text-[8px] font-black text-slate-700 uppercase tracking-wide ml-0.5 flex items-center gap-1">
                    <Calendar size={8} /> Trans Date
                  </label>
                  <div className="h-7 flex items-center px-2 bg-purple-50 border border-purple-200 rounded text-[11px] font-black text-purple-700">
                    {dayjs().format('DD-MM-YYYY')}
                  </div>
                </div>
                <div className="col-span-6 space-y-0.5">
                  <label className="text-[8px] font-black text-slate-700 uppercase tracking-wide ml-0.5">Type</label>
                  <Radio.Group value={fdOption} onChange={(e) => setFdOption(e.target.value)} className="flex gap-3">
                    <Radio value="interest" className="text-[11px] font-black text-slate-800">FD Interest</Radio>
                    <Radio value="payment" className="text-[11px] font-black text-slate-800">FD Payment</Radio>
                  </Radio.Group>
                </div>
              </div>
            </motion.div>

            {/* Member + Cert + Office + FD Details Side by Side */}
            <div className="grid grid-cols-2 gap-1.5">
              {/* Left: Member Details */}
              <motion.div initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.03 }}
                className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg shadow-sm p-2">
                <div className="space-y-1.5">
                  <div className="space-y-0.5">
                    <label className="text-[8px] font-black text-slate-700 uppercase tracking-wide ml-0.5">Member No. (PgUp Key)</label>
                    <div className="flex gap-1">
                      <Input
                        value={memberNo}
                        onChange={(e) => setMemberNo(e.target.value)}
                        onBlur={() => fetchMemberFDs(memberNo)}
                        onKeyDown={(e) => {
                          if (e.key === 'PageUp') setShowLookupModal(true);
                          if (e.key === 'Enter') fetchMemberFDs(memberNo);
                        }}
                        placeholder="Member No"
                        className="h-7 bg-slate-50 border-slate-300 rounded text-[11px] font-black text-slate-900 focus:bg-white focus:border-purple-400 flex-1"
                      />
                      <button onClick={() => setShowLookupModal(true)} className="h-7 px-1.5 bg-slate-100 hover:bg-purple-500 hover:text-white rounded flex items-center gap-0.5 text-slate-600 transition-all active:scale-90 text-[8px] font-black">
                        <Search size={9} /> ...
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <div className="space-y-0.5">
                      <label className="text-[8px] font-black text-slate-700 uppercase tracking-wide ml-0.5">Cert. No.</label>
                      <Select
                        value={certNo ?? null}
                        onChange={handleCertSelect}
                        className="w-full h-7 fdv-select"
                        placeholder="Select"
                        loading={loading}
                        allowClear
                      >
                        <Option value="all">All</Option>
                        {memberFDs.map(fd => (
                          <Option key={fd.certNo} value={fd.certNo}>{fd.certNo}</Option>
                        ))}
                      </Select>
                    </div>
                    <div className="space-y-0.5">
                      <label className="text-[8px] font-black text-slate-700 uppercase tracking-wide ml-0.5">Office No</label>
                      <Input value={officeNo} onChange={(e) => setOfficeNo(e.target.value)} placeholder="Office" className="h-7 bg-slate-50 border-slate-300 rounded text-[11px] font-black text-slate-900 focus:bg-white focus:border-purple-400" />
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Right: FD Details */}
              <motion.div initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 }}
                className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg shadow-sm p-2">
                <div className="text-[9px] font-black text-purple-700 uppercase tracking-wide mb-1.5 border-b border-slate-200 pb-1">FD Details</div>
                <div className="grid grid-cols-2 gap-1.5">
                  <div className="space-y-0.5">
                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Cert. No.</label>
                    <Input value={fdDetails.certNo} readOnly className="h-6 bg-slate-100 border-slate-200 rounded text-[10px] font-bold text-slate-700" />
                  </div>
                  <div className="space-y-0.5">
                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Deposit Date</label>
                    <Input value={fdDetails.depositDate} readOnly className="h-6 bg-slate-100 border-slate-200 rounded text-[10px] font-bold text-slate-700" />
                  </div>
                  <div className="space-y-0.5">
                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Rate</label>
                    <Input value={fdDetails.rate} readOnly className="h-6 bg-slate-100 border-slate-200 rounded text-[10px] font-bold text-slate-700" />
                  </div>
                  <div className="space-y-0.5">
                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Deposit Unit</label>
                    <Input value={fdDetails.depositUnit} readOnly className="h-6 bg-slate-100 border-slate-200 rounded text-[10px] font-bold text-slate-700" />
                  </div>
                  <div className="space-y-0.5">
                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Dep. Per.</label>
                    <Input value={fdDetails.depPer} readOnly className="h-6 bg-slate-100 border-slate-200 rounded text-[10px] font-bold text-slate-700" />
                  </div>
                  <div className="space-y-0.5">
                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Maturity Date</label>
                    <Input value={fdDetails.maturityDate} readOnly className="h-6 bg-slate-100 border-slate-200 rounded text-[10px] font-bold text-slate-700" />
                  </div>
                  <div className="space-y-0.5">
                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">FD Interest</label>
                    <Input value={fdDetails.fdInterest} readOnly className="h-6 bg-slate-100 border-slate-200 rounded text-[10px] font-bold text-slate-700" />
                  </div>
                  <div className="space-y-0.5">
                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Last IntPaid Date</label>
                    <Input value={fdDetails.lastIntPaidDate} readOnly className="h-6 bg-slate-100 border-slate-200 rounded text-[10px] font-bold text-slate-700" />
                  </div>
                  <div className="space-y-0.5">
                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">FD Amount</label>
                    <Input value={fdDetails.fdAmount} readOnly className="h-6 bg-slate-100 border-slate-200 rounded text-[10px] font-bold text-slate-700" />
                  </div>
                  <div className="space-y-0.5">
                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Interest Paid</label>
                    <Input value={fdDetails.interestPaid} readOnly className="h-6 bg-slate-100 border-slate-200 rounded text-[10px] font-bold text-slate-700" />
                  </div>
                  <div className="space-y-0.5">
                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Int Payment Mode</label>
                    <Input value={fdDetails.intPaymentMode} readOnly className="h-6 bg-slate-100 border-slate-200 rounded text-[10px] font-bold text-slate-700" />
                  </div>
                  <div className="space-y-0.5">
                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Maturity Amount</label>
                    <Input value={fdDetails.maturityAmount} readOnly className="h-6 bg-slate-100 border-slate-200 rounded text-[10px] font-bold text-slate-700" />
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Calculation Section */}
            <motion.div initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.09 }}
              className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg shadow-sm p-2">
              <div className="grid grid-cols-6 gap-2">
                <div className="space-y-0.5">
                  <label className="text-[8px] font-black text-slate-700 uppercase tracking-wide ml-0.5">Appl. Rate</label>
                  <Input value={applRate} onChange={(e) => setApplRate(e.target.value)} className="h-7 bg-orange-50/40 border-orange-200 rounded text-[11px] font-black text-slate-900 text-center focus:bg-white focus:border-orange-400" />
                </div>
                <div className="space-y-0.5">
                  <label className="text-[8px] font-black text-slate-700 uppercase tracking-wide ml-0.5">Calculated Intt.</label>
                  <Input value={calculatedIntt} onChange={(e) => setCalculatedIntt(e.target.value)} className="h-7 bg-slate-50 border-slate-300 rounded text-[11px] font-black text-slate-900 text-center focus:bg-white focus:border-purple-400" />
                </div>
                <div className="col-span-2 space-y-0.5">
                  <label className="text-[8px] font-black text-slate-700 uppercase tracking-wide ml-0.5">Period As On Date</label>
                  <Input value={periodAsOnDate} onChange={(e) => setPeriodAsOnDate(e.target.value)} className="h-7 bg-slate-50 border-slate-300 rounded text-[11px] font-black text-slate-900 text-center focus:bg-white focus:border-purple-400" />
                </div>
                <div className="col-span-2 space-y-0.5">
                  <label className="text-[8px] font-black text-slate-700 uppercase tracking-wide ml-0.5">Intt. To Pay</label>
                  <Input value={inttToPay} onChange={(e) => setInttToPay(e.target.value)} className="h-7 bg-emerald-50/40 border-emerald-200 rounded text-[11px] font-black text-slate-900 text-center focus:bg-white focus:border-emerald-400" />
                </div>
              </div>
            </motion.div>

            {/* FD Entries Table */}
            <motion.div initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }}
              className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg shadow-sm overflow-hidden">
              <div className="bg-gradient-to-r from-slate-50 to-purple-50/30 px-2 py-0.5 border-b border-slate-200">
                <span className="text-[9px] font-black text-slate-700 uppercase tracking-wide">FD Entries</span>
              </div>
              <div className="p-0.5">
                <Table
                  columns={columns}
                  dataSource={data}
                  pagination={false}
                  size="small"
                  className="fdv-compact-table"
                  scroll={{ y: 120 }}
                  locale={{ emptyText: <span className="text-[10px] text-slate-400 py-3 block text-center">No FD entries</span> }}
                />
              </div>
            </motion.div>

            {/* Narration + Total Amount */}
            <div className="grid grid-cols-2 gap-1.5">
              <motion.div initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
                className="bg-white/90 backdrop-blur-sm border border-slate-200/60 rounded-lg shadow-sm overflow-hidden">
                <div className="bg-gradient-to-r from-slate-50 to-purple-50/30 px-2 py-0.5 border-b border-slate-200">
                  <span className="text-[9px] font-black text-slate-700 uppercase tracking-wide">Narration</span>
                </div>
                <div className="p-1.5">
                  <TextArea
                    value={narration}
                    onChange={(e) => setNarration(e.target.value)}
                    rows={2}
                    className="bg-white border-slate-200 text-[11px] font-semibold resize-none focus:border-purple-300"
                    placeholder="Enter narration..."
                  />
                </div>
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 }}
                className="bg-gradient-to-br from-emerald-50 to-emerald-100/50 border border-emerald-300 rounded-lg shadow-sm flex items-center justify-center p-2">
                <div className="text-center">
                  <div className="text-[9px] font-black text-emerald-700 uppercase tracking-wide mb-1">Total Amount</div>
                  <div className="text-[18px] font-black text-emerald-700">â‚¹{inttToPay || '0.00'}</div>
                </div>
              </motion.div>
            </div>

          </div>
        </div>

        {/* Compact Footer */}
        <div className="px-3 py-1.5 bg-white/80 backdrop-blur-sm border-t border-slate-200/60 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <div className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-pulse" />
              <span className="text-[9px] font-black text-slate-600 uppercase tracking-wide">FD Interest Voucher</span>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="bg-purple-50 px-2 py-0.5 rounded flex items-center gap-1">
              <ShieldCheck size={9} className="text-purple-600" />
              <span className="text-[8px] font-black text-purple-600 uppercase tracking-wide">fdmaster + ledger</span>
            </div>
          </div>
        </div>

      </div>

      {/* Member Lookup Modal */}
      <Modal
        open={showLookupModal}
        onCancel={() => setShowLookupModal(false)}
        footer={null}
        width={900}
        centered
        styles={{ body: { padding: 0 } }}
        destroyOnClose
      >
        <MemberLookup
          isModal={true}
          onClose={() => setShowLookupModal(false)}
          onSelect={handleMemberSelect}
        />
      </Modal>

      <style>{`
        .custom-scrollbar-fdv::-webkit-scrollbar { width: 6px; height: 6px; }
        .custom-scrollbar-fdv::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar-fdv::-webkit-scrollbar-thumb { background: linear-gradient(to bottom, #f3e8ff, #e9d5ff); border-radius: 10px; }
        .custom-scrollbar-fdv::-webkit-scrollbar-thumb:hover { background: linear-gradient(to bottom, #e9d5ff, #d8b4fe); }
        
        .fdv-select .ant-select-selector {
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
        
        .fdv-select .ant-select-selection-item {
          line-height: 26px !important;
          font-size: 11px !important;
          font-weight: 900 !important;
          color: #0f172a !important;
        }
        
        .fdv-select:hover .ant-select-selector,
        .fdv-select.ant-select-focused .ant-select-selector {
          background: white !important;
          border-color: #a855f7 !important;
          box-shadow: 0 0 0 2px rgba(168, 85, 247, 0.15) !important;
        }
        
        .fdv-compact-table .ant-table-thead > tr > th { 
          background: #f8fafc !important; 
          padding: 5px 7px !important; 
          border-bottom: 2px solid #e2e8f0 !important;
          font-weight: 900 !important;
        }
        .fdv-compact-table .ant-table-tbody > tr > td { 
          padding: 3px 5px !important; 
          border-bottom: 1px solid #f1f5f9 !important;
          font-weight: 800 !important;
          color: #1e293b !important;
        }
        .fdv-compact-table .ant-table-tbody > tr:hover > td {
          background: #faf5ff !important;
        }
        
        .ant-input {
          font-weight: 900 !important;
          color: #0f172a !important;
        }
        
        .ant-input:focus { 
          box-shadow: 0 0 0 2px rgba(168, 85, 247, 0.15) !important; 
        }
        
        input[type=number]::-webkit-inner-spin-button,
        input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
        input[type=number] { -moz-appearance: textfield; }
        
        .ant-radio-wrapper { font-size: 11px !important; font-weight: 900 !important; color: #1e293b !important; }
        .ant-radio-inner { width: 14px !important; height: 14px !important; }
        .ant-radio-inner::after { width: 14px !important; height: 14px !important; top: 2px !important; left: 2px !important; }
        
        .ant-select-dropdown .ant-select-item {
          font-weight: 800 !important;
          color: #1e293b !important;
          font-size: 11px !important;
        }
      `}</style>
    </ConfigProvider>
  );
};

export default FDInterestVoucherPosting;
