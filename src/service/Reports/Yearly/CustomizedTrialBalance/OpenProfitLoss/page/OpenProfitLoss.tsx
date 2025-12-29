import React, { useState, useEffect } from 'react';
import { Select, Card, Row, Col, DatePicker, Button, Table, message, Typography, Space, Tag, Divider, Empty } from 'antd';
import {
  SearchOutlined,
  PrinterOutlined,
  ReloadOutlined,
  CalendarOutlined,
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
  const [isPrinting, setIsPrinting] = useState<boolean>(false);
  const [data, setData] = useState<LineItem[]>([]);
  const [grandTotals, setGrandTotals] = useState<any>(null);
  const [societyInfo, setSocietyInfo] = useState<{ name: string; address: string } | null>(null);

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
        setSocietyInfo({
          name: response.data.societyName,
          address: response.data.societyAddress
        });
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

  const handlePrint = () => {
    setIsPrinting(true);
    setTimeout(() => {
      window.print();
      setIsPrinting(false);
    }, 500);
  };

  const formatCurrency = (val: number) => {
    return (val || 0).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  const columns = [
    {
      title: 'Schedule Particulars',
      dataIndex: 'particulars',
      key: 'particulars',
      width: 250,
      fixed: (isPrinting ? undefined : 'left') as any,
      render: (text: string) => (
        <Text strong className="text-slate-800 text-[12px]">{text}</Text>
      )
    },
    {
      title: 'Range',
      key: 'codeRange',
      width: 100,
      align: 'center' as const,
      render: (_: any, record: LineItem) => (
        <Tag color="purple" className="rounded-full border-none px-2 text-[10px] m-0">
          {record.codeFrom} - {record.codeTo}
        </Tag>
      )
    },
    {
      title: <span className={isPrinting ? "" : "text-purple-700"}>Current Period</span>,
      children: [
        {
          title: 'Debit',
          dataIndex: ['current', 'receipts'],
          key: 'currReceipts',
          width: 120,
          align: 'right' as const,
          render: (val: number) => <span className="text-[11px]">{formatCurrency(val)}</span>
        },
        {
          title: 'Credit',
          dataIndex: ['current', 'payments'],
          key: 'currPayments',
          width: 120,
          align: 'right' as const,
          render: (val: number) => <span className="text-[11px]">{formatCurrency(val)}</span>
        },
        {
          title: 'Net Result',
          dataIndex: ['current', 'balance'],
          key: 'currBalance',
          width: 130,
          align: 'right' as const,
          render: (val: number) => (
            <div className={`font-bold text-[11px] ${val < 0 ? 'text-rose-500' : 'text-cyan-600'}`}>
              {formatCurrency(val)}
            </div>
          )
        },
      ]
    },
    {
      title: <span className={isPrinting ? "" : "text-purple-800"}>Year To Date (YTD)</span>,
      children: [
        {
          title: 'Debit',
          dataIndex: ['progressive', 'receipts'],
          key: 'progReceipts',
          width: 120,
          align: 'right' as const,
          render: (val: number) => <span className="text-[11px]">{formatCurrency(val)}</span>
        },
        {
          title: 'Credit',
          dataIndex: ['progressive', 'payments'],
          key: 'progPayments',
          width: 120,
          align: 'right' as const,
          render: (val: number) => <span className="text-[11px]">{formatCurrency(val)}</span>
        },
        {
          title: 'Net Result',
          dataIndex: ['progressive', 'balance'],
          key: 'progBalance',
          width: 130,
          align: 'right' as const,
          render: (val: number) => (
            <div className={`font-bold text-[11px] ${val < 0 ? 'text-red-700' : 'text-green-700'}`}>
              {formatCurrency(val)}
            </div>
          )
        },
      ]
    }
  ];

  return (
    <div className="min-h-screen flex flex-col overflow-auto bg-[#f8fafc] p-6">
      <style>{`
        @media print { 
          @page { size: portrait; margin: 10mm; }
          body { background: white !important; }
          .no-print { display: none !important; } 
          .print-header { display: block !important; text-align: center; margin-bottom: 20px; }
          .ant-table { font-size: 9px !important; }
          .ant-table-cell { padding: 4px 4px !important; }
          .ant-card { border: none !important; box-shadow: none !important; }
          .p-6 { padding: 0 !important; }
          .ant-table-summary { background-color: #f8fafc !important; font-weight: bold; }
        }
        .print-header { display: none; }
        .ant-table-thead > tr > th {
          background-color: #f5f3ff !important;
          font-weight: 600 !important;
        }
        .ant-table-summary {
          background-color: #f8fafc !important;
        }
      `}</style>

      <div className="max-w-7xl mx-auto w-full">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 no-print">
          <div className="flex items-center space-x-4 mb-4 md:mb-0">
            <div className="w-12 h-12 bg-purple-700 rounded-2xl flex items-center justify-center shadow-lg transform rotate-3">
              <DashboardOutlined className="text-white text-2xl -rotate-3" />
            </div>
            <div>
              <Title level={2} style={{ margin: 0, color: '#2d3748' }}>Profit & Loss Analysis</Title>
              <Text type="secondary" style={{ fontSize: '15px' }}>Custom schedule based P&L statement</Text>
            </div>
          </div>
          <Space>
            <button
              onClick={fetchSchedules}
              className="flex items-center space-x-2 px-4 py-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors text-slate-600 font-medium"
            >
              <ReloadOutlined />
              <span>Sync</span>
            </button>
            {data.length > 0 && (
              <Button type="primary" icon={<PrinterOutlined />} onClick={handlePrint} className="bg-slate-800 border-none shadow-md h-10 px-6 rounded-lg font-bold">
                Print Report
              </Button>
            )}
          </Space>
        </div>

        {/* Filters Card */}
        <Card className="mb-6 shadow-sm border-none rounded-2xl no-print">
          <Row gutter={[24, 24]} align="bottom">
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
              <DatePicker value={fromDate} onChange={setFromDate} className="w-full h-11 rounded-xl" format="DD-MMM-YYYY" />
            </Col>
            <Col xs={12} lg={4}>
              <Text strong className="text-[11px] uppercase tracking-wider text-slate-400 mb-2 block">Period End</Text>
              <DatePicker value={toDate} onChange={setToDate} className="w-full h-11 rounded-xl" format="DD-MMM-YYYY" />
            </Col>
            <Col xs={24} lg={4}>
              <Text strong className="text-[11px] uppercase tracking-wider text-slate-400 mb-2 block">FY Calculation</Text>
              <DatePicker value={financialYearStart} onChange={setFinancialYearStart} className="w-full h-11 rounded-xl" format="DD-MMM-YYYY" />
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
                Execute
              </Button>
            </Col>
          </Row>
        </Card>

        {/* Report Section */}
        {data.length > 0 ? (
          <Card
            className={`border-none ${isPrinting ? "" : "shadow-xl rounded-2xl overflow-hidden mb-10"}`}
            styles={{ body: { padding: isPrinting ? 0 : 20 } }}
          >
            {/* Print Only Header */}
            <div className="print-header">
              <h1 className="text-xl font-bold uppercase">{societyInfo?.name}</h1>
              <p className="text-xs">{societyInfo?.address}</p>
              <div className="border-b-2 border-slate-800 my-2"></div>
              <h2 className="text-lg font-bold">Profit & Loss Account</h2>
              <p className="text-sm">
                Period: {fromDate?.format('DD-MMM-YYYY')} to {toDate?.format('DD-MMM-YYYY')} |
                FY Start: {financialYearStart?.format('DD-MMM-YYYY')}
              </p>
            </div>

            <Table
              dataSource={data}
              columns={columns}
              rowKey="particulars"
              pagination={false}
              size="small"
              bordered={isPrinting}
              loading={loading}
              scroll={isPrinting ? undefined : { x: 1000 }}
              className="custom-table"
              summary={() => (
                grandTotals && (
                  <Table.Summary fixed={isPrinting ? false : "bottom"}>
                    <Table.Summary.Row className="bg-slate-50">
                      <Table.Summary.Cell index={0} className="font-bold text-slate-900 text-[12px]">
                        GRAND TOTAL Result
                      </Table.Summary.Cell>
                      <Table.Summary.Cell index={1}></Table.Summary.Cell>
                      <Table.Summary.Cell index={2} align="right" className="font-bold text-slate-600 text-[11px]">
                        {formatCurrency(grandTotals.currentReceipts)}
                      </Table.Summary.Cell>
                      <Table.Summary.Cell index={3} align="right" className="font-bold text-slate-600 text-[11px]">
                        {formatCurrency(grandTotals.currentPayments)}
                      </Table.Summary.Cell>
                      <Table.Summary.Cell index={4} align="right" className={`font-black text-[11px] ${grandTotals.currentBalance < 0 ? 'text-rose-600' : 'text-cyan-600'}`}>
                        {formatCurrency(grandTotals.currentBalance)}
                      </Table.Summary.Cell>
                      <Table.Summary.Cell index={5} align="right" className="font-bold text-slate-600 text-[11px]">
                        {formatCurrency(grandTotals.progressiveReceipts)}
                      </Table.Summary.Cell>
                      <Table.Summary.Cell index={6} align="right" className="font-bold text-slate-600 text-[11px]">
                        {formatCurrency(grandTotals.progressivePayments)}
                      </Table.Summary.Cell>
                      <Table.Summary.Cell index={7} align="right" className={`font-black text-[11px] ${grandTotals.progressiveBalance < 0 ? 'text-rose-600' : 'text-green-600'}`}>
                        {formatCurrency(grandTotals.progressiveBalance)}
                      </Table.Summary.Cell>
                    </Table.Summary.Row>
                  </Table.Summary>
                )
              )}
            />

            {/* Print Footer */}
            <div className="print-header p-10 mt-10">
              <Row justify="space-between">
                <Col span={6} className="text-center">
                  <Divider className="border-slate-800" />
                  <Text strong>Prepared By</Text>
                </Col>
                <Col span={6} className="text-center">
                  <Divider className="border-slate-800" />
                  <Text strong>Checked By</Text>
                </Col>
                <Col span={6} className="text-center">
                  <Divider className="border-slate-800" />
                  <Text strong>Manager / Secretary</Text>
                </Col>
              </Row>
            </div>
          </Card>
        ) : (
          <div className="py-24 flex flex-col items-center justify-center bg-white rounded-3xl shadow-sm border border-slate-100">
            <div className="w-16 h-16 bg-purple-50 rounded-full flex items-center justify-center mb-4">
              <DashboardOutlined className="text-purple-300 text-3xl" />
            </div>
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={
                <div className="space-y-2">
                  <p className="text-slate-500 font-medium">Statement Not Generated</p>
                  <p className="text-slate-400 text-xs">Define your parameters above to load the P&L Analysis</p>
                </div>
              }
            >
              {!selectedSchedule && <Tag color="warning" className="rounded-full">Schedule Required</Tag>}
            </Empty>
          </div>
        )}
      </div>
    </div>
  );
};

export default OpenProfitLoss;
