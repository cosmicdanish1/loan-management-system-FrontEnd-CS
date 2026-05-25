import React, { useState, useEffect } from 'react';
import { Select, Button, Table, DatePicker, Spin, Empty, ConfigProvider } from 'antd';
import {
  Printer,
  Search,
  RefreshCw,
  Filter,
  Calendar,
  FileText,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Download
} from 'lucide-react';
import { motion } from 'framer-motion';
import dayjs, { Dayjs } from 'dayjs';
import { apiService } from '../../../../../../services/api';

const showDialog = async (type: 'info' | 'warning' | 'error', title: string, detail: string): Promise<void> => {
  if ((window as any).electronAPI?.showMessageBox) {
    await (window as any).electronAPI.showMessageBox({ type, title: 'electron-react-ts', message: title, detail, buttons: ['OK'], defaultId: 0 });
  }
};

const { Option } = Select;

interface Schedule {
  id: number;
  schedule_name: string;
  template_name: string;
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
      await showDialog('error', 'Error', 'Failed to load schedules');
    }
  };

  const handleSearch = async () => {
    if (!selectedSchedule || !fromDate || !toDate || !financialYearStart) {
      await showDialog('error', 'Error', 'Please select all required fields');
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
        await showDialog('info', 'Success', 'Report generated successfully');
      } else {
        setData([]);
        setGrandTotals(null);
        await showDialog('warning', 'Warning', response.error || 'No data found');
      }
    } catch (error) {
      console.error('Error executing report:', error);
      await showDialog('error', 'Error', 'Failed to generate report');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (val: number) =>
    (val || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const columns = [
    {
      title: 'PARTICULARS',
      dataIndex: 'particulars',
      width: 300,
      fixed: 'left',
      render: (text: string) => <span className="font-bold text-slate-700 text-[11px] uppercase tracking-tight">{text}</span>
    },
    {
      title: 'CODES',
      width: 100,
      render: (_: any, record: LineItem) => (
        <span className="px-2 py-0.5 bg-slate-100 rounded text-[9px] font-bold text-slate-500 border border-slate-200">
          {record.codeFrom}-{record.codeTo}
        </span>
      )
    },
    {
      title: 'CURRENT PERIOD',
      className: 'bg-indigo-50/30',
      children: [
        {
          title: 'RECEIPTS',
          dataIndex: ['current', 'receipts'],
          width: 120,
          align: 'right',
          render: (val: number) => <span className="text-[11px] text-slate-600 font-medium">{formatCurrency(val)}</span>
        },
        {
          title: 'PAYMENTS',
          dataIndex: ['current', 'payments'],
          width: 120,
          align: 'right',
          render: (val: number) => <span className="text-[11px] text-slate-600 font-medium">{formatCurrency(val)}</span>
        },
        {
          title: 'BALANCE',
          dataIndex: ['current', 'balance'],
          width: 130,
          align: 'right',
          render: (val: number) => (
            <span className={`text-[11px] font-bold ${val < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
              {formatCurrency(val)}
            </span>
          )
        }
      ]
    },
    {
      title: 'PROGRESSIVE (YTD)',
      children: [
        {
          title: 'RECEIPTS',
          dataIndex: ['progressive', 'receipts'],
          width: 120,
          align: 'right',
          render: (val: number) => <span className="text-[11px] text-slate-600 font-medium">{formatCurrency(val)}</span>
        },
        {
          title: 'PAYMENTS',
          dataIndex: ['progressive', 'payments'],
          width: 120,
          align: 'right',
          render: (val: number) => <span className="text-[11px] text-slate-600 font-medium">{formatCurrency(val)}</span>
        },
        {
          title: 'BALANCE',
          dataIndex: ['progressive', 'balance'],
          width: 130,
          align: 'right',
          render: (val: number) => (
            <span className={`text-[11px] font-bold ${val < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
              {formatCurrency(val)}
            </span>
          )
        }
      ]
    }
  ];

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#4f46e5',
          fontFamily: "'Inter', sans-serif",
          borderRadius: 6
        }
      }}
    >
      <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 overflow-hidden">

        {/* Print Styles */}
        <style>{`
          @media print {
            @page { size: landscape; margin: 5mm; }
            body { background: white !important; -webkit-print-color-adjust: exact; }
            .no-print { display: none !important; }
            .print-header { display: block !important; }
            .ant-table-wrapper { width: 100% !important; }
            .ant-table-thead > tr > th { background: #f1f5f9 !important; color: #000 !important; }
            .ant-table-content { overflow: visible !important; }
            .h-screen { height: auto !important; overflow: visible !important; }
          }
          .print-header { display: none; }
          .custom-table .ant-table-thead > tr > th {
            background: #ffffff;
            font-size: 10px;
            font-weight: 900;
            color: #64748b;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            padding: 8px 8px;
            border-bottom: 2px solid #f1f5f9;
          }
           .custom-table .ant-table-tbody > tr > td {
             padding: 4px 8px;
           }
             .custom-table .ant-table-summary {
               background: #f8fafc;
             }
        `}</style>

        {/* Header */}
        <div className="bg-white border-b border-slate-200 px-5 py-3 flex items-center justify-between z-20 shadow-sm shrink-0 no-print">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-100 ring-4 ring-indigo-50">
              <FileText className="text-white" size={20} />
            </div>
            <div>
              <h1 className="text-sm font-black text-slate-800 tracking-tight uppercase leading-none">Trial Balance</h1>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">Financial Statements</span>
                {data.length > 0 && (
                  <span className="px-2 py-0.5 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded text-[9px] font-bold uppercase">
                    Generated
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={fetchSchedules} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-400 hover:text-indigo-600 transition-colors">
              <RefreshCw size={14} />
            </button>
            <button
              onClick={() => window.print()}
              disabled={data.length === 0}
              className="h-9 px-4 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-[10px] font-bold shadow-md shadow-slate-200 transition-all flex items-center gap-2 uppercase tracking-wide disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Printer size={14} /> Print Report
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="bg-white border-b border-slate-100 px-5 py-3 grid grid-cols-12 gap-4 items-end shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)] z-10 shrink-0 no-print">
          <div className="col-span-3 space-y-1.5">
            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-1">
              <Filter size={10} /> Report Schedule
            </label>
            <Select
              showSearch
              className="w-full !h-9"
              placeholder="Select Schedule"
              value={selectedSchedule}
              onChange={setSelectedSchedule}
              variant="borderless"
              popupClassName="!rounded-xl !shadow-xl !p-1"
              dropdownStyle={{ padding: '4px' }}
            >
              {schedules.map(s => <Option key={s.id} value={s.id}>{s.schedule_name}</Option>)}
            </Select>
          </div>

          <div className="col-span-2 space-y-1.5">
            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-1">
              <Calendar size={10} /> From Date
            </label>
            <DatePicker
              value={fromDate}
              onChange={setFromDate}
              className="w-full h-9 border-slate-200 rounded-lg text-xs font-bold"
              format="DD-MMM-YYYY"
              allowClear={false}
            />
          </div>

          <div className="col-span-2 space-y-1.5">
            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-1">
              <Calendar size={10} /> To Date
            </label>
            <DatePicker
              value={toDate}
              onChange={setToDate}
              className="w-full h-9 border-slate-200 rounded-lg text-xs font-bold"
              format="DD-MMM-YYYY"
              allowClear={false}
            />
          </div>

          <div className="col-span-2 space-y-1.5">
            <label className="text-[9px] font-black text-indigo-400 uppercase tracking-widest ml-1 flex items-center gap-1">
              <Calendar size={10} /> FY Start
            </label>
            <DatePicker
              value={financialYearStart}
              onChange={setFinancialYearStart}
              className="w-full h-9 bg-indigo-50/50 border-indigo-100 rounded-lg text-xs font-bold"
              format="DD-MMM-YYYY"
              allowClear={false}
            />
          </div>

          <div className="col-span-3">
            <Button
              type="primary"
              icon={<Search size={14} />}
              loading={loading}
              onClick={handleSearch}
              block
              className="h-9 bg-indigo-600 hover:bg-indigo-700 border-none rounded-xl shadow-md shadow-indigo-100 text-[10px] font-black uppercase tracking-widest"
            >
              Load Data
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-hidden flex flex-col bg-slate-50/50 p-5 relative">

          {/* Print Header */}
          <div className="print-header text-center mb-6">
            <h1 className="text-xl font-black uppercase tracking-wide text-slate-800">{societyInfo?.name}</h1>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-4">{societyInfo?.address}</p>
            <div className="border-b-2 border-slate-800 w-1/3 mx-auto mb-4"></div>
            <h2 className="text-lg font-bold uppercase mb-1">Trial Balance Report</h2>
            <p className="text-[11px] font-medium text-slate-600">
              Period: {fromDate?.format('DD-MMM-YYYY')} to {toDate?.format('DD-MMM-YYYY')}
            </p>
          </div>

          {/* Metrics Overview (No Print) */}
          {grandTotals && (
            <div className="grid grid-cols-4 gap-4 mb-4 no-print shrink-0">
              <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Curr. Receipts</p>
                  <p className="text-sm font-black text-slate-700 mt-1">{formatCurrency(grandTotals.currentReceipts)}</p>
                </div>
                <div className="bg-emerald-50 p-2 rounded-lg text-emerald-600">
                  <TrendingUp size={16} />
                </div>
              </div>
              <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Curr. Payments</p>
                  <p className="text-sm font-black text-slate-700 mt-1">{formatCurrency(grandTotals.currentPayments)}</p>
                </div>
                <div className="bg-rose-50 p-2 rounded-lg text-rose-600">
                  <TrendingDown size={16} />
                </div>
              </div>
              <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Curr. Net Bal</p>
                  <p className={`text-sm font-black mt-1 ${grandTotals.currentBalance < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                    {formatCurrency(grandTotals.currentBalance)}
                  </p>
                </div>
                <div className="bg-indigo-50 p-2 rounded-lg text-indigo-600">
                  <DollarSign size={16} />
                </div>
              </div>
              <div className="bg-slate-800 p-3 rounded-xl border border-slate-700 shadow-lg flex items-center justify-between">
                <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">YTD Net Result</p>
                  <p className={`text-sm font-black mt-1 ${grandTotals.progressiveBalance < 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {formatCurrency(grandTotals.progressiveBalance)}
                  </p>
                </div>
                <div className="bg-white/10 p-2 rounded-lg text-white">
                  <TrendingUp size={16} />
                </div>
              </div>
            </div>
          )}

          {data.length > 0 ? (
            <div className="flex-1 bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
              <div className="flex-1 overflow-auto">
                <Table
                  dataSource={data}
                  columns={columns as any}
                  pagination={false}
                  size="small"
                  className="custom-table"
                  scroll={{ x: 1200, y: 500 }}
                  bordered={false}
                  summary={() => (
                    grandTotals && (
                      <Table.Summary fixed="bottom">
                        <Table.Summary.Row className="bg-slate-50 font-black">
                          <Table.Summary.Cell index={0} className="text-[11px] uppercase p-3">GRAND TOTAL</Table.Summary.Cell>
                          <Table.Summary.Cell index={1}></Table.Summary.Cell>
                          <Table.Summary.Cell index={2} align="right" className="text-[11px] p-2">{formatCurrency(grandTotals.currentReceipts)}</Table.Summary.Cell>
                          <Table.Summary.Cell index={3} align="right" className="text-[11px] p-2">{formatCurrency(grandTotals.currentPayments)}</Table.Summary.Cell>
                          <Table.Summary.Cell index={4} align="right" className={`text-[11px] p-2 ${grandTotals.currentBalance < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                            {formatCurrency(grandTotals.currentBalance)}
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={5} align="right" className="text-[11px] p-2">{formatCurrency(grandTotals.progressiveReceipts)}</Table.Summary.Cell>
                          <Table.Summary.Cell index={6} align="right" className="text-[11px] p-2">{formatCurrency(grandTotals.progressivePayments)}</Table.Summary.Cell>
                          <Table.Summary.Cell index={7} align="right" className={`text-[11px] p-2 ${grandTotals.progressiveBalance < 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                            {formatCurrency(grandTotals.progressiveBalance)}
                          </Table.Summary.Cell>
                        </Table.Summary.Row>
                      </Table.Summary>
                    )
                  )}
                />
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center bg-white rounded-2xl border border-slate-200 border-dashed">
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description={<span className="text-slate-400 font-bold text-xs uppercase">No Data Generated</span>}
              />
            </div>
          )}

          {/* Print Footer */}
          <div className="print-header mt-8 pt-8 border-t border-slate-200">
            <div className="flex justify-between text-[10px] font-bold uppercase text-slate-800">
              <div className="text-center">
                <p className="mb-8">______________________</p>
                <p>Prepared By</p>
              </div>
              <div className="text-center">
                <p className="mb-8">______________________</p>
                <p>Checked By</p>
              </div>
              <div className="text-center">
                <p className="mb-8">______________________</p>
                <p>Secretary / Manager</p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </ConfigProvider>
  );
};

export default OpenTrialBalance;
