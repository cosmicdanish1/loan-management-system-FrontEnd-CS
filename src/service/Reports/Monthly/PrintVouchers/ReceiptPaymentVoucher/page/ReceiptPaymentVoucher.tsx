import React, { useState } from 'react';
import { DatePicker, Select, Input, Card, Row, Col, Typography, Table, Button } from 'antd';
import { CalendarOutlined, FileTextOutlined, UserOutlined, BankOutlined, DollarOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';

const { Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

interface VoucherEntry {
  key: string;
  srnc: number;
  head: string;
  description: string;
  payment: number;
  receipt: number;
}

const ReceiptPaymentVoucher: React.FC = () => {
  const [date, setDate] = useState<Dayjs | null>(dayjs('2015-04-01'));
  const [voucherNo, setVoucherNo] = useState<string>('');
  const [vchrType, setVchrType] = useState<string>('');
  const [mode, setMode] = useState<string>('');
  const [memberNo, setMemberNo] = useState<string>('');
  const [narration, setNarration] = useState<string>('');
  const [chequeNo, setChequeNo] = useState<string>('');
  const [bank, setBank] = useState<string>('');
  const [chequeDate, setChequeDate] = useState<Dayjs | null>(null);
  const [totalAmount, setTotalAmount] = useState<string>('');

  const [entries, setEntries] = useState<VoucherEntry[]>([
    {
      key: '1',
      srnc: 1,
      head: '',
      description: '',
      payment: 0,
      receipt: 0,
    }
  ]);

  const voucherTypes = ['Receipt', 'Payment', 'Journal', 'Contra'];
  const modes = ['Cash', 'Cheque', 'Bank Transfer', 'Online'];
  const banks = ['SBI', 'HDFC', 'ICICI', 'Axis Bank', 'PNB', 'BOI'];

  const columns = [
    {
      title: 'Srnc',
      dataIndex: 'srnc',
      key: 'srnc',
      width: 60,
      align: 'center' as const,
    },
    {
      title: 'Head',
      dataIndex: 'head',
      key: 'head',
      width: 150,
      render: (text: string, record: VoucherEntry) => (
        <Input
          value={text}
          onChange={(e) => updateEntry(record.key, 'head', e.target.value)}
          placeholder="Enter head"
          size="small"
          className="border-0 shadow-none"
        />
      ),
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      render: (text: string, record: VoucherEntry) => (
        <Input
          value={text}
          onChange={(e) => updateEntry(record.key, 'description', e.target.value)}
          placeholder="Enter description"
          size="small"
          className="border-0 shadow-none"
        />
      ),
    },
    {
      title: 'Payment',
      dataIndex: 'payment',
      key: 'payment',
      width: 120,
      align: 'right' as const,
      render: (value: number, record: VoucherEntry) => (
        <Input
          type="number"
          value={value || ''}
          onChange={(e) => updateEntry(record.key, 'payment', parseFloat(e.target.value) || 0)}
          placeholder="0.00"
          size="small"
          className="border-0 shadow-none text-right"
        />
      ),
    },
    {
      title: 'Receipt',
      dataIndex: 'receipt',
      key: 'receipt',
      width: 120,
      align: 'right' as const,
      render: (value: number, record: VoucherEntry) => (
        <Input
          type="number"
          value={value || ''}
          onChange={(e) => updateEntry(record.key, 'receipt', parseFloat(e.target.value) || 0)}
          placeholder="0.00"
          size="small"
          className="border-0 shadow-none text-right"
        />
      ),
    },
  ];

  const updateEntry = (key: string, field: string, value: any) => {
    setEntries(prev => prev.map(entry =>
      entry.key === key ? { ...entry, [field]: value } : entry
    ));
  };

  const addEntry = () => {
    const newEntry: VoucherEntry = {
      key: (entries.length + 1).toString(),
      srnc: entries.length + 1,
      head: '',
      description: '',
      payment: 0,
      receipt: 0,
    };
    setEntries(prev => [...prev, newEntry]);
  };

  return (
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
      <div className="max-w-6xl mx-auto w-full">
        {/* Form Section */}
        <Card className="mb-3 shadow-sm">
          <div className="space-y-3">
            {/* First Row - Date and Voucher No */}
            <Row gutter={[12, 12]} align="middle">
              <Col xs={24} sm={12} md={6}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    <CalendarOutlined className="mr-2 text-blue-600" />
                    Date
                  </label>
                  <DatePicker
                    value={date}
                    onChange={setDate}
                    className="w-full"
                    format="DD-MMM-YYYY"
                    placeholder="Select date"
                  />
                </div>
              </Col>

              <Col xs={24} sm={12} md={6}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    <FileTextOutlined className="mr-2 text-blue-600" />
                    Voucher No.
                  </label>
                  <Select
                    value={voucherNo}
                    onChange={setVoucherNo}
                    className="w-full"
                    placeholder="Select voucher number"
                    showSearch
                  >
                    <Option value="V001">V001</Option>
                    <Option value="V002">V002</Option>
                    <Option value="V003">V003</Option>
                  </Select>
                </div>
              </Col>
            </Row>

            {/* Second Row - Vchr Type and Mode */}
            <Row gutter={[12, 12]} align="middle">
              <Col xs={24} sm={12} md={6}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Vchr Type *
                  </label>
                  <Select
                    value={vchrType}
                    onChange={setVchrType}
                    className="w-full"
                    placeholder="Select type"
                  >
                    {voucherTypes.map(type => (
                      <Option key={type} value={type}>{type}</Option>
                    ))}
                  </Select>
                </div>
              </Col>

              <Col xs={24} sm={12} md={6}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Mode *
                  </label>
                  <Select
                    value={mode}
                    onChange={setMode}
                    className="w-full"
                    placeholder="Select mode"
                  >
                    {modes.map(modeOption => (
                      <Option key={modeOption} value={modeOption}>{modeOption}</Option>
                    ))}
                  </Select>
                </div>
              </Col>
            </Row>

            {/* Third Row - Member No and Narration */}
            <Row gutter={[12, 12]} align="middle">
              <Col xs={24} sm={12} md={6}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    <UserOutlined className="mr-2 text-blue-600" />
                    Member No. *
                  </label>
                  <Input
                    value={memberNo}
                    onChange={(e) => setMemberNo(e.target.value)}
                    placeholder="Enter member number"
                  />
                </div>
              </Col>

              <Col xs={24} sm={12} md={12}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Narration *
                  </label>
                  <TextArea
                    value={narration}
                    onChange={(e) => setNarration(e.target.value)}
                    placeholder="Enter narration"
                    rows={2}
                  />
                </div>
              </Col>
            </Row>

            {/* Fourth Row - Cheque Details */}
            <Row gutter={[12, 12]} align="middle">
              <Col xs={24} sm={8} md={4}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Cheque No *
                  </label>
                  <Input
                    value={chequeNo}
                    onChange={(e) => setChequeNo(e.target.value)}
                    placeholder="Enter cheque no"
                  />
                </div>
              </Col>

              <Col xs={24} sm={8} md={4}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    <BankOutlined className="mr-2 text-blue-600" />
                    Bank *
                  </label>
                  <Select
                    value={bank}
                    onChange={setBank}
                    className="w-full"
                    placeholder="Select bank"
                  >
                    {banks.map(bankOption => (
                      <Option key={bankOption} value={bankOption}>{bankOption}</Option>
                    ))}
                  </Select>
                </div>
              </Col>

              <Col xs={24} sm={8} md={4}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Cheque Date *
                  </label>
                  <DatePicker
                    value={chequeDate}
                    onChange={setChequeDate}
                    className="w-full"
                    format="DD-MMM-YYYY"
                    placeholder="Select date"
                  />
                </div>
              </Col>

              <Col xs={24} sm={12} md={6}>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    <DollarOutlined className="mr-2 text-blue-600" />
                    Total Amount *
                  </label>
                  <Input
                    value={totalAmount}
                    onChange={(e) => setTotalAmount(e.target.value)}
                    placeholder="Enter total amount"
                    prefix="₹"
                  />
                </div>
              </Col>
            </Row>
          </div>
        </Card>

        {/* Table Section */}
        <Card className="shadow">
          <div className="mb-3 flex justify-between items-center">
            <Text className="text-slate-700 font-semibold text-sm">Voucher Entries</Text>
            <Button
              type="primary"
              onClick={addEntry}
              size="small"
              className="shadow-sm"
            >
              Add Entry
            </Button>
          </div>

          <div className="overflow-x-auto">
            <Table
              columns={columns}
              dataSource={entries}
              pagination={false}
              scroll={{ x: 800 }}
              bordered
              size="small"
            />
          </div>
        </Card>
      </div>
    </div>
  );
};

export default ReceiptPaymentVoucher;
