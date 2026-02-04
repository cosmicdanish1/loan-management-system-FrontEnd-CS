import React, { useState } from 'react';
import { Card, Typography, Row, Col, DatePicker, Radio, Select, Space, Button, Table, message, Tag } from 'antd';
import { CalendarOutlined, PrinterOutlined, DesktopOutlined, SearchOutlined, CheckCircleOutlined, InfoCircleOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import type { ColumnsType } from 'antd/es/table';
import { apiService } from '../../../../services/api';

const { Title, Text } = Typography;
const { Option } = Select;

interface DepositDueItem {
  key: string;
  memberNo: string;
  memberName: string;
  accountNo: string;
  depositType: string;
  amount: number;
  openDate: string;
  dueDate: string;
  interestRate: number;
  maturityAmount: number;
}

const DepositDueDateRegister: React.FC = () => {
  const [fromDate, setFromDate] = useState<dayjs.Dayjs>(dayjs('2023-01-01'));
  const [toDate, setToDate] = useState<dayjs.Dayjs>(dayjs());
  const [depositType, setDepositType] = useState<string>('All');
  const [outputType, setOutputType] = useState<string>('screen');
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState<DepositDueItem[]>([]);

  const depositTypes = ['All', 'Fixed Deposit', 'Recurring Deposit', 'Monthly Income Scheme'];

  const handleGenerate = async () => {
    setLoading(true);
    setReportData([]);
    try {
      const response = await apiService.getDepositMaturity({
        fromDate: fromDate.toISOString(),
        toDate: toDate.toISOString(),
        ...(depositType !== 'All' && { depositType })
      });

      if (response.success && response.data) {
        // Handle wrapped response properly
        let actualData = response.data;
        
        // Check for double wrapping
        if (actualData.data && Array.isArray(actualData.data)) {
          actualData = actualData.data;
        }
        
        setReportData(actualData || []);
        
        if (actualData && actualData.length > 0) {
          message.success(`Found ${actualData.length} upcoming maturities`);
        } else {
          message.info('No maturities found for the selected range');
        }
      } else {
        // Fallback for direct response
        const data = (response as any).data || response;
        setReportData(data || []);
        
        if (data && data.length > 0) {
          message.success(`Found ${data.length} upcoming maturities`);
        } else {
          message.info('No maturities found for the selected range');
        }
      }
    } catch (error) {
      console.error('Maturity Report Error:', error);
      message.error('Failed to generate register');
    } finally {
      setLoading(false);
    }
  };

  const columns: ColumnsType<DepositDueItem> = [
    { title: 'MB No', dataIndex: 'memberNo', key: 'memberNo', width: 80 },
    { title: 'Member Name', dataIndex: 'memberName', key: 'memberName' },
    { title: 'Account No', dataIndex: 'accountNo', key: 'accountNo', width: 120 },
    { title: 'Type', dataIndex: 'depositType', key: 'depositType', width: 120 },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      align: 'right',
      render: (val) => val?.toLocaleString('en-IN', { minimumFractionDigits: 2 })
    },
    {
      title: 'Due Date',
      dataIndex: 'dueDate',
      key: 'dueDate',
      width: 120,
      render: (date) => dayjs(date).format('DD-MMM-YYYY')
    },
    {
      title: 'Rate (%)',
      dataIndex: 'interestRate',
      key: 'interestRate',
      width: 90,
      align: 'center'
    },
    {
      title: 'Maturity Amt',
      dataIndex: 'maturityAmount',
      key: 'maturityAmount',
      align: 'right',
      render: (val) => <Text strong className="text-emerald-700">₹ {val?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</Text>
    },
  ];

  return (
    <div className="h-screen flex flex-col bg-white overflow-hidden p-2">
      <div className="max-w-[1600px] mx-auto w-full flex flex-col h-full space-y-2">

        {/* Compact Header */}
        <div className="bg-white px-4 py-2 rounded-lg border border-slate-100 shadow-sm flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-50 p-2 rounded-lg">
              <CalendarOutlined className="text-blue-600 text-xl" />
            </div>
            <div>
              <Title level={5} style={{ margin: 0, fontWeight: 700 }}>11. DEPOSIT DUE DATE REGISTER</Title>
              <Text type="secondary" style={{ fontSize: '11px' }}>Monitor upcoming deposit maturities</Text>
            </div>
          </div>
          <Tag color="blue" className="rounded-full border-0 bg-blue-50 text-blue-600 font-bold px-4 py-0.5">FY 2024-25</Tag>
        </div>

        {/* Compact Control Panel */}
        <Card className="border border-slate-100 shadow-md rounded-lg" styles={{ body: { padding: '12px' } }}>
          <Row gutter={[16, 12]} align="bottom">
            <Col xs={24} sm={12} md={5} lg={5}>
              <div className="space-y-1">
                <Text strong className="text-slate-500 text-[10px] uppercase">Maturity From</Text>
                <DatePicker
                  value={fromDate}
                  onChange={(d) => d && setFromDate(d)}
                  className="w-full h-9 rounded"
                  format="DD-MMM-YYYY"
                />
              </div>
            </Col>

            <Col xs={24} sm={12} md={5} lg={5}>
              <div className="space-y-1">
                <Text strong className="text-slate-500 text-[10px] uppercase">Maturity To</Text>
                <DatePicker
                  value={toDate}
                  onChange={(d) => d && setToDate(d)}
                  className="w-full h-9 rounded"
                  format="DD-MMM-YYYY"
                />
              </div>
            </Col>

            <Col xs={24} sm={12} md={6} lg={6}>
              <div className="space-y-1">
                <Text strong className="text-slate-500 text-[10px] uppercase">Category</Text>
                <Select
                  value={depositType}
                  onChange={setDepositType}
                  className="w-full h-9"
                  placeholder="Filter type"
                >
                  {depositTypes.map(type => (
                    <Option key={type} value={type}>{type}</Option>
                  ))}
                </Select>
              </div>
            </Col>

            <Col xs={24} sm={12} md={4} lg={4}>
              <div className="space-y-1">
                <Text strong className="text-slate-500 text-[10px] uppercase">Output</Text>
                <Radio.Group value={outputType} onChange={(e) => setOutputType(e.target.value)} size="small" className="w-full flex">
                  <Radio.Button value="screen" className="flex-1 text-center h-9 leading-[34px]">
                    <DesktopOutlined className="mr-1" /> Screen
                  </Radio.Button>
                  <Radio.Button value="printer" className="flex-1 text-center h-9 leading-[34px]">
                    <PrinterOutlined className="mr-1" /> Print
                  </Radio.Button>
                </Radio.Group>
              </div>
            </Col>

            <Col xs={24} sm={24} md={4} lg={4}>
              <Button
                type="primary"
                block
                icon={<SearchOutlined />}
                onClick={handleGenerate}
                loading={loading}
                className="bg-blue-600 h-9 rounded font-bold shadow-sm"
              >
                GENERATE
              </Button>
            </Col>
          </Row>
        </Card>

        {/* Content Area */}
        <div className="flex-1 overflow-auto bg-white rounded-lg border border-slate-100 shadow-sm">
          {reportData.length > 0 ? (
            <div className="h-full flex flex-col">
              <div className="px-4 py-2 bg-slate-50 border-b flex justify-between items-center">
                <Space>
                  <InfoCircleOutlined className="text-blue-500" />
                  <Text strong className="text-xs text-slate-600 uppercase">Analysis Results</Text>
                </Space>
                <div className="flex items-end space-x-4">
                  <div className="text-right">
                    <Text className="text-[10px] uppercase text-slate-400 block leading-none">Total Maturity Value</Text>
                    <Text className="text-base font-bold text-blue-700 leading-none">
                      ₹ {reportData.reduce((acc, curr) => acc + curr.maturityAmount, 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </Text>
                  </div>
                </div>
              </div>

              <Table
                columns={columns}
                dataSource={reportData}
                pagination={false}
                size="small"
                bordered
                scroll={{ x: 1000, y: 'calc(100vh - 280px)' }}
                className="compact-table"
              />
            </div>
          ) : !loading && (
            <div className="h-full flex flex-col items-center justify-center bg-slate-50/30">
              <div className="text-center p-8">
                <div className="bg-white p-6 rounded-full shadow-lg inline-block mb-4">
                  <CalendarOutlined style={{ fontSize: 32 }} className="text-blue-200" />
                </div>
                <Title level={5} className="text-slate-400 uppercase tracking-widest" style={{ marginBottom: 4 }}>Report Ready</Title>
                <Text type="secondary" className="block mb-6">Enter maturity parameters above to view the register</Text>
                <div className="flex justify-center space-x-4">
                  <Tag icon={<CheckCircleOutlined />} color="success" className="border-0 bg-emerald-50 text-emerald-600">Maturity Values</Tag>
                  <Tag icon={<CheckCircleOutlined />} color="success" className="border-0 bg-emerald-50 text-emerald-600">Due Interest</Tag>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DepositDueDateRegister;

