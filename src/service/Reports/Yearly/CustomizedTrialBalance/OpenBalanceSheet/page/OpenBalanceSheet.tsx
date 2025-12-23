import React, { useState, useEffect } from 'react';
import { Select, Card, Row, Col, DatePicker, Button, Table, message, Typography } from 'antd';
import { FileTextOutlined, SearchOutlined, PrinterOutlined } from '@ant-design/icons';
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

const OpenBalanceSheet: React.FC = () => {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [selectedSchedule, setSelectedSchedule] = useState<number | null>(null);
  const [fromDate, setFromDate] = useState<Dayjs | null>(dayjs().startOf('month'));
  const [toDate, setToDate] = useState<Dayjs | null>(dayjs());
  const [financialYearStart, setFinancialYearStart] = useState<Dayjs | null>(dayjs().startOf('year').month(3)); // April 1st

  const [loading, setLoading] = useState<boolean>(false);
  const [data, setData] = useState<LineItem[]>([]);
  const [grandTotals, setGrandTotals] = useState<any>(null);

  useEffect(() => {
    fetchSchedules();
  }, []);

  const fetchSchedules = async () => {
    try {
      const response = await apiService.getAllReportSchedules('BS');
      if (Array.isArray(response)) {
        setSchedules(response);
      }
    } catch (error) {
      console.error('Error fetching schedules:', error);
      message.error('Failed to load schedules');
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

      if (response && (response as any).lineItems) {
        setData((response as any).lineItems);
        setGrandTotals((response as any).grandTotals);
        message.success('Report loaded successfully');
      } else {
        setData([]);
        setGrandTotals(null);
        message.warning('No data found for this report');
      }
    } catch (error) {
      console.error('Error executing report:', error);
      message.error('Failed to generate report');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const columns = [
    {
      title: 'Particulars',
      dataIndex: 'particulars',
      key: 'particulars',
      width: 250,
      fixed: 'left' as const,
    },
    {
      title: 'Code Range',
      key: 'codeRange',
      width: 120,
      render: (_: any, record: LineItem) => (
        <span className="text-xs text-slate-500">{record.codeFrom} - {record.codeTo}</span>
      )
    },
    {
      title: 'Current Period',
      children: [
        {
          title: 'Receipts',
          dataIndex: ['current', 'receipts'],
          key: 'currReceipts',
          width: 120,
          align: 'right' as const,
          render: (val: number) => val?.toLocaleString('en-IN', { minimumFractionDigits: 2 })
        },
        {
          title: 'Payments',
          dataIndex: ['current', 'payments'],
          key: 'currPayments',
          width: 120,
          align: 'right' as const,
          render: (val: number) => val?.toLocaleString('en-IN', { minimumFractionDigits: 2 })
        },
        {
          title: 'Balance',
          dataIndex: ['current', 'balance'],
          key: 'currBalance',
          width: 120,
          align: 'right' as const,
          render: (val: number) => (
            <span className={val < 0 ? 'text-red-600 font-medium' : 'text-green-600 font-medium'}>
              {val?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </span>
          )
        },
      ]
    },
    {
      title: 'Progressive (YTD)',
      children: [
        {
          title: 'Receipts',
          dataIndex: ['progressive', 'receipts'],
          key: 'progReceipts',
          width: 120,
          align: 'right' as const,
          render: (val: number) => val?.toLocaleString('en-IN', { minimumFractionDigits: 2 })
        },
        {
          title: 'Payments',
          dataIndex: ['progressive', 'payments'],
          key: 'progPayments',
          width: 120,
          align: 'right' as const,
          render: (val: number) => val?.toLocaleString('en-IN', { minimumFractionDigits: 2 })
        },
        {
          title: 'Balance',
          dataIndex: ['progressive', 'balance'],
          key: 'progBalance',
          width: 120,
          align: 'right' as const,
          render: (val: number) => (
            <span className={val < 0 ? 'text-red-600 font-medium' : 'text-green-600 font-medium'}>
              {val?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </span>
          )
        },
      ]
    }
  ];

  return (
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
      <style>{`@media print { .no-print { display: none !important; } .print-title { display: block !important; } }`}</style>

      <div className="max-w-full mx-auto w-full">
        <Card className="mb-3 shadow-sm no-print">
          <div className="space-y-3">
            <Row gutter={16} align="bottom">
              <Col xs={24} md={6}>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700">Select Schedule</label>
                  <Select
                    value={selectedSchedule}
                    onChange={setSelectedSchedule}
                    placeholder="Select a balance sheet schedule"
                    className="w-full"
                    showSearch
                    optionFilterProp="children"
                  >
                    {schedules.map(s => (
                      <Option key={s.id} value={s.id}>{s.schedule_name} ({s.template_name})</Option>
                    ))}
                  </Select>
                </div>
              </Col>
              <Col xs={24} md={4}>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700">From Date</label>
                  <DatePicker value={fromDate} onChange={setFromDate} className="w-full" format="DD-MMM-YYYY" />
                </div>
              </Col>
              <Col xs={24} md={4}>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700">To Date</label>
                  <DatePicker value={toDate} onChange={setToDate} className="w-full" format="DD-MMM-YYYY" />
                </div>
              </Col>
              <Col xs={24} md={4}>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700">FY Start Date</label>
                  <DatePicker value={financialYearStart} onChange={setFinancialYearStart} className="w-full" format="DD-MMM-YYYY" />
                </div>
              </Col>
              <Col xs={24} md={6}>
                <div className="flex space-x-2">
                  <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch} loading={loading} className="flex-1">
                    Load Balance Sheet
                  </Button>
                  {data.length > 0 && (
                    <Button icon={<PrinterOutlined />} onClick={handlePrint}>
                      Print
                    </Button>
                  )}
                </div>
              </Col>
            </Row>
          </div>
        </Card>

        {data.length > 0 ? (
          <Card className="shadow-sm">
            <div className="print-title text-center mb-4" style={{ display: 'none' }}>
              <Title level={3}>Balance Sheet Report</Title>
              <Text>Period: {fromDate?.format('DD-MMM-YYYY')} to {toDate?.format('DD-MMM-YYYY')}</Text>
            </div>

            <Table
              dataSource={data}
              columns={columns}
              rowKey="particulars"
              pagination={false}
              size="small"
              bordered
              loading={loading}
              scroll={{ x: 1200 }}
              summary={() => (
                grandTotals && (
                  <Table.Summary.Row className="bg-slate-100 font-bold">
                    <Table.Summary.Cell index={0}>TOTAL</Table.Summary.Cell>
                    <Table.Summary.Cell index={1}></Table.Summary.Cell>
                    <Table.Summary.Cell index={2} align="right">{grandTotals.currentReceipts?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</Table.Summary.Cell>
                    <Table.Summary.Cell index={3} align="right">{grandTotals.currentPayments?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</Table.Summary.Cell>
                    <Table.Summary.Cell index={4} align="right" className={grandTotals.currentBalance < 0 ? 'text-red-600' : 'text-green-600'}>
                      {grandTotals.currentBalance?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={5} align="right">{grandTotals.progressiveReceipts?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</Table.Summary.Cell>
                    <Table.Summary.Cell index={6} align="right">{grandTotals.progressivePayments?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</Table.Summary.Cell>
                    <Table.Summary.Cell index={7} align="right" className={grandTotals.progressiveBalance < 0 ? 'text-red-600' : 'text-green-600'}>
                      {grandTotals.progressiveBalance?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </Table.Summary.Cell>
                  </Table.Summary.Row>
                )
              )}
            />
          </Card>
        ) : (
          <Card className="shadow" styles={{ body: { padding: '16px', minHeight: '400px' } }}>
            <div className="border-2 border-dashed border-slate-200 rounded p-4 h-full flex items-center justify-center">
              <div className="text-center space-y-3">
                <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center mx-auto">
                  <FileTextOutlined className="text-xl text-blue-600" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-slate-700">No Report Loaded</h3>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">Select a schedule and date range to generate the report.</p>
                </div>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default OpenBalanceSheet;
