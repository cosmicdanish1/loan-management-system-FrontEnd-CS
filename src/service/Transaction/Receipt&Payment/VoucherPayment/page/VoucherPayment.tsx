import { useState, useEffect } from 'react';
import { Input, Select, Radio, DatePicker, Table, Button, Modal } from 'antd';
import { CalendarOutlined, DollarOutlined, CheckCircleOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

const { Option } = Select;

interface PaymentEntry {
  key: string;
  code: string;
  name: string;
  amount: number;
}

interface PendingVoucher {
  id: number;
  voucherNo: string;
  loanCaseNo: string;
  memberNo: string;
  memberName: string;
  loanType: string;
  amount: number;
  paymentMode: string;
  chequeNo?: string;
  bankName?: string;
  chequeDate?: string;
  narration: string;
  createdDate: string;
  createdBy: string;
}

const VoucherPayment: React.FC = () => {
  const [voucherNo, setVoucherNo] = useState('');
  const [memberNo, setMemberNo] = useState('');
  const [subDivision, setSubDivision] = useState('');
  const [paymentType, setPaymentType] = useState('payment');
  const [paymentMode, setPaymentMode] = useState('cash');
  const [chequeDate, setChequeDate] = useState(dayjs('2015-04-01'));
  const [chequeNo, setChequeNo] = useState('');
  const [bankName, setBankName] = useState('');
  const [actualAmount] = useState(0);
  const [bankBalance] = useState(0);

  // Pass Transaction functionality
  const [pendingVouchers, setPendingVouchers] = useState<PendingVoucher[]>([]);
  const [isLoadingVouchers, setIsLoadingVouchers] = useState(false);
  const [selectedVoucher, setSelectedVoucher] = useState<PendingVoucher | null>(null);
  const [isPassModalOpen, setIsPassModalOpen] = useState(false);

  // Fetch pending vouchers on component mount
  useEffect(() => {
    fetchPendingVouchers();
  }, []);

  const fetchPendingVouchers = async () => {
    setIsLoadingVouchers(true);
    try {
      console.log('📋 Fetching pending vouchers for Pass Transaction...');
      const response = await fetch('http://localhost:3000/api/v1/members/vouchers/pending');
      if (response.ok) {
        const vouchers = await response.json();
        setPendingVouchers(vouchers);
        console.log(`✅ Fetched ${vouchers.length} pending vouchers`);
      } else {
        console.error('Failed to fetch pending vouchers');
        setPendingVouchers([]);
      }
    } catch (error) {
      console.error('Error fetching pending vouchers:', error);
      setPendingVouchers([]);
    } finally {
      setIsLoadingVouchers(false);
    }
  };

  const handlePassTransaction = async (voucher: PendingVoucher) => {
    setSelectedVoucher(voucher);
    setIsPassModalOpen(true);
  };

  const confirmPassTransaction = async () => {
    if (!selectedVoucher) return;

    try {
      console.log(`🔒 Posting transaction for voucher: ${selectedVoucher.voucherNo}`);
      
      const response = await fetch(`http://localhost:3000/api/v1/members/vouchers/pass/${selectedVoucher.voucherNo}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ postedBy: 'admin' })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to post transaction: ${response.status} - ${errorText}`);
      }

      const result = await response.json();
      console.log('✅ Transaction posted successfully:', result);

      // Show success message
      alert(
        `✅ Transaction Posted Successfully!\n\n` +
        `🔒 LOAN IS NOW ACTIVE AND LOCKED\n\n` +
        `📋 Loan Case: ${result.loanCaseNo}\n` +
        `🧾 Voucher: ${result.voucherNo}\n` +
        `👤 Member: ${result.memberName}\n` +
        `💰 Amount: ₹${result.amount.toLocaleString('en-IN')}\n` +
        `📅 Posted Date: ${new Date(result.postedDate).toLocaleString()}\n\n` +
        `⚠️ This action is IRREVERSIBLE\n` +
        `✅ Loan is now active in the system\n` +
        `✅ Financial entries posted to ledger\n` +
        `✅ Cash book updated`
      );

      // Close modal and refresh vouchers
      setIsPassModalOpen(false);
      setSelectedVoucher(null);
      fetchPendingVouchers();

    } catch (error: any) {
      console.error('❌ Error posting transaction:', error);
      alert(`❌ Failed to post transaction.\n\nError: ${error.message}`);
    }
  };

  // Voucher table columns
  const voucherColumns = [
    {
      title: 'Voucher No',
      dataIndex: 'voucherNo',
      key: 'voucherNo',
      width: '12%',
      className: 'bg-blue-50 font-medium text-blue-800',
    },
    {
      title: 'Loan Case',
      dataIndex: 'loanCaseNo',
      key: 'loanCaseNo',
      width: '12%',
      className: 'bg-blue-50 font-medium text-blue-800',
    },
    {
      title: 'Member',
      dataIndex: 'memberName',
      key: 'memberName',
      width: '20%',
      className: 'bg-blue-50 font-medium text-blue-800',
    },
    {
      title: 'Loan Type',
      dataIndex: 'loanType',
      key: 'loanType',
      width: '10%',
      className: 'bg-blue-50 font-medium text-blue-800',
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      width: '12%',
      className: 'bg-blue-50 font-medium text-blue-800',
      render: (amount: number) => `₹${amount.toLocaleString('en-IN')}`,
    },
    {
      title: 'Payment Mode',
      dataIndex: 'paymentMode',
      key: 'paymentMode',
      width: '10%',
      className: 'bg-blue-50 font-medium text-blue-800',
    },
    {
      title: 'Created Date',
      dataIndex: 'createdDate',
      key: 'createdDate',
      width: '12%',
      className: 'bg-blue-50 font-medium text-blue-800',
      render: (date: string) => new Date(date).toLocaleDateString(),
    },
    {
      title: 'Action',
      key: 'action',
      width: '12%',
      className: 'bg-blue-50 font-medium text-blue-800',
      render: (_: any, record: PendingVoucher) => (
        <Button
          type="primary"
          size="small"
          icon={<CheckCircleOutlined />}
          onClick={() => handlePassTransaction(record)}
          className="bg-green-600 hover:bg-green-700 border-green-600"
        >
          Pass
        </Button>
      ),
    },
  ];

  const columns = [
    {
      title: 'Code',
      dataIndex: 'code',
      key: 'code',
      width: '20%',
      className: 'bg-purple-50 font-medium text-purple-800',
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      width: '60%',
      className: 'bg-purple-50 font-medium text-purple-800',
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      width: '20%',
      className: 'bg-purple-50 font-medium text-purple-800',
      render: (amount: number) => `₹${amount.toFixed(2)}`,
    },
  ];

  const data: PaymentEntry[] = [];

  return (
    <div className="h-screen flex flex-col overflow-auto bg-white">
      {/* Content Area */}
      <div className="flex-1 p-3 overflow-auto">
        
        {/* Pass Transaction Section (Step 4) */}
        <div className="mb-6 p-4 bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-bold text-green-800 flex items-center gap-2">
              <CheckCircleOutlined className="text-green-600" />
              Pass Transaction - Final Posting (Step 4)
            </h2>
            <Button
              onClick={fetchPendingVouchers}
              loading={isLoadingVouchers}
              className="bg-blue-600 hover:bg-blue-700 border-blue-600 text-white"
            >
              🔄 Refresh
            </Button>
          </div>
          
          <p className="text-sm text-green-700 mb-3">
            ⚠️ <strong>IRREVERSIBLE ACTION:</strong> Posting vouchers will move them to permanent ledger and activate loans.
          </p>

          {/* Pending Vouchers Table */}
          <div className="bg-white rounded border border-green-200 overflow-hidden">
            <Table
              columns={voucherColumns}
              dataSource={pendingVouchers}
              loading={isLoadingVouchers}
              pagination={false}
              size="small"
              scroll={{ x: 'max-content' }}
              locale={{
                emptyText: (
                  <div className="py-8 text-center">
                    <div className="bg-green-50 p-3 rounded-full inline-block mb-2">
                      <CheckCircleOutlined className="text-2xl text-green-500" />
                    </div>
                    <p className="text-green-600 text-base">No pending vouchers</p>
                    <p className="text-green-500 text-xs">All vouchers have been posted to ledger</p>
                  </div>
                ),
              }}
            />
          </div>
        </div>

        {/* Original Voucher Payment Section */}
        <div className="border-t border-gray-300 pt-4">
          <h3 className="text-md font-semibold text-gray-700 mb-3">Manual Voucher Payment</h3>
        
        {/* Top Row - Voucher No & Trans Date */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3 mb-3 pb-3 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <label className="text-xs font-semibold text-purple-700 min-w-fit">
              Voucher No.
            </label>
            <Select
              value={voucherNo}
              onChange={setVoucherNo}
              className="w-48 min-w-[200px]"
              placeholder="Select Voucher"
            >
              <Option value="V001">V001</Option>
              <Option value="V002">V002</Option>
              <Option value="V003">V003</Option>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <CalendarOutlined className="text-purple-600 text-sm" />
            <span className="text-xs font-semibold text-purple-700">
              Trans Date
            </span>
            <span className="text-sm font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded">
              01-Apr-2015
            </span>
          </div>
        </div>

        {/* Payment Type Radio Buttons */}
        <div className="mb-3 p-3 bg-slate-50 border border-slate-200 rounded shadow-sm">
          <Radio.Group
            value={paymentType}
            onChange={(e) => setPaymentType(e.target.value)}
            className="w-full"
          >
            <div className="flex flex-col sm:flex-row gap-3">
              <Radio
                value="payment"
                className="text-sm font-medium text-purple-700"
              >
                <span className="ml-2 text-purple-700 font-medium">Payment</span>
              </Radio>
              <Radio
                value="general"
                className="text-sm font-medium text-purple-700"
              >
                <span className="ml-2 text-purple-700 font-medium">General Payment</span>
              </Radio>
            </div>
          </Radio.Group>
        </div>

        {/* Member Details Section */}
        <div className="bg-slate-50 p-3 rounded border border-slate-200 mb-3 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {/* Member No */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-purple-700 flex items-center">
                Member No.
                <span className="text-red-500 ml-1 text-sm">*</span>
              </label>
              <Input
                value={memberNo}
                onChange={(e) => setMemberNo(e.target.value)}
                className="rounded"
                placeholder="Enter member number"
              />
            </div>

            {/* Sub Division */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-purple-700 flex items-center">
                Sub Division
                <span className="text-red-500 ml-1 text-sm">*</span>
              </label>
              <Input
                value={subDivision}
                onChange={(e) => setSubDivision(e.target.value)}
                className="rounded"
                placeholder="Enter sub division"
              />
            </div>
          </div>
        </div>

        {/* Mode of Payment Section */}
        <div className="bg-slate-50 p-3 rounded border border-slate-200 mb-3 shadow-sm">
          <h3 className="text-sm font-bold text-purple-700 mb-3 border-b border-slate-200 pb-2">
            Mode Of Payment
          </h3>

          {/* Payment Mode Radio & Amount Display */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-3">
            <div className="space-y-3">
              <Radio.Group
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value)}
                className="flex flex-col gap-2"
              >
                <Radio value="cash" className="text-sm font-medium text-purple-700">
                  <span className="ml-2">CASH</span>
                </Radio>
                <Radio value="bank" className="text-sm font-medium text-purple-700">
                  <span className="ml-2">BANK</span>
                </Radio>
              </Radio.Group>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="text-center p-3 bg-white rounded border border-blue-200 shadow-sm">
                <div className="text-xs font-semibold text-blue-700 mb-1">Actual Amount</div>
                <div className="text-lg font-bold text-blue-600">{actualAmount}</div>
              </div>
              <div className="text-center p-3 bg-white rounded border border-green-200 shadow-sm">
                <div className="text-xs font-semibold text-green-700 mb-1">Bank Bal</div>
                <div className="text-lg font-bold text-green-600">{bankBalance}</div>
              </div>
            </div>
          </div>

          {/* Cheque Details */}
          <div className="bg-white p-3 rounded border border-gray-200 shadow-sm">
            <h4 className="text-xs font-semibold text-gray-700 mb-3 border-b border-gray-200 pb-2">
              Cheque Details
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-700">Date</label>
                <DatePicker
                  value={chequeDate}
                  onChange={(date) => setChequeDate(date)}
                  className="w-full rounded"
                  format="DD-MMM-YYYY"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-700">Cheque No</label>
                <Input
                  value={chequeNo}
                  onChange={(e) => setChequeNo(e.target.value)}
                  className="rounded"
                  placeholder="Enter cheque number"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-700">Bank</label>
                <Select
                  value={bankName}
                  onChange={setBankName}
                  className="w-full"
                  placeholder="Select Bank"
                >
                  <Option value="sbi">State Bank of India</Option>
                  <Option value="hdfc">HDFC Bank</Option>
                  <Option value="icici">ICICI Bank</Option>
                </Select>
              </div>
            </div>
          </div>
        </div>

        {/* Payment Entries Table */}
        <div className="bg-white rounded border border-gray-200 overflow-hidden shadow-sm">
          <Table
            columns={columns}
            dataSource={data}
            pagination={false}
            className="voucher-payment-table"
            size="small"
            scroll={{ x: 'max-content' }}
            locale={{
              emptyText: (
                <div className="py-10 text-center">
                  <DollarOutlined className="text-3xl text-gray-300 mb-3" />
                  <p className="text-gray-500 text-sm">No payment entries added yet</p>
                  <p className="text-gray-400 text-xs">Add payment details to see them here</p>
                </div>
              ),
            }}
          />
        </div>

        {/* Status Bar */}
        <div className="mt-3 p-3 bg-slate-50 border border-slate-200 rounded shadow-sm">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-2">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="text-gray-600">
                Voucher: <span className="font-semibold text-gray-800">
                  {voucherNo || 'Not Selected'}
                </span>
              </span>
              <span className="text-gray-400 hidden sm:inline">|</span>
              <span className="text-gray-600">
                Member: <span className="font-semibold text-gray-800">
                  {memberNo || 'Not Entered'}
                </span>
              </span>
              <span className="text-gray-400 hidden sm:inline">|</span>
              <span className="text-gray-600">
                Mode: <span className="font-semibold text-gray-800 capitalize">
                  {paymentMode}
                </span>
              </span>
            </div>
            <div className="text-gray-500 text-xs">
              Voucher Payment Transaction System
            </div>
          </div>
        </div>
      </div>

      {/* Pass Transaction Confirmation Modal */}
      <Modal
        title={
          <span className="text-red-600 font-bold flex items-center gap-2">
            ⚠️ CONFIRM PASS TRANSACTION - IRREVERSIBLE
          </span>
        }
        open={isPassModalOpen}
        onCancel={() => setIsPassModalOpen(false)}
        footer={null}
        width={600}
        centered
        maskClosable={false}
      >
        {selectedVoucher && (
          <div className="space-y-4">
            <div className="bg-red-50 border border-red-200 rounded p-3">
              <p className="text-red-800 font-medium text-sm">
                🔒 <strong>WARNING:</strong> This action is IRREVERSIBLE and will:
              </p>
              <ul className="text-red-700 text-xs mt-2 ml-4 space-y-1">
                <li>• Move voucher to permanent ledger</li>
                <li>• Create debit/credit entries</li>
                <li>• Update cash book</li>
                <li>• Activate loan in loan_master</li>
                <li>• Lock all loan details permanently</li>
              </ul>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded p-3">
              <h4 className="font-semibold text-blue-800 mb-2">Voucher Details:</h4>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div><strong>Voucher No:</strong> {selectedVoucher.voucherNo}</div>
                <div><strong>Loan Case:</strong> {selectedVoucher.loanCaseNo}</div>
                <div><strong>Member:</strong> {selectedVoucher.memberName}</div>
                <div><strong>Amount:</strong> ₹{selectedVoucher.amount.toLocaleString('en-IN')}</div>
                <div><strong>Payment Mode:</strong> {selectedVoucher.paymentMode}</div>
                <div><strong>Loan Type:</strong> {selectedVoucher.loanType}</div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button
                onClick={() => setIsPassModalOpen(false)}
                className="px-6"
              >
                Cancel
              </Button>
              <Button
                type="primary"
                danger
                onClick={confirmPassTransaction}
                className="px-6 bg-red-600 hover:bg-red-700 border-red-600"
              >
                🔒 CONFIRM PASS TRANSACTION
              </Button>
            </div>
          </div>
        )}
      </Modal>
      </div>
    </div>
  );
};

export default VoucherPayment;
