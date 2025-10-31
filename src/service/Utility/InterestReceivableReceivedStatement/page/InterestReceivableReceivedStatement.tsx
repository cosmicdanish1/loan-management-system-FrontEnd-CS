import React, { useState } from 'react';
import { Select, Input, Button, Table, Card, Row, Col, Typography, Space, Divider } from 'antd';
import { SearchOutlined, FileExcelOutlined, PrinterOutlined, ReloadOutlined } from '@ant-design/icons';

const { Option } = Select;
const { Title } = Typography;

interface StatementData {
  key: string;
  demandForMonth: string;
  balanceForMonth: number;
  interestReceived: number;
  interestReceivable: number;
  amount: number;
}

const InterestReceivableReceivedStatement: React.FC = () => {
  const [fromMonth, setFromMonth] = useState<string>('');
  const [toMonth, setToMonth] = useState<string>('');
  const [branch, setBranch] = useState<string>('');
  const [fromMember, setFromMember] = useState<string>('');
  const [toMember, setToMember] = useState<string>('');
  const [loading, setLoading] = useState(false);

  // Sample data for the table
  const [data, setData] = useState<StatementData[]>([]);

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const branches = [
    'Main Branch', 'North Branch', 'South Branch', 'East Branch', 'West Branch'
  ];

  const columns = [
    {
      title: 'Demand For The Month',
      dataIndex: 'demandForMonth',
      key: 'demandForMonth',
      className: 'text-center font-medium',
      render: (text: string) => (
        <span className="text-gray-700 font-medium">{text}</span>
      ),
    },
    {
      title: 'Balance For The Month',
      dataIndex: 'balanceForMonth',
      key: 'balanceForMonth',
      className: 'text-center',
      render: (value: number) => (
        <span className="text-blue-600 font-semibold">
          ₹{value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
        </span>
      ),
    },
    {
      title: 'Interest Received',
      dataIndex: 'interestReceived',
      key: 'interestReceived',
      className: 'text-center',
      render: (value: number) => (
        <span className="text-green-600 font-semibold">
          ₹{value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
        </span>
      ),
    },
    {
      title: 'Interest Receivable',
      dataIndex: 'interestReceivable',
      key: 'interestReceivable',
      className: 'text-center',
      render: (value: number) => (
        <span className="text-orange-600 font-semibold">
          ₹{value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
        </span>
      ),
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      className: 'text-center',
      render: (value: number) => (
        <span className="text-purple-600 font-bold text-lg">
          ₹{value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
        </span>
      ),
    },
  ];

  const handleSearch = () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      // Sample data - replace with actual API call
      const sampleData: StatementData[] = [
        {
          key: '1',
          demandForMonth: 'January 2024',
          balanceForMonth: 50000.00,
          interestReceived: 2500.00,
          interestReceivable: 1500.00,
          amount: 54000.00,
        },
        {
          key: '2',
          demandForMonth: 'February 2024',
          balanceForMonth: 52000.00,
          interestReceived: 2600.00,
          interestReceivable: 1400.00,
          amount: 56000.00,
        },
      ];
      setData(sampleData);
      setLoading(false);
    }, 1000);
  };

  const handleReset = () => {
    setFromMonth('');
    setToMonth('');
    setBranch('');
    setFromMember('');
    setToMember('');
    setData([]);
  };

  const handleExport = () => {
    // Export functionality
    console.log('Exporting to Excel...');
  };

  const handlePrint = () => {
    // Print functionality
    window.print();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <Title level={2} className="text-center text-gray-800 mb-2">
            Interest Receivable/Received Statement
          </Title>
          <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-purple-500 mx-auto rounded-full"></div>
        </div>

        {/* Filter Section */}
        <Card 
          className="mb-6 shadow-lg border-0 rounded-xl"
          bodyStyle={{ padding: '24px' }}
        >
          <div className="space-y-6">
            {/* Month Selection Row */}
            <Row gutter={[16, 16]} align="middle">
              <Col xs={24} sm={12} md={6}>
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    From Month
                  </label>
                  <Select
                    placeholder="Select month"
                    value={fromMonth}
                    onChange={setFromMonth}
                    className="w-full"
                    size="large"
                    style={{ borderRadius: '8px' }}
                  >
                    {months.map(month => (
                      <Option key={month} value={month}>{month}</Option>
                    ))}
                  </Select>
                </div>
              </Col>
              <Col xs={24} sm={12} md={6}>
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    To Month
                  </label>
                  <Select
                    placeholder="Select month"
                    value={toMonth}
                    onChange={setToMonth}
                    className="w-full"
                    size="large"
                    style={{ borderRadius: '8px' }}
                  >
                    {months.map(month => (
                      <Option key={month} value={month}>{month}</Option>
                    ))}
                  </Select>
                </div>
              </Col>
              <Col xs={24} md={12}>
                <div className="flex justify-end space-x-3">
                  <Button
                    type="default"
                    icon={<ReloadOutlined />}
                    onClick={handleReset}
                    size="large"
                    className="rounded-lg border-gray-300 hover:border-blue-400 hover:text-blue-600"
                  >
                    Reset
                  </Button>
                  <Button
                    type="primary"
                    icon={<SearchOutlined />}
                    onClick={handleSearch}
                    loading={loading}
                    size="large"
                    className="bg-gradient-to-r from-blue-500 to-blue-600 border-0 rounded-lg shadow-md hover:shadow-lg"
                  >
                    Search
                  </Button>
                </div>
              </Col>
            </Row>

            <Divider className="my-4" />

            {/* Branch Selection Row */}
            <Row gutter={[16, 16]} align="middle">
              <Col xs={24} md={12}>
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    Branch
                  </label>
                  <Select
                    placeholder="Select branch"
                    value={branch}
                    onChange={setBranch}
                    className="w-full"
                    size="large"
                    style={{ borderRadius: '8px' }}
                  >
                    {branches.map(branchName => (
                      <Option key={branchName} value={branchName}>{branchName}</Option>
                    ))}
                  </Select>
                </div>
              </Col>
            </Row>

            {/* Member Range Row */}
            <Row gutter={[16, 16]} align="middle">
              <Col xs={24} sm={12} md={6}>
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    From Member
                  </label>
                  <Input
                    placeholder="Enter member ID"
                    value={fromMember}
                    onChange={(e) => setFromMember(e.target.value)}
                    size="large"
                    className="rounded-lg"
                  />
                </div>
              </Col>
              <Col xs={24} sm={12} md={6}>
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    To Member
                  </label>
                  <Input
                    placeholder="Enter member ID"
                    value={toMember}
                    onChange={(e) => setToMember(e.target.value)}
                    size="large"
                    className="rounded-lg"
                  />
                </div>
              </Col>
            </Row>
          </div>
        </Card>

        {/* Results Section */}
        {data.length > 0 && (
          <Card 
            className="shadow-lg border-0 rounded-xl"
            bodyStyle={{ padding: '24px' }}
          >
            {/* Action Buttons */}
            <div className="mb-4 flex justify-end">
              <Space>
                <Button
                  icon={<FileExcelOutlined />}
                  onClick={handleExport}
                  className="rounded-lg border-green-400 text-green-600 hover:bg-green-50"
                >
                  Export Excel
                </Button>
                <Button
                  icon={<PrinterOutlined />}
                  onClick={handlePrint}
                  className="rounded-lg border-blue-400 text-blue-600 hover:bg-blue-50"
                >
                  Print
                </Button>
              </Space>
            </div>

            {/* Data Table */}
            <div className="overflow-x-auto">
              <Table
                columns={columns}
                dataSource={data}
                loading={loading}
                pagination={false}
                className="modern-table"
                scroll={{ x: 800 }}
                bordered
                size="middle"
                rowClassName="hover:bg-blue-50 transition-colors duration-200"
              />
            </div>

            {/* Summary Section */}
            {data.length > 0 && (
              <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
                <Row gutter={[16, 16]} className="text-center">
                  <Col xs={12} sm={6}>
                    <div className="space-y-1">
                      <div className="text-sm text-gray-600">Total Balance</div>
                      <div className="text-lg font-bold text-blue-600">
                        ₹{data.reduce((sum, item) => sum + item.balanceForMonth, 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </div>
                    </div>
                  </Col>
                  <Col xs={12} sm={6}>
                    <div className="space-y-1">
                      <div className="text-sm text-gray-600">Total Received</div>
                      <div className="text-lg font-bold text-green-600">
                        ₹{data.reduce((sum, item) => sum + item.interestReceived, 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </div>
                    </div>
                  </Col>
                  <Col xs={12} sm={6}>
                    <div className="space-y-1">
                      <div className="text-sm text-gray-600">Total Receivable</div>
                      <div className="text-lg font-bold text-orange-600">
                        ₹{data.reduce((sum, item) => sum + item.interestReceivable, 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </div>
                    </div>
                  </Col>
                  <Col xs={12} sm={6}>
                    <div className="space-y-1">
                      <div className="text-sm text-gray-600">Grand Total</div>
                      <div className="text-xl font-bold text-purple-600">
                        ₹{data.reduce((sum, item) => sum + item.amount, 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </div>
                    </div>
                  </Col>
                </Row>
              </div>
            )}
          </Card>
        )}

        {/* Empty State */}
        {data.length === 0 && !loading && (
          <Card className="shadow-lg border-0 rounded-xl text-center py-12">
            <div className="text-gray-400 text-lg mb-2">No data available</div>
            <div className="text-gray-500">Please select filters and click Search to view the statement</div>
          </Card>
        )}
      </div>

      {/* Custom Styles */}
      <style jsx global>{`
        .modern-table .ant-table-thead > tr > th {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          font-weight: 600;
          text-align: center;
          border: none;
          padding: 16px 12px;
        }
        
        .modern-table .ant-table-tbody > tr > td {
          padding: 12px;
          border-bottom: 1px solid #f0f0f0;
        }
        
        .modern-table .ant-table-tbody > tr:hover > td {
          background-color: #f8faff !important;
        }
        
        .ant-select-selector {
          border-radius: 8px !important;
          border: 1px solid #d1d5db !important;
        }
        
        .ant-select-focused .ant-select-selector {
          border-color: #3b82f6 !important;
          box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.1) !important;
        }
        
        .ant-input {
          border-radius: 8px !important;
          border: 1px solid #d1d5db !important;
        }
        
        .ant-input:focus {
          border-color: #3b82f6 !important;
          box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.1) !important;
        }
        
        .ant-card {
          border-radius: 12px !important;
        }
        
        @media (max-width: 768px) {
          .modern-table .ant-table-thead > tr > th {
            padding: 12px 8px;
            font-size: 12px;
          }
          
          .modern-table .ant-table-tbody > tr > td {
            padding: 8px;
            font-size: 12px;
          }
        }
      `}</style>
    </div>
  );
};

export default InterestReceivableReceivedStatement;
