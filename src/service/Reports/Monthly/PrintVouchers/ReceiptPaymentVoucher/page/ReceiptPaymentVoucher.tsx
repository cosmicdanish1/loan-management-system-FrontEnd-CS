import React, { useState } from 'react';
import { DatePicker, Select, Input, Card, Row, Col, Typography, Table, Button } from 'antd';
import { CalendarOutlined, FileTextOutlined, UserOutlined, BankOutlined, DollarOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';

const { Title } = Typography;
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
      className: 'text-center font-semibold',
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
              Print Voucher
            </Title>
          </div>

          {/* Form Section */}
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-6 py-5 border-b border-gray-200">
            <div className="space-y-6">
              {/* First Row - Date and Voucher No */}
              <Row gutter={[24, 16]} align="middle">
                <Col xs={24} sm={12} md={6}>
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700">
                      <CalendarOutlined className="mr-2 text-blue-600" />
                      Date
                    </label>
                    <DatePicker
                      value={date}
                      onChange={setDate}
                      className="w-full modern-date-picker"
                      size="large"
                      format="DD-MMM-YYYY"
                      placeholder="Select date"
                      suffixIcon={<CalendarOutlined className="text-blue-500" />}
                    />
                  </div>
                </Col>

                <Col xs={24} sm={12} md={6}>
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700">
                      <FileTextOutlined className="mr-2 text-blue-600" />
                      Voucher No.
                    </label>
                    <Select
                      value={voucherNo}
                      onChange={setVoucherNo}
                      className="w-full modern-select"
                      size="large"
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
              <Row gutter={[24, 16]} align="middle">
                <Col xs={24} sm={12} md={6}>
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700">
                      Vchr Type *
                    </label>
                    <Select
                      value={vchrType}
                      onChange={setVchrType}
                      className="w-full modern-select"
                      size="large"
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
                    <label className="block text-sm font-semibold text-gray-700">
                      Mode *
                    </label>
                    <Select
                      value={mode}
                      onChange={setMode}
                      className="w-full modern-select"
                      size="large"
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
              <Row gutter={[24, 16]} align="middle">
                <Col xs={24} sm={12} md={6}>
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700">
                      <UserOutlined className="mr-2 text-blue-600" />
                      Member No. *
                    </label>
                    <Input
                      value={memberNo}
                      onChange={(e) => setMemberNo(e.target.value)}
                      placeholder="Enter member number"
                      size="large"
                      className="modern-input"
                    />
                  </div>
                </Col>

                <Col xs={24} sm={12} md={12}>
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700">
                      Narration *
                    </label>
                    <TextArea
                      value={narration}
                      onChange={(e) => setNarration(e.target.value)}
                      placeholder="Enter narration"
                      rows={2}
                      className="modern-input"
                    />
                  </div>
                </Col>
              </Row>

              {/* Fourth Row - Cheque Details */}
              <Row gutter={[24, 16]} align="middle">
                <Col xs={24} sm={8} md={4}>
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700">
                      Cheque No *
                    </label>
                    <Input
                      value={chequeNo}
                      onChange={(e) => setChequeNo(e.target.value)}
                      placeholder="Enter cheque no"
                      size="large"
                      className="modern-input"
                    />
                  </div>
                </Col>

                <Col xs={24} sm={8} md={4}>
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700">
                      <BankOutlined className="mr-2 text-blue-600" />
                      Bank *
                    </label>
                    <Select
                      value={bank}
                      onChange={setBank}
                      className="w-full modern-select"
                      size="large"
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
                    <label className="block text-sm font-semibold text-gray-700">
                      Cheque Date *
                    </label>
                    <DatePicker
                      value={chequeDate}
                      onChange={setChequeDate}
                      className="w-full modern-date-picker"
                      size="large"
                      format="DD-MMM-YYYY"
                      placeholder="Select date"
                    />
                  </div>
                </Col>

                <Col xs={24} sm={12} md={6}>
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700">
                      <DollarOutlined className="mr-2 text-blue-600" />
                      Total Amount *
                    </label>
                    <Input
                      value={totalAmount}
                      onChange={(e) => setTotalAmount(e.target.value)}
                      placeholder="Enter total amount"
                      size="large"
                      className="modern-input"
                      prefix="₹"
                    />
                  </div>
                </Col>
              </Row>
            </div>
          </div>

          {/* Table Section */}
          <div className="p-6 bg-white">
            <div className="mb-4 flex justify-between items-center">
              <h4 className="text-lg font-semibold text-gray-800">Voucher Entries</h4>
              <Button 
                type="primary" 
                onClick={addEntry}
                className="bg-blue-600 hover:bg-blue-700"
              >
                Add Entry
              </Button>
            </div>

            <div className="overflow-x-auto">
              <Table
                columns={columns}
                dataSource={entries}
                pagination={false}
                className="modern-voucher-table"
                scroll={{ x: 800 }}
                bordered
                size="middle"
                rowClassName="hover:bg-blue-50 transition-colors duration-200"
              />
            </div>
          </div>
        </Card>
      </div>

      {/* Custom Styles */}
      <style dangerouslySetInnerHTML={{
        __html: `
        .modern-voucher-table .ant-table-thead > tr > th {
          background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%);
          color: white;
          font-weight: 700;
          text-align: center;
          border: 1px solid #b91c1c;
          padding: 12px 8px;
          font-size: 13px;
          letter-spacing: 0.5px;
        }
        
        .modern-voucher-table .ant-table-tbody > tr > td {
          padding: 8px;
          border: 1px solid #e5e7eb;
          background: white;
        }
        
        .modern-voucher-table .ant-table-tbody > tr:hover > td {
          background-color: #eff6ff !important;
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
          .modern-voucher-table .ant-table-thead > tr > th {
            padding: 8px 4px;
            font-size: 11px;
          }
          
          .modern-voucher-table .ant-table-tbody > tr > td {
            padding: 4px;
            font-size: 12px;
          }
        }
        `
      }} />
    </div>
  );
};

export default ReceiptPaymentVoucher;
