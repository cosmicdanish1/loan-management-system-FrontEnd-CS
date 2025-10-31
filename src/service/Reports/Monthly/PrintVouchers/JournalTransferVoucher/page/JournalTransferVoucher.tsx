import React, { useState } from 'react';
import { DatePicker, Select, Input, Card, Row, Col, Typography, Table } from 'antd';
import { CalendarOutlined, FileTextOutlined, UserOutlined, BankOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';

const { Title } = Typography;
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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Main Container Card */}
        <Card 
          className="shadow-xl border-0 rounded-2xl overflow-hidden"
          bodyStyle={{ padding: 0 }}
        >
          {/* Header Section */}
          <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-6 py-4">
            <Title level={3} className="text-white mb-0 font-semibold">
              Search Transfer Voucher
            </Title>
          </div>

          {/* Control Panel */}
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-6 py-5 border-b border-gray-200">
            <Row gutter={[24, 16]} align="middle">
              {/* Select Date */}
              <Col xs={24} sm={12} md={6}>
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    <CalendarOutlined className="mr-2 text-blue-600" />
                    Select Date
                  </label>
                  <DatePicker
                    value={selectDate}
                    onChange={setSelectDate}
                    className="w-full modern-date-picker"
                    size="large"
                    format="DD-MMM-YYYY"
                    placeholder="Select date"
                    suffixIcon={<CalendarOutlined className="text-blue-500" />}
                  />
                </div>
              </Col>

              {/* Select Voucher */}
              <Col xs={24} sm={12} md={6}>
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    <FileTextOutlined className="mr-2 text-blue-600" />
                    Select Voucher
                  </label>
                  <Select
                    value={selectVoucher}
                    onChange={setSelectVoucher}
                    className="w-full modern-select"
                    size="large"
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
          </div>

          {/* Voucher Number Section */}
          <div className="px-6 py-4 bg-white border-b border-gray-200">
            <Row gutter={[24, 16]} align="middle">
              <Col xs={24} sm={12} md={6}>
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    Voucher No. *
                  </label>
                  <Input
                    value={voucherNo}
                    onChange={(e) => setVoucherNo(e.target.value)}
                    placeholder="Enter voucher number"
                    size="large"
                    className="modern-input"
                  />
                </div>
              </Col>
              
              {/* Debit and Credit Headers */}
              <Col xs={24} sm={12} md={12} className="flex justify-end">
                <div className="flex space-x-8">
                  <div className="text-center">
                    <span className="text-lg font-bold text-red-600">Debit</span>
                  </div>
                  <div className="text-center">
                    <span className="text-lg font-bold text-green-600">Credit</span>
                  </div>
                </div>
              </Col>
            </Row>
          </div>

          {/* Table Section */}
          <div className="p-6 bg-white">
            <div className="overflow-x-auto">
              <Table
                columns={columns}
                dataSource={entries}
                pagination={false}
                className="modern-transfer-table"
                scroll={{ x: 800 }}
                bordered
                size="middle"
                locale={{
                  emptyText: (
                    <div className="py-16 text-center">
                      <div className="space-y-4">
                        <div className="w-16 h-16 bg-gradient-to-r from-blue-100 to-indigo-100 rounded-full flex items-center justify-center mx-auto">
                          <FileTextOutlined className="text-2xl text-blue-600" />
                        </div>
                        <div className="space-y-2">
                          <h3 className="text-lg font-semibold text-gray-700">
                            No Transfer Entries
                          </h3>
                          <p className="text-gray-500 max-w-md mx-auto">
                            Select a date and voucher to load transfer entries. 
                            Voucher details will appear here when available.
                          </p>
                        </div>
                        <div className="pt-2">
                          <div className="inline-flex items-center space-x-2 text-sm text-gray-600 bg-blue-50 px-4 py-2 rounded-lg">
                            <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                            <span>Ready to load voucher data</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                }}
                rowClassName="hover:bg-blue-50 transition-colors duration-200"
              />
            </div>
          </div>

          {/* Bottom Section - Narration and Cheque No */}
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-6 py-5 border-t border-gray-200">
            <Row gutter={[24, 16]} align="top">
              {/* Narration */}
              <Col xs={24} sm={16} md={16}>
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    <FileTextOutlined className="mr-2 text-blue-600" />
                    Narration
                  </label>
                  <TextArea
                    value={narration}
                    onChange={(e) => setNarration(e.target.value)}
                    placeholder="Enter narration details"
                    rows={3}
                    className="modern-input"
                  />
                </div>
              </Col>

              {/* Cheque No */}
              <Col xs={24} sm={8} md={8}>
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    <BankOutlined className="mr-2 text-blue-600" />
                    Cheque No.
                  </label>
                  <Input
                    value={chequeNo}
                    onChange={(e) => setChequeNo(e.target.value)}
                    placeholder="Enter cheque number"
                    size="large"
                    className="modern-input"
                  />
                </div>
              </Col>
            </Row>
          </div>
        </Card>
      </div>

      {/* Custom Styles */}
      <style dangerouslySetInnerHTML={{
        __html: `
        .modern-transfer-table .ant-table-thead > tr > th {
          background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%);
          color: white;
          font-weight: 700;
          text-align: center;
          border: 1px solid #b91c1c;
          padding: 12px 8px;
          font-size: 13px;
          letter-spacing: 0.5px;
        }
        
        .modern-transfer-table .ant-table-tbody > tr > td {
          padding: 8px;
          border: 1px solid #e5e7eb;
          background: white;
        }
        
        .modern-transfer-table .ant-table-tbody > tr:hover > td {
          background-color: #eff6ff !important;
        }
        
        .modern-transfer-table .ant-table-placeholder {
          border: none;
        }
        
        .modern-date-picker .ant-picker {
          border: 2px solid #e5e7eb;
          border-radius: 12px;
          transition: all 0.3s ease;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
        }
        
        .modern-date-picker .ant-picker:hover {
          border-color: #3b82f6;
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
        }
        
        .modern-date-picker .ant-picker-focused {
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }
        
        .modern-input .ant-input {
          border: 2px solid #e5e7eb;
          border-radius: 12px;
          transition: all 0.3s ease;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
        }
        
        .modern-input .ant-input:hover {
          border-color: #3b82f6;
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
        }
        
        .modern-input .ant-input:focus {
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }
        
        .modern-select .ant-select-selector {
          border: 2px solid #e5e7eb !important;
          border-radius: 12px !important;
          transition: all 0.3s ease;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
        }
        
        .modern-select .ant-select-selector:hover {
          border-color: #3b82f6 !important;
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
        }
        
        .modern-select.ant-select-focused .ant-select-selector {
          border-color: #3b82f6 !important;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1) !important;
        }
        
        .ant-card {
          border-radius: 16px;
        }
        
        /* Mobile Responsive */
        @media (max-width: 768px) {
          .modern-transfer-table .ant-table-thead > tr > th {
            padding: 8px 4px;
            font-size: 11px;
          }
          
          .modern-transfer-table .ant-table-tbody > tr > td {
            padding: 4px;
            font-size: 12px;
          }
        }
        `
      }} />
    </div>
  );
};

export default JournalTransferVoucher;