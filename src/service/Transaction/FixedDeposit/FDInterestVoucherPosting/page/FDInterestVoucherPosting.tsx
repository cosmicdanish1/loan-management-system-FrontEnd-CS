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
  
  const [voucherNo, setVoucherNo] = useState('');
  const [fdOption, setFdOption] = useState('interest');
  const [memberNo, setMemberNo] = useState('');
  const [certNo, setCertNo] = useState<string | undefined>(undefined);
  const [officeNo, setOfficeNo] = useState('');
  const [lastSaved, setLastSaved] = useState<{ voucherNo: string; amount: number } | null>(null);

  const [fdDetails, setFdDetails] = useState({
    certNo: '', depositDate: '', rate: '', depositUnit: '', depPer: '',
    maturityDate: '', fdInterest: '', lastIntPaidDate: '', fdAmount: '',
    interestPaid: '', intPaymentMode: '', maturityAmount: ''
  });

  const [applRate, setApplRate] = useState('');
  const [periodAsOnDate, setPeriodAsOnDate] = useState('');
  const [calculatedIntt, setCalculatedIntt] = useState('');
  const [inttToPay, setInttToPay] = useState('');
  const [narration, setNarration] = useState('');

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
        setLastSaved({ voucherNo: result?.voucherNo || 'N/A', amount: interestAmt });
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
    { title: <span className='text-[9px] font-black text-slate-700 uppercase'>AcNo</span>, dataIndex: 'acNo', key: 'acNo', width: '15%', render: (val: string) => <span className='text-[10px] font-black text-slate-900'>{val}</span> },
    { title: <span className='text-[9px] font-black text-slate-700 uppercase'>CertNo</span>, dataIndex: 'certNo', key: 'certNo', width: '15%', render: (val: string) => <span className='text-[10px] font-black text-slate-900'>{val}</span> },
    { title: <span className='text-[9px] font-black text-slate-700 uppercase'>Amount</span>, dataIndex: 'amount', key: 'amount', width: '15%', render: (val: number) => <span className='text-[10px] font-black text-slate-900'>₹{val.toFixed(2)}</span> },
    { title: <span className='text-[9px] font-black text-slate-700 uppercase'>Rate</span>, dataIndex: 'rate', key: 'rate', width: '15%', render: (val: number) => <span className='text-[10px] font-black text-slate-900'>{val}%</span> },
    { title: <span className='text-[9px] font-black text-slate-700 uppercase'>LastPayDate</span>, dataIndex: 'lastPayDate', key: 'lastPayDate', width: '20%', render: (val: string) => <span className='text-[10px] font-black text-slate-900'>{val}</span> },
    { title: <span className='text-[9px] font-black text-slate-700 uppercase'>Interest</span>, dataIndex: 'interest', key: 'interest', width: '20%', render: (val: number) => <span className='text-[10px] font-black text-slate-900'>₹{val.toFixed(2)}</span> },
  ];

  return (
    <ConfigProvider theme={{ token: { colorPrimary: themeState.accentColor || '#0f766e', borderRadius: 3, fontSize: 10 } }}>
      <div className='h-screen w-full flex flex-col bg-[linear-gradient(180deg,#f7faf9_0%,#eef6f4_100%)] font-sans overflow-hidden text-slate-900'>
        <div className='h-10 shrink-0 border-b border-teal-200/80 bg-teal-900 text-white px-3 flex items-center justify-between'>
          <div className='flex items-center gap-2'>
            <Landmark size={14} className='text-amber-200' />
            <h1 className='m-0 text-[12px] font-black tracking-tight'>FD / Interest Voucher Posting</h1>
            <span className='text-[9px] font-bold text-teal-100'>{dayjs().format('DD-MM-YYYY')}</span>
          </div>
          <div className='flex items-center gap-2'>
            {lastSaved && <span className='text-[9px] font-black text-emerald-900 bg-emerald-100 px-2 py-[2px] rounded'>Last {lastSaved.voucherNo}</span>}
            <button type='button' onClick={handleSave} disabled={loading} className='h-6 px-2 rounded bg-emerald-500 hover:bg-emerald-600 text-[9px] font-black uppercase inline-flex items-center gap-1'>
              <Save size={11} /> Save
            </button>
            <button
              type='button'
              onClick={() => {
                setVoucherNo('');
                setMemberNo('');
                setCertNo(undefined);
                setOfficeNo('');
                setFdDetails({
                  certNo: '', depositDate: '', rate: '', depositUnit: '', depPer: '',
                  maturityDate: '', fdInterest: '', lastIntPaidDate: '', fdAmount: '',
                  interestPaid: '', intPaymentMode: '', maturityAmount: ''
                });
                setApplRate('');
                setPeriodAsOnDate('');
                setCalculatedIntt('');
                setInttToPay('');
                setNarration('');
                setMemberFDs([]);
              }}
              className='h-6 px-2 rounded bg-white/10 hover:bg-white/20 text-[9px] font-black uppercase inline-flex items-center gap-1'
            >
              <RotateCcw size={11} /> Reset
            </button>
            <button type='button' onClick={() => window.close?.()} className='h-6 w-6 rounded bg-rose-500 hover:bg-rose-600 inline-flex items-center justify-center'>
              <X size={11} />
            </button>
          </div>
        </div>

        <div className='flex-1 min-h-0 p-1.5 grid grid-rows-[auto_auto_1fr_auto] gap-1.5'>
          <div className='grid grid-cols-2 gap-1.5'>
            <section className='border border-slate-400/60 bg-white overflow-hidden'>
              <div className='h-6 px-2 border-b border-slate-300 flex items-center gap-2 text-[10px] font-black text-fuchsia-700'>
                <span>Voucher No.</span>
                <Input size='small' value={voucherNo} onChange={(e) => setVoucherNo(e.target.value)} className='w-28' />
                <span>Trans Date :</span>
                <span className='text-blue-700'>{dayjs().format('DD-MM-YYYY')}</span>
              </div>
              <div className='p-1.5 grid grid-cols-[1fr_1fr] gap-x-2 gap-y-1 text-[10px]'>
                <div className='col-span-2'>
                  <Radio.Group size='small' value={fdOption} onChange={(e) => setFdOption(e.target.value)}>
                    <Radio value='interest'>FD Interest</Radio>
                    <Radio value='payment'>FD Payment</Radio>
                  </Radio.Group>
                </div>

                <label className='text-fuchsia-700 font-black'>Member No.</label>
                <div className='flex gap-1'>
                  <Input size='small' value={memberNo} onChange={(e) => setMemberNo(e.target.value)} onPressEnter={() => fetchMemberFDs(memberNo)} />
                  <button type='button' onClick={() => setShowLookupModal(true)} className='h-6 w-6 border border-slate-300 bg-slate-50 inline-flex items-center justify-center'>
                    <Search size={11} />
                  </button>
                </div>

                <label className='text-fuchsia-700 font-black'>Cert. No.</label>
                <Select size='small' value={certNo} onChange={handleCertSelect} className='w-full' allowClear>
                  {memberFDs.map((fd) => <Option key={fd.certNo || fd.accountNumber} value={fd.certNo}>{fd.certNo}</Option>)}
                </Select>

                <label className='text-fuchsia-700 font-black'>Office No</label>
                <Input size='small' value={officeNo} onChange={(e) => setOfficeNo(e.target.value)} />
              </div>
            </section>

            <section className='border border-slate-400/60 bg-white overflow-hidden'>
              <div className='h-6 px-2 border-b border-slate-300 text-[10px] font-black text-fuchsia-700 flex items-center'>FD Details</div>
              <div className='p-1.5 grid grid-cols-[92px_1fr_96px_1fr] gap-x-1.5 gap-y-1 text-[10px] max-h-[140px] overflow-auto'>
                <span className='text-fuchsia-700 font-black'>Cert. No.</span><Input size='small' value={fdDetails.certNo} readOnly />
                <span className='text-fuchsia-700 font-black'>Deposit Date</span><Input size='small' value={fdDetails.depositDate} readOnly />
                <span className='text-fuchsia-700 font-black'>Rate</span><Input size='small' value={fdDetails.rate} readOnly />
                <span className='text-fuchsia-700 font-black'>Deposit Unit</span><Input size='small' value={fdDetails.depositUnit} readOnly />
                <span className='text-fuchsia-700 font-black'>Dep. Per.</span><Input size='small' value={fdDetails.depPer} readOnly />
                <span className='text-fuchsia-700 font-black'>Maturity Date</span><Input size='small' value={fdDetails.maturityDate} readOnly />
                <span className='text-fuchsia-700 font-black'>FD Interest</span><Input size='small' value={fdDetails.fdInterest} readOnly />
                <span className='text-fuchsia-700 font-black'>Last IntPaid Date</span><Input size='small' value={fdDetails.lastIntPaidDate} readOnly />
                <span className='text-fuchsia-700 font-black'>FD Amount</span><Input size='small' value={fdDetails.fdAmount} readOnly />
                <span className='text-fuchsia-700 font-black'>Interest Paid</span><Input size='small' value={fdDetails.interestPaid} readOnly />
                <span className='text-fuchsia-700 font-black'>Int Payment</span><Input size='small' value={fdDetails.intPaymentMode} readOnly />
                <span className='text-fuchsia-700 font-black'>Maturity Amount</span><Input size='small' value={fdDetails.maturityAmount} readOnly />
              </div>
            </section>
          </div>

          <section className='border border-slate-400/60 bg-white grid grid-cols-2 text-[10px]'>
            <div className='border-r border-slate-300'>
              <div className='grid grid-cols-[110px_1fr]'>
                <span className='px-1.5 py-1 bg-emerald-50 border-b border-slate-300 text-blue-700 font-black'>Appl. Rate</span>
                <Input size='small' value={applRate} onChange={(e) => setApplRate(e.target.value)} className='rounded-none border-0 border-b border-l border-slate-300' />
                <span className='px-1.5 py-1 text-blue-700 font-black'>Calculated Intt.</span>
                <Input size='small' value={calculatedIntt} onChange={(e) => setCalculatedIntt(e.target.value)} className='rounded-none border-0 border-l border-slate-300' />
              </div>
            </div>
            <div>
              <div className='grid grid-cols-[130px_1fr]'>
                <span className='px-1.5 py-1 border-b border-slate-300 text-blue-700 font-black'>Period As On Date</span>
                <Input size='small' value={periodAsOnDate} onChange={(e) => setPeriodAsOnDate(e.target.value)} className='rounded-none border-0 border-b border-l border-slate-300' prefix={<Calendar size={10} />} />
                <span className='px-1.5 py-1 text-blue-700 font-black'>Intt. To Pay</span>
                <Input size='small' value={inttToPay} onChange={(e) => setInttToPay(e.target.value)} className='rounded-none border-0 border-l border-slate-300 font-black text-blue-800' />
              </div>
            </div>
          </section>

          <section className='border border-slate-400/60 bg-white min-h-0 overflow-hidden'>
            <div className='h-6 border-b border-slate-300 bg-slate-100' />
            <div className='h-[calc(100%-24px)] min-h-0'>
              <Table
                size='small'
                rowKey='key'
                loading={loading}
                columns={columns}
                dataSource={data}
                pagination={false}
                scroll={{ y: 'calc(100vh - 390px)' }}
                onRow={(record) => ({ onClick: () => handleCertSelect(record.certNo), className: 'cursor-pointer' })}
              />
            </div>
          </section>

          <section className='border border-slate-400/60 bg-white p-1.5 grid grid-cols-[1fr_auto] gap-2 items-center'>
            <Input.TextArea rows={1} value={narration} onChange={(e) => setNarration(e.target.value)} placeholder='Narration' className='text-[10px] rounded-none' />
            <div className='text-[11px] font-black text-fuchsia-700 whitespace-nowrap'>
              Total Amount <span className='text-blue-700 ml-1'>{(parseFloat(inttToPay) || 0).toFixed(2)}</span>
            </div>
          </section>
        </div>

        <AnimatePresence>
          {lastSaved && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className='absolute bottom-2 right-2 px-2 py-1 border border-emerald-300 bg-emerald-50 text-emerald-800 text-[10px] font-black flex items-center gap-1'
            >
              <ShieldCheck size={12} /> Voucher {lastSaved.voucherNo} posted
            </motion.div>
          )}
        </AnimatePresence>

        <Modal open={showLookupModal} onCancel={() => setShowLookupModal(false)} footer={null} width={900} destroyOnHidden title='Member Lookup'>
          <MemberLookup isModal={true} onSelect={handleMemberSelect} onClose={() => setShowLookupModal(false)} />
        </Modal>
      </div>
    </ConfigProvider>
  );
};

export default FDInterestVoucherPosting;
