import React, { useState, useEffect } from 'react';
import { Select, Card, Row, Col, DatePicker, Button, Table, message, Typography, Space, Tag, Empty } from 'antd';
import {
  SearchOutlined,
  PrinterOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  ReloadOutlined,
  DashboardOutlined
} from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';
import { apiService } from '../../../../../../services/api';

const { Option } = Select;
const { Text, Title } = Typography;

interface Schedule {
  id: number;
  schedule_name: string;
  template_name: string;
  created_at: string;
}

interface LineItem {
  particulars: string;
  codeFrom: string;
  codeTo: string;
  current: {
    receipts: number;
    payments: number;
    balance: number;
  };
  progressive: {
    receipts: number;
    payments: number;
    balance: number;
  };
}

const OpenProfitLoss: React.FC = () => {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [selectedSchedule, setSelectedSchedule] = useState<number | null>(null);
  const [fromDate, setFromDate] = useState<Dayjs | null>(dayjs().startOf('month'));
  const [toDate, setToDate] = useState<Dayjs | null>(dayjs());
  const [financialYearStart, setFinancialYearStart] = useState<Dayjs | null>(dayjs().startOf('year').month(3).date(1));

  const [loading, setLoading] = useState<boolean>(false);
  const [data, setData] = useState<LineItem[]>([]);
  const [grandTotals, setGrandTotals] = useState<any>(null);

  useEffect(() => {
    fetchSchedules();
  }, []);

  const fetchSchedules = async () => {
    try {
      const response = await apiService.getAllReportSchedules('PL');
      if (response.success && Array.isArray(response.data)) {
        setSchedules(response.data);
      }
    } catch (error) {
      console.error('Error fetching schedules:', error);
      message.error('Failed to load P&L schedules');
    }
  };

  const handleSearch = async () => {
    if (!selectedSchedule || !fromDate || !toDate || !financialYearStart) {
      message.error('Please select all required fields');
      return;
    }

    setLoading(true);
    try {
      const response = await apiService.executeReportSchedule(
        selectedSchedule,
        fromDate.format('YYYY-MM-DD'),
        toDate.format('YYYY-MM-DD'),
        financialYearStart.format('YYYY-MM-DD')
      );

      if (response.success && response.data && response.data.lineItems) {
        setData(response.data.lineItems);
        setGrandTotals(response.data.grandTotals);
        message.success('Profit & Loss statement generated');
      } else {
        setData([]);
        setGrandTotals(null);
        message.warning(response.error || 'No data found for this period');
      }
    } catch (error) {
      console.error('Error executing report:', error);
      message.error('Failed to generate report');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (val: number) => val?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const columns = [
    {
      title: 'Schedule Particulars',
      dataIndex: 'particulars',
      key: 'particulars',
      width: 300,
      fixed: 'left' as const,
      render: (text: string) => <Text strong className="text-slate-800">{text}</Text>
    },
    {
      title: 'Current Period',
      children: [
        {
          title: 'Income',
          dataIndex: ['current', 'receipts'],
          key: 'currReceipts',
          width: 130,
          align: 'right' as const,
          render: (val: number) => formatCurrency(val)
        },
        {
          title: 'Expenses',
          dataIndex: ['current', 'payments'],
          key: 'currPayments',
          width: 130,
          align: 'right' as const,
          render: (val: number) => formatCurrency(val)
        },
        {
          title: 'Net Surplus/Deficit',
          dataIndex: ['current', 'balance'],
          key: 'currBalance',
          width: 150,
          align: 'right' as const,
          render: (val: number) => (
            <div className={`p-1 rounded font-bold text-right ${val < 0 ? 'text-orange-600' : 'text-cyan-600'}`}>
              {formatCurrency(val)}
            </div>
          )
        },
      ]
    },
    {
      title: <span className="text-purple-600">Year To Date (Progressive)</span>,
      children: [
        {
          title: 'Total Income',
          dataIndex: ['progressive', 'receipts'],
          key: 'progReceipts',
          width: 130,
          align: 'right' as const,
          render: (val: number) => formatCurrency(val)
        },
        {
          title: 'Total Expenses',
          dataIndex: ['progressive', 'payments'],
          key: 'progPayments',
          width: 130,
          align: 'right' as const,
          render: (val: number) => formatCurrency(val)
        },
        {
          title: 'Accumulated Profit/Loss',
          dataIndex: ['progressive', 'balance'],
          key: 'progBalance',
          width: 170,
          align: 'right' as const,
          render: (val: number) => (
            <div className={`font-black text-right ${val < 0 ? 'text-red-700' : 'text-green-700'}`}>
              {val < 0 ? <ArrowDownOutlined className="mr-1" /> : <ArrowUpOutlined className="mr-1" />}
              {formatCurrency(Math.abs(val))}
            </div>
          )
        },
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-[#fafafa] p-6 font-sans">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-purple-700 rounded-2xl flex items-center justify-center shadow-lg transform rotate-3">
              <DashboardOutlined className="text-white text-2xl -rotate-3" />
            </div>
            <div>
              <Title level={2} style={{ margin: 0, color: '#2d3748' }}>Profit & Loss Analysis</Title>
              <Text type="secondary" style={{ fontSize: '15px' }}>Custom schedule based P&L statement</Text>
            </div>
          </div>
          <Space size="middle">
            <Button icon={<ReloadOutlined />} onClick={fetchSchedules} className="rounded-lg shadow-sm border-slate-200">Sync</Button>
            {data.length > 0 && (
              <Button type="primary" icon={<PrinterOutlined />} onClick={() => window.print()} className="bg-slate-800 border-none shadow-md rounded-lg">
                Download PDF
              </Button>
            )}
          </Space>
        </div>

        <Card className="mb-6 border-none shadow-sm rounded-2xl">
          <Row gutter={[20, 20]} align="bottom">
            <Col xs={24} lg={8}>
              <Text strong className="text-[11px] uppercase tracking-wider text-slate-400 mb-2 block">P&L Schedule Definition</Text>
              <Select
                value={selectedSchedule}
                onChange={setSelectedSchedule}
                className="w-full h-11"
                placeholder="Choose schedule..."
                dropdownClassName="rounded-xl shadow-xl"
              >
                {schedules.map(s => <Option key={s.id} value={s.id}>{s.schedule_name}</Option>)}
              </Select>
            </Col>
            <Col xs={12} lg={4}>
              <Text strong className="text-[11px] uppercase tracking-wider text-slate-400 mb-2 block">Period Start</Text>
              <DatePicker value={fromDate} onChange={setFromDate} className="w-full h-11 rounded-xl" format="DD-MM-YYYY" />
            </Col>
            <Col xs={12} lg={4}>
              <Text strong className="text-[11px] uppercase tracking-wider text-slate-400 mb-2 block">Period End</Text>
              <DatePicker value={toDate} onChange={setToDate} className="w-full h-11 rounded-xl" format="DD-MM-YYYY" />
            </Col>
            <Col xs={24} lg={4}>
              <Text strong className="text-[11px] uppercase tracking-wider text-slate-400 mb-2 block">FY Calculation</Text>
              <DatePicker value={financialYearStart} onChange={setFinancialYearStart} className="w-full h-11 rounded-xl" format="DD-MM-YYYY" />
            </Col>
            <Col xs={24} lg={4}>
              <Button
                type="primary"
                icon={<SearchOutlined />}
                onClick={handleSearch}
                loading={loading}
                block
                className="h-11 font-bold bg-purple-600 hover:bg-purple-700 border-none rounded-xl shadow-purple-100 shadow-xl"
              >
                Generate Report
              </Button>
            </Col>
          </Row>
        </Card>

        {data.length > 0 ? (
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden mb-12">
            <Table
              dataSource={data}
              columns={columns}
              rowKey="particulars"
              pagination={false}
              size="middle"
              scroll={{ x: 1200 }}
              className="p-4"
              rowClassName={(record, index) => index % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}
              summary={() => (
                grandTotals && (
                  <Table.Summary fixed="bottom">
                    <Table.Summary.Row className="bg-slate-100/50">
                      <Table.Summary.Cell index={0} className="font-extrabold text-slate-900 uppercase">Total Result</Table.Summary.Cell>
                      <Table.Summary.Cell index={1} align="right" className="font-bold">{formatCurrency(grandTotals.currentReceipts)}</Table.Summary.Cell>
                      <Table.Summary.Cell index={2} align="right" className="font-bold">{formatCurrency(grandTotals.currentPayments)}</Table.Summary.Cell>
                      <Table.Summary.Cell index={3} align="right" className={`font-black text-lg ${grandTotals.currentBalance < 0 ? 'text-red-600' : 'text-green-600'}`}>
                        {formatCurrency(grandTotals.currentBalance)}
                      </Table.Summary.Cell>
                      <Table.Summary.Cell index={4} align="right" className="font-bold">{formatCurrency(grandTotals.progressiveReceipts)}</Table.Summary.Cell>
                      <Table.Summary.Cell index={5} align="right" className="font-bold">{formatCurrency(grandTotals.progressivePayments)}</Table.Summary.Cell>
                      <Table.Summary.Cell index={6} align="right" className={`font-black text-lg ${grandTotals.progressiveBalance < 0 ? 'text-red-600' : 'text-green-600'}`}>
                        {formatCurrency(grandTotals.progressiveBalance)}
                      </Table.Summary.Cell>
                    </Table.Summary.Row>
                  </Table.Summary>
                )
              )}
            />
          </div>
        ) : (
          <div className="py-32 flex flex-col items-center justify-center bg-white rounded-3xl border border-dashed border-slate-200">
            <div className="w-16 h-16 bg-purple-50 rounded-full flex items-center justify-center mb-4">
              <DashboardOutlined className="text-purple-300 text-3xl" />
            </div>
            <Title level={4} className="text-slate-400">Statement Not Generated</Title>
            <Text type="secondary">Define your parameters above to load the P&L Analysis</Text>
          </div>
        )}
      </div>
    </div>
  );
};

export default OpenProfitLoss;
