import React, { useState } from 'react';
import { DatePicker, Select, Input, Card, Row, Col, Typography, Table } from 'antd';
import { CalendarOutlined, FileTextOutlined, BankOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';

const { Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

interface VoucherEntry {
  key: string;
  mbNo: string;
  name: string;
  code: string;
  accountName: string;
  debit: number;
  credit: number;
}

const JournalTransferVoucher: React.FC = () => {
  const [selectDate, setSelectDate] = useState<Dayjs | null>(dayjs('2015-04-01'));
  const [selectVoucher, setSelectVoucher] = useState<string>('');
  const [voucherNo, setVoucherNo] = useState<string>('');
  const [narration, setNarration] = useState<string>('');
  const [chequeNo, setChequeNo] = useState<string>('');

  const [entries, setEntries] = useState<VoucherEntry[]>([]);

  const voucherOptions = ['JV001', 'JV002', 'JV003', 'TV001', 'TV002', 'TV003'];

  const columns = [
    {
      title: 'MBNO.',
      dataIndex: 'mbNo',
      key: 'mbNo',
      width: 100,
      render: (text: string, record: VoucherEntry) => (
        <Input
          value={text}
          onChange={(e) => updateEntry(record.key, 'mbNo', e.target.value)}
          placeholder="Member No"
          size="small"
          className="border-0 shadow-none"
        />
      ),
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      width: 150,
      render: (text: string, record: VoucherEntry) => (
        <Input
          value={text}
          onChange={(e) => updateEntry(record.key, 'name', e.target.value)}
          placeholder="Member Name"
          size="small"
          className="border-0 shadow-none"
        />
      ),
    },
    {
      title: 'Code',
      dataIndex: 'code',
      key: 'code',
      width: 100,
      render: (text: string, record: VoucherEntry) => (
        <Input
          value={text}
          onChange={(e) => updateEntry(record.key, 'code', e.target.value)}
          placeholder="Code"
          size="small"
          className="border-0 shadow-none"
        />
      ),
    },
    {
      title: 'Name',
      dataIndex: 'accountName',
      key: 'accountName',
      width: 150,
      render: (text: string, record: VoucherEntry) => (
        <Input
          value={text}
          onChange={(e) => updateEntry(record.key, 'accountName', e.target.value)}
          placeholder="Account Name"
          size="small"
          className="border-0 shadow-none"
        />
      ),
    },
    {
      title: 'Debit',
      dataIndex: 'debit',
      key: 'debit',
      width: 120,
      align: 'right' as const,
      render: (value: number, record: VoucherEntry) => (
        <Input
          type="number"
          value={value || ''}
          onChange={(e) => updateEntry(record.key, 'debit', parseFloat(e.target.value) || 0)}
          placeholder="0.00"
          size="small"
          className="border-0 shadow-none text-right"
        />
      ),
    },
    {
      title: 'Credit',
      dataIndex: 'credit',
      key: 'credit',
      width: 120,
      align: 'right' as const,
      render: (value: number, record: VoucherEntry) => (
        <Input
          type="number"
          value={value || ''}
          onChange={(e) => updateEntry(record.key, 'credit', parseFloat(e.target.value) || 0)}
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

  return (
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
      <div className="max-w-6xl mx-auto w-full">
        {/* Control Panel */}
        <Card className="mb-3 shadow-sm">
          <Row gutter={[12, 12]} align="middle">
            {/* Select Date */}
            <Col xs={24} sm={12} md={6}>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">
                  <CalendarOutlined className="mr-2 text-blue-600" />
                  Select Date
                </label>
                <DatePicker
                  value={selectDate}
                  onChange={setSelectDate}
                  className="w-full"
                  format="DD-MMM-YYYY"
                  placeholder="Select date"
                />
              </div>
            </Col>

            {/* Select Voucher */}
            <Col xs={24} sm={12} md={6}>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">
                  <FileTextOutlined className="mr-2 text-blue-600" />
                  Select Voucher
                </label>
                <Select
                  value={selectVoucher}
                  onChange={setSelectVoucher}
                  className="w-full"
                  placeholder="Select voucher"
                  showSearch
                >
                  {voucherOptions.map(voucher => (
                    <Option key={voucher} value={voucher}>{voucher}</Option>
                  ))}
                </Select>
              </div>
            </Col>
          </Row>
        </Card>

        {/* Voucher Number Section */}
        <Card className="mb-3 shadow-sm">
          <Row gutter={[12, 12]} align="middle">
            <Col xs={24} sm={12} md={6}>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">
                  Voucher No. *
                </label>
                <Input
                  value={voucherNo}
                  onChange={(e) => setVoucherNo(e.target.value)}
                  placeholder="Enter voucher number"
                />
              </div>
            </Col>

            {/* Debit and Credit Headers */}
            <Col xs={24} sm={12} md={12} className="flex justify-end">
              <div className="flex gap-4">
                <div className="text-center">
                  <span className="text-base font-bold text-red-600">Debit</span>
                </div>
                <div className="text-center">
                  <span className="text-base font-bold text-green-600">Credit</span>
                </div>
              </div>
            </Col>
          </Row>
        </Card>

        {/* Table Section */}
        <Card className="mb-3 shadow">
          <div className="overflow-x-auto">
            <Table
              columns={columns}
              dataSource={entries}
              pagination={false}
              scroll={{ x: 800 }}
              bordered
              size="small"
              locale={{
                emptyText: (
                  <div className="py-12 text-center">
                    <div className="space-y-3">
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
                        <FileTextOutlined className="text-xl text-blue-600" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-sm font-semibold text-slate-700">
                          No Transfer Entries
                        </h3>
                        <p className="text-xs text-slate-500 max-w-md mx-auto">
                          Select a date and voucher to load transfer entries.
                          Voucher details will appear here when available.
                        </p>
                      </div>
                    </div>
                  </div>
                )
              }}
            />
          </div>
        </Card>

        {/* Bottom Section - Narration and Cheque No */}
        <Card className="shadow-sm">
          <Row gutter={[12, 12]} align="top">
            {/* Narration */}
            <Col xs={24} sm={16} md={16}>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">
                  <FileTextOutlined className="mr-2 text-blue-600" />
                  Narration
                </label>
                <TextArea
                  value={narration}
                  onChange={(e) => setNarration(e.target.value)}
                  placeholder="Enter narration details"
                  rows={3}
                />
              </div>
            </Col>

            {/* Cheque No */}
            <Col xs={24} sm={8} md={8}>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">
                  <BankOutlined className="mr-2 text-blue-600" />
                  Cheque No.
                </label>
                <Input
                  value={chequeNo}
                  onChange={(e) => setChequeNo(e.target.value)}
                  placeholder="Enter cheque number"
                />
              </div>
            </Col>
          </Row>
        </Card>
      </div>
    </div>
  );
};

export default JournalTransferVoucher;