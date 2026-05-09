import React, { useState } from 'react';
import { Input, Select, Radio, Table, Typography, Button, message, Modal } from 'antd';
import { BankOutlined, CalendarOutlined, SearchOutlined } from '@ant-design/icons';
import MemberLookup from '../../../../../components/shared/MemberLookup/MemberLookup';
import { apiService } from '../../../../../services/api';
import dayjs from 'dayjs';

const { Text } = Typography;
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
  // Local state for form fields
  const [voucherNo, setVoucherNo] = useState('');
  const [fdOption, setFdOption] = useState('interest');
  const [memberNo, setMemberNo] = useState('');
  const [certNo, setCertNo] = useState<string | undefined>(undefined);
  const [officeNo, setOfficeNo] = useState('');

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
      // Calculate interest: Principal × Rate × Period / (12 × 100)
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
    { title: 'AcNo', dataIndex: 'acNo', key: 'acNo', width: '15%', className: 'bg-purple-50 font-medium text-purple-800' },
    { title: 'CertNo', dataIndex: 'certNo', key: 'certNo', width: '15%', className: 'bg-purple-50 font-medium text-purple-800' },
    { title: 'Amount', dataIndex: 'amount', key: 'amount', width: '15%', className: 'bg-purple-50 font-medium text-purple-800', render: (val: number) => `₹${val.toFixed(2)}` },
    { title: 'Rate', dataIndex: 'rate', key: 'rate', width: '15%', className: 'bg-purple-50 font-medium text-purple-800', render: (val: number) => `${val}%` },
    { title: 'LastPayDate', dataIndex: 'lastPayDate', key: 'lastPayDate', width: '20%', className: 'bg-purple-50 font-medium text-purple-800' },
    { title: 'Interest', dataIndex: 'interest', key: 'interest', width: '20%', className: 'bg-purple-50 font-medium text-purple-800', render: (val: number) => `₹${val.toFixed(2)}` },
  ];

  return (
    <div className="h-screen flex flex-col overflow-auto bg-white">
      {/* Content Area */}
      <div className="flex-1 p-3 overflow-auto">
        {/* Top Section - Voucher No & Trans Date */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3 mb-3 pb-3 border-b border-slate-200">
          <div className="flex items-center space-x-3">
            <Text className="text-sm font-semibold text-purple-700">
              Voucher No.
            </Text>
            <Input
              value={voucherNo}
              onChange={e => setVoucherNo(e.target.value)}
              className="w-48"
              placeholder="Auto-generated (J00001...)"
            />
          </div>
          <div className="flex items-center space-x-3">
            <CalendarOutlined className="text-purple-600" />
            <Text className="text-sm font-semibold text-purple-700">
              Trans Date :
            </Text>
            <Text className="text-base font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded">
              {dayjs().format('DD-MM-YYYY')}
            </Text>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-3">
          {/* Left Side - Form Fields */}
          <div className="bg-slate-50 p-3 rounded border border-slate-200 shadow-sm">
            {/* FD Interest / FD Payment Radio */}
            <div className="mb-3 pb-3 border-b border-slate-200">
              <Radio.Group
                value={fdOption}
                onChange={(e) => setFdOption(e.target.value)}
                className="w-full"
              >
                <div className="flex gap-3">
                  <Radio value="interest" className="text-base font-semibold text-purple-700">
                    <span className="ml-2 text-purple-700 font-semibold">FD Interest</span>
                  </Radio>
                  <Radio value="payment" className="text-base font-semibold text-purple-700">
                    <span className="ml-2 text-purple-700 font-semibold">FD Payment</span>
                  </Radio>
                </div>
              </Radio.Group>
            </div>

            {/* Member Details */}
            <div className="space-y-3">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-purple-700">
                  Member No.
                  <Text className="text-xs text-gray-500 ml-2">(F2 for Search)</Text>
                </label>
                <div className="flex gap-2">
                  <Input
                    value={memberNo}
                    onChange={(e) => setMemberNo(e.target.value)}
                    onBlur={() => fetchMemberFDs(memberNo)}
                    onKeyDown={(e) => {
                      if (e.key === 'F2') setShowLookupModal(true);
                      if (e.key === 'Enter') fetchMemberFDs(memberNo);
                    }}
                    className="rounded"
                    placeholder="Member No"
                  />
                  <Button icon={<SearchOutlined />} onClick={() => setShowLookupModal(true)} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-purple-700">
                    Cert .No.
                  </label>
                  <Select
                    value={certNo ?? null}
                    onChange={handleCertSelect}
                    className="w-full"
                    placeholder="Select Certificate"
                    loading={loading}
                    allowClear
                  >
                    <Option value="all">All</Option>
                    {memberFDs.map(fd => (
                      <Option key={fd.certNo} value={fd.certNo}>{fd.certNo}</Option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-purple-700 flex items-center">
                    Office No
                    <span className="text-blue-500 ml-1 text-base">*</span>
                  </label>
                  <Input
                    value={officeNo}
                    onChange={(e) => setOfficeNo(e.target.value)}
                    className="rounded"
                    placeholder="Enter office number"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Side - FD Details */}
          <div className="bg-slate-50 p-3 rounded border border-slate-200 shadow-sm">
            <h3 className="text-sm font-bold text-blue-800 mb-3 border-b border-slate-200 pb-2">
              FD Details
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-blue-700 flex items-center">
                  Cert. No.
                  <span className="text-blue-500 ml-1 text-base">*</span>
                </label>
                <Input value={fdDetails.certNo} readOnly className="rounded bg-gray-50" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-blue-700">Deposit Date</label>
                <Input value={fdDetails.depositDate} readOnly className="rounded bg-gray-50" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-blue-700">Rate</label>
                <Input value={fdDetails.rate} readOnly className="rounded bg-gray-50" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-blue-700">Deposit Unit</label>
                <Input value={fdDetails.depositUnit} readOnly className="rounded bg-gray-50" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-blue-700">Dep. Per.</label>
                <Input value={fdDetails.depPer} readOnly className="rounded bg-gray-50" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-blue-700">Maturity Date</label>
                <Input value={fdDetails.maturityDate} readOnly className="rounded bg-gray-50" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-blue-700">FD Interest</label>
                <Input value={fdDetails.fdInterest} readOnly className="rounded bg-gray-50" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-blue-700">Last IntPaid Date</label>
                <Input value={fdDetails.lastIntPaidDate} readOnly className="rounded bg-gray-50" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-blue-700">FD Amount</label>
                <Input value={fdDetails.fdAmount} readOnly className="rounded bg-gray-50" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-blue-700">Interest Paid</label>
                <Input value={fdDetails.interestPaid} readOnly className="rounded bg-gray-50" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-blue-700">Int Payment Mode</label>
                <Input value={fdDetails.intPaymentMode} readOnly className="rounded bg-gray-50" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-blue-700">Maturity Amount</label>
                <Input value={fdDetails.maturityAmount} readOnly className="rounded bg-gray-50" />
              </div>
            </div>
          </div>
        </div>

        {/* Calculation Section */}
        <div className="bg-orange-50 p-3 rounded border border-orange-100 mb-3 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="text-center p-3 bg-white rounded border border-orange-200">
              <div className="text-xs font-semibold text-orange-700 mb-1">Appl. Rate</div>
              <Input
                value={applRate}
                onChange={(e) => setApplRate(e.target.value)}
                className="text-center font-bold text-orange-600 rounded"
                placeholder="Rate"
              />
            </div>
            <div className="text-center p-3 bg-white rounded border border-orange-200">
              <div className="text-xs font-semibold text-orange-700 mb-1">Period As On Date</div>
              <Input
                value={periodAsOnDate}
                onChange={(e) => setPeriodAsOnDate(e.target.value)}
                className="text-center font-bold text-orange-600 rounded"
                placeholder="Period"
              />
            </div>
            <div className="text-center p-3 bg-white rounded border border-orange-200">
              <div className="text-xs font-semibold text-orange-700 mb-1">Intt. To Pay</div>
              <Input
                value={inttToPay}
                onChange={(e) => setInttToPay(e.target.value)}
                className="text-center font-bold text-orange-600 rounded"
                placeholder="Interest"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
            <div className="text-center p-3 bg-white rounded border border-orange-200">
              <div className="text-xs font-semibold text-orange-700 mb-1">Calculated Intt.</div>
              <Input
                value={calculatedIntt}
                onChange={(e) => setCalculatedIntt(e.target.value)}
                className="text-center font-bold text-orange-600 rounded"
                placeholder="Calculated"
              />
            </div>
          </div>
        </div>

        {/* FD Entries Table */}
        <div className="bg-white rounded border border-slate-200 overflow-hidden mb-3 shadow-sm">
          <Table
            columns={columns}
            dataSource={data}
            pagination={false}
            className="fd-table"
            scroll={{ x: 'max-content' }}
            locale={{
              emptyText: (
                <div className="py-8 text-center">
                  <BankOutlined className="text-3xl text-gray-300 mb-3" />
                  <p className="text-gray-500 text-base">No FD entries found</p>
                </div>
              ),
            }}
          />
        </div>

        {/* Bottom Section - Narration & Total */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {/* Narration */}
          <div className="bg-slate-50 p-3 rounded border border-slate-200 shadow-sm">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-gray-700">Narration</label>
              <TextArea
                value={narration}
                onChange={(e) => setNarration(e.target.value)}
                className="rounded"
                rows={3}
                placeholder="Enter narration details..."
              />
            </div>
          </div>

          {/* Total Amount */}
          <div className="bg-green-50 p-3 rounded border border-green-200 flex items-center justify-center shadow-sm">
            <div className="text-center">
              <div className="text-base font-semibold text-green-700 mb-2 flex items-center justify-center">
                Total Amount
                <span className="text-blue-500 ml-1 text-lg">*</span>
              </div>
              <div className="text-2xl font-bold text-green-600 bg-white px-4 py-2 rounded border border-green-300">
                ₹{inttToPay || '0.00'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Controls */}
      <div className="p-3 border-t bg-slate-100 flex justify-end gap-2">
        <Button onClick={handlePrint}>Print</Button>
        <Button type="primary" onClick={handleSave}>Save</Button>
      </div>

      <Modal
        open={showLookupModal}
        onCancel={() => setShowLookupModal(false)}
        footer={null}
        width={900}
        destroyOnClose
      >
        <MemberLookup
          isModal={true}
          onClose={() => setShowLookupModal(false)}
          onSelect={handleMemberSelect}
        />
      </Modal>

      <style dangerouslySetInnerHTML={{
        __html: `
        .fd-table .ant-table-thead > tr > th {
          background: #f0fdf4 !important;
          color: #166534 !important;
          font-weight: 600 !important;
          border-bottom: 2px solid #bbf7d0 !important;
        }
        
        .fd-table .ant-table-tbody > tr:hover > td {
          background: #f0fdf4 !important;
        }
        
        .fd-table .ant-table-tbody > tr > td {
          border-bottom: 1px solid #e5e7eb !important;
          padding: 8px 12px !important;
        }
        `
      }} />
    </div>
  );
};

export default FDInterestVoucherPosting;
