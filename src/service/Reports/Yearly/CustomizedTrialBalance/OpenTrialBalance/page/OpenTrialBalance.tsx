import React, { useState, useEffect } from 'react';
import { Select, Card, Row, Col, DatePicker, Button, Table, message, Typography, Space, Tag, Empty } from 'antd';
import {
  SearchOutlined,
  PrinterOutlined,
  ReloadOutlined,
  PieChartOutlined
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

const OpenTrialBalance: React.FC = () => {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [selectedSchedule, setSelectedSchedule] = useState<number | null>(null);
  const [fromDate, setFromDate] = useState<Dayjs | null>(dayjs().startOf('month'));
  const [toDate, setToDate] = useState<Dayjs | null>(dayjs());
  const [financialYearStart, setFinancialYearStart] = useState<Dayjs | null>(dayjs().startOf('year').month(3).date(1));

  const [loading, setLoading] = useState<boolean>(false);
  const [isPrinting, setIsPrinting] = useState<boolean>(false);
  const [data, setData] = useState<LineItem[]>([]);
  const [grandTotals, setGrandTotals] = useState<any>(null);
  const [societyInfo, setSocietyInfo] = useState<{ name: string; address: string } | null>(null);

  useEffect(() => {
    fetchSchedules();
  }, []);

  const fetchSchedules = async () => {
    try {
      const response = await apiService.getAllReportSchedules('TRIAL');
      if (response.success && Array.isArray(response.data)) {
        setSchedules(response.data);
      }
    } catch (error) {
      console.error('Error fetching schedules:', error);
      message.error('Failed to load trial balance schedules');
    }
  };

  const handlePrint = () => {
    setIsPrinting(true);
    setTimeout(() => {
      window.print();
      setIsPrinting(false);
    }, 500);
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
        setSocietyInfo({
          name: response.data.societyName,
          address: response.data.societyAddress
        });
        message.success('Trial Balance report loaded');
      } else {
        setData([]);
        setGrandTotals(null);
        message.warning(response.error || 'No data found');
      }
    } catch (error) {
      console.error('Error executing report:', error);
      message.error('Failed to generate trial balance');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (val: number) => (val || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const columns = [
    {
      title: 'Schedule Head',
      dataIndex: 'particulars',
      key: 'particulars',
      width: 250,
      fixed: (isPrinting ? undefined : 'left') as any,
      render: (text: string) => <Text strong className="text-[12px]">{text}</Text>
    },
    {
      title: 'Codes',
      key: 'codeRange',
      width: 100,
      align: 'center' as const,
      render: (_: any, record: LineItem) => <Tag color="blue" className="text-[10px] m-0">{record.codeFrom}-{record.codeTo}</Tag>
    },
    {
      title: 'Current Period',
      children: [
        {
          title: 'Dr / Receipts',
          dataIndex: ['current', 'receipts'],
          key: 'currReceipts',
          width: 120,
          align: 'right' as const,
          render: (val: number) => <span className="text-[11px]">{formatCurrency(val)}</span>
        },
        {
          title: 'Cr / Payments',
          dataIndex: ['current', 'payments'],
          key: 'currPayments',
          width: 120,
          align: 'right' as const,
          render: (val: number) => <span className="text-[11px]">{formatCurrency(val)}</span>
        },
        {
          title: 'Net Balance',
          dataIndex: ['current', 'balance'],
          key: 'currBalance',
          width: 130,
          align: 'right' as const,
          render: (val: number) => (
            <Text strong className={`text-[11px] ${val < 0 ? 'text-rose-500' : 'text-emerald-500'}`}>
              {formatCurrency(val)}
            </Text>
          )
        },
      ]
    },
    {
      title: 'Year To Date (Progressive)',
      children: [
        {
          title: 'Receipts',
          dataIndex: ['progressive', 'receipts'],
          key: 'progReceipts',
          width: 120,
          align: 'right' as const,
          render: (val: number) => <span className="text-[11px]">{formatCurrency(val)}</span>
        },
        {
          title: 'Payments',
          dataIndex: ['progressive', 'payments'],
          key: 'progPayments',
          width: 120,
          align: 'right' as const,
          render: (val: number) => <span className="text-[11px]">{formatCurrency(val)}</span>
        },
        {
          title: 'Balance',
          dataIndex: ['progressive', 'balance'],
          key: 'progBalance',
          width: 130,
          align: 'right' as const,
          render: (val: number) => (
            <Text strong className={`text-[11px] ${val < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
              {formatCurrency(val)}
            </Text>
          )
        },
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <style>
        {`
          @media print {
            @page { size: portrait; margin: 10mm; }
            body { background: white !important; }
            .no-print { display: none !important; }
            .print-header { display: block !important; margin-bottom: 20px; text-align: center; }
            .ant-table { font-size: 9px !important; }
            .ant-table-cell { padding: 4px 4px !important; }
            .ant-card { border: none !important; shadow: none !important; }
            .ant-table-summary { background-color: #f1f5f9 !important; font-weight: bold; }
          }
          .print-header { display: none; }
        `}
      </style>

      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8 no-print">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-600 rounded-lg shadow-lg">
              <PieChartOutlined className="text-white text-2xl" />
            </div>
            <div>
              <Title level={2} style={{ margin: 0 }}>Customized Trial Balance</Title>
              <Text type="secondary">View consolidated trial balance based on your custom schedules</Text>
            </div>
          </div>
          <Space>
            <Button icon={<ReloadOutlined />} onClick={fetchSchedules}>Refresh</Button>
            {data.length > 0 && <Button type="primary" icon={<PrinterOutlined />} onClick={handlePrint}>Print</Button>}
          </Space>
        </div>

        {/* Print Only Header */}
        <div className="print-header">
          <h1 className="text-xl font-bold uppercase">{societyInfo?.name}</h1>
          <p className="text-xs">{societyInfo?.address}</p>
          <div className="border-b-2 border-slate-800 my-2"></div>
          <h2 className="text-lg font-bold">Customized Trial Balance</h2>
          <p className="text-sm">
            Period: {fromDate?.format('DD-MMM-YYYY')} to {toDate?.format('DD-MMM-YYYY')} |
            FY Start: {financialYearStart?.format('DD-MMM-YYYY')}
          </p>
        </div>

        <Card className="mb-6 border-none shadow-sm rounded-xl no-print">
          <Row gutter={[16, 16]} align="bottom">
            <Col xs={24} md={8}>
              <Text strong className="block mb-1 text-slate-500 text-xs">SELECT TRIAL BALANCE SCHEDULE</Text>
              <Select
                value={selectedSchedule}
                onChange={setSelectedSchedule}
                className="w-full h-10"
                placeholder="Select schedule..."
                showSearch
              >
                {schedules.map(s => <Option key={s.id} value={s.id}>{s.schedule_name}</Option>)}
              </Select>
            </Col>
            <Col xs={12} md={4}>
              <Text strong className="block mb-1 text-slate-500 text-xs">FROM DATE</Text>
              <DatePicker value={fromDate} onChange={setFromDate} className="w-full h-10" format="DD-MMM-YYYY" />
            </Col>
            <Col xs={12} md={4}>
              <Text strong className="block mb-1 text-slate-500 text-xs">TO DATE</Text>
              <DatePicker value={toDate} onChange={setToDate} className="w-full h-10" format="DD-MMM-YYYY" />
            </Col>
            <Col xs={24} md={4}>
              <Text strong className="block mb-1 text-slate-500 text-xs">FY START</Text>
              <DatePicker value={financialYearStart} onChange={setFinancialYearStart} className="w-full h-10" format="DD-MMM-YYYY" />
            </Col>
            <Col xs={24} md={4}>
              <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch} loading={loading} block className="h-10 font-bold bg-blue-600 border-none shadow-md">
                Load Report
              </Button>
            </Col>
          </Row>
        </Card>

        {data.length > 0 ? (
          <Card className={`border-none ${isPrinting ? '' : 'shadow-lg rounded-2xl overflow-hidden'} p-0`}>
            <Table
              dataSource={data}
              columns={columns}
              rowKey="particulars"
              pagination={false}
              size="small"
              scroll={(isPrinting ? undefined : { x: 1000 }) as any}
              summary={() => (
                grandTotals && (
                  <Table.Summary fixed={isPrinting ? false : true}>
                    <Table.Summary.Row className="bg-slate-50 font-black">
                      <Table.Summary.Cell index={0} className="text-[12px]">GRAND TOTAL</Table.Summary.Cell>
                      <Table.Summary.Cell index={1}></Table.Summary.Cell>
                      <Table.Summary.Cell index={2} align="right" className="text-[11px]">{formatCurrency(grandTotals.currentReceipts)}</Table.Summary.Cell>
                      <Table.Summary.Cell index={3} align="right" className="text-[11px]">{formatCurrency(grandTotals.currentPayments)}</Table.Summary.Cell>
                      <Table.Summary.Cell index={4} align="right" className={`text-[11px] ${grandTotals.currentBalance < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                        {formatCurrency(grandTotals.currentBalance)}
                      </Table.Summary.Cell>
                      <Table.Summary.Cell index={5} align="right" className="text-[11px]">{formatCurrency(grandTotals.progressiveReceipts)}</Table.Summary.Cell>
                      <Table.Summary.Cell index={6} align="right" className="text-[11px]">{formatCurrency(grandTotals.progressivePayments)}</Table.Summary.Cell>
                      <Table.Summary.Cell index={7} align="right" className={`text-[11px] ${grandTotals.progressiveBalance < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                        {formatCurrency(grandTotals.progressiveBalance)}
                      </Table.Summary.Cell>
                    </Table.Summary.Row>
                  </Table.Summary>
                )
              )}
            />
          </Card>
        ) : (
          <Empty className="py-20 bg-white rounded-2xl shadow-sm" description="No Data Available for selected parameters" />
        )}
      </div>
    </div>
  );
};

export default OpenTrialBalance;
