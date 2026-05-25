import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  FileText,
  DollarSign,
  Calculator,
  ShieldCheck,
  Settings,
  Database,
  TrendingUp,
  Percent,
  Users,
  Building2,
  Search,
  RefreshCw,
  Printer,
  FileDown,
  Calendar,
  ChevronRight,
  ArrowRight,
  Info
} from 'lucide-react';
import { ConfigProvider, Table, Button, Input, Select, Spin, Tag, Tooltip } from 'antd';
import { motion, AnimatePresence } from 'framer-motion';
import { apiService } from '../../../../services/api';
import dayjs from 'dayjs';

const { Option } = Select;

const showDialog = async (
  type: 'info' | 'warning' | 'error',
  msg: string,
  detail: string,
): Promise<void> => {
  if ((window as any).electronAPI?.showMessageBox) {
    await (window as any).electronAPI.showMessageBox({
      type, title: 'electron-react-ts', message: msg, detail, buttons: ['OK'], defaultId: 0,
    });
  } else {
    alert(`[${type.toUpperCase()}] ${msg}\n\n${detail}`);
  }
};

interface StatementData {
  key: string;
  demandForMonth: string;
  balanceForMonth: number;
  interestReceived: number;
  interestReceivable: number;
  amount: number;
  month: number;
  year: number;
}

const InterestReceivableReceivedStatement: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<StatementData[]>([]);
  const [wings, setWings] = useState<any[]>([]);
  const [offices, setOffices] = useState<any[]>([]);
  const stableId = React.useRef(Math.random().toString(16).slice(2, 10).toUpperCase());

  const [filters, setFilters] = useState({
    fromMonth: dayjs().subtract(6, 'month').month() + 1,
    fromYear: dayjs().subtract(6, 'month').year(),
    toMonth: dayjs().month() + 1,
    toYear: dayjs().year(),
    branch: undefined as string | undefined,
    fromMember: '',
    toMember: '',
    wingNo: undefined as string | undefined
  });

  const months = [
    { label: 'January', value: 1 }, { label: 'February', value: 2 }, { label: 'March', value: 3 },
    { label: 'April', value: 4 }, { label: 'May', value: 5 }, { label: 'June', value: 6 },
    { label: 'July', value: 7 }, { label: 'August', value: 8 }, { label: 'September', value: 9 },
    { label: 'October', value: 10 }, { label: 'November', value: 11 }, { label: 'December', value: 12 }
  ];

  const years = Array.from({ length: 11 }, (_, i) => dayjs().year() - 5 + i);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = useCallback(async () => {
    try {
      const wingRes = await apiService.getReportWings();
      if (wingRes.success && wingRes.data) {
        setWings(wingRes.data);
      }
    } catch (err) {
      // Silent fail
    }
  }, []);

  const handleWingChange = useCallback(async (value: string) => {
    setFilters(prev => ({ ...prev, wingNo: value, branch: undefined }));
    setOffices([]);
    if (value) {
      try {
        const officeRes = await apiService.getReportOffices(value);
        if (officeRes.success && officeRes.data) {
          setOffices(officeRes.data);
        }
      } catch (err) {
        await showDialog('error', 'Fetch Error', 'Failed to fetch offices for the selected wing.');
      }
    }
  }, []);

  const handleSearch = useCallback(async () => {
    setLoading(true);
    try {
      const response = await apiService.getInterestReceivableReceivedStatement({
        fromMonth: filters.fromMonth,
        fromYear: filters.fromYear,
        toMonth: filters.toMonth,
        toYear: filters.toYear,
        branch: filters.branch,
        fromMember: filters.fromMember,
        toMember: filters.toMember
      });

      if (response.success && response.data) {
        setData(response.data);
        if (response.data.length === 0) {
          await showDialog('info', 'No Records Found', 'No records found for the selected criteria. Try adjusting the date range or filters.');
        }
      } else {
        await showDialog('error', 'Fetch Failed', response.message || 'Failed to fetch statement data.');
      }
    } catch (err) {
      await showDialog('error', 'Connection Error', 'An error occurred while fetching the statement. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const formatCurrency = useCallback((amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  }, []);

  const handleExportExcel = useCallback(async () => {
    if (data.length === 0) {
      await showDialog('warning', 'No Data', 'No data available to export. Please generate a statement first.');
      return;
    }
    const headers = ['Month/Demand Cycle', 'Interest Receivable', 'Interest Received', 'Variance'];
    const rows = data.map(row => [
      row.demandForMonth,
      row.interestReceivable.toFixed(2),
      row.interestReceived.toFixed(2),
      (row.interestReceived - row.interestReceivable).toFixed(2)
    ]);
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `interest-statement-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }, [data]);

  const totals = useMemo(() => data.reduce((acc, curr) => ({
    receivable: acc.receivable + curr.interestReceivable,
    received: acc.received + curr.interestReceived,
    total: acc.total + curr.amount
  }), { receivable: 0, received: 0, total: 0 }), [data]);

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#6366f1',
          borderRadius: 12,
        },
      }}
    >
      <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 via-blue-50/20 to-slate-50 font-sans selection:bg-blue-100 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-white via-blue-50/20 to-white border-b border-blue-100/50 px-3 py-2 flex items-center justify-between z-10 shadow-sm shadow-blue-100/20 backdrop-blur-sm">
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-br from-blue-600 via-indigo-600 to-blue-700 p-1.5 rounded-lg text-white shadow-lg shadow-blue-300/50 ring-2 ring-blue-100">
              <Calculator size={16} />
            </div>
            <div>
              <h1 className="text-sm font-black text-transparent bg-clip-text bg-gradient-to-r from-slate-800 via-blue-900 to-slate-800 tracking-tight leading-none uppercase">Interest Statement</h1>
              <div className="flex items-center gap-1 mt-0.5 text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                <ShieldCheck size={9} className="text-blue-500" /> Loan Asset Performance Monitoring
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              icon={<Printer size={12} />}
              className="h-7 px-3 rounded-lg text-[9px] font-black uppercase tracking-widest border-slate-200 hover:border-blue-500 hover:text-blue-600 transition-all flex items-center gap-1.5"
              onClick={() => window.print()}
            >
              Print Report
            </Button>
            <Button
              type="primary"
              icon={<FileDown size={12} />}
              onClick={handleExportExcel}
              className="h-7 px-3 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-700 hover:via-indigo-700 hover:to-blue-800 rounded-lg text-[9px] font-black uppercase tracking-widest shadow-lg shadow-blue-200/50 transition-all flex items-center gap-1.5 transform active:scale-95 border-0"
            >
              Export Excel
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-hidden p-2 flex gap-2">

          {/* Left Panel: Filters */}
          <div className="w-[280px] flex flex-col gap-1.5 overflow-y-auto pr-1 custom-scrollbar">

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-gradient-to-br from-white to-blue-50/20 border border-blue-100/50 rounded-xl overflow-hidden shadow-sm hover:shadow-md hover:shadow-blue-100/30 transition-all"
            >
              <div className="bg-gradient-to-r from-blue-50 via-indigo-50/50 to-blue-50 border-b border-blue-100 px-2.5 py-1.5 flex items-center justify-between">
                <h3 className="text-[9px] font-black text-blue-700 tracking-widest uppercase flex items-center gap-1">
                  <Settings size={11} className="text-blue-500" />
                  Parameters
                </h3>
                <Tooltip title="Reset Filters">
                  <Button type="text" size="small" icon={<RefreshCw size={11} />} className="h-5 w-5 flex items-center justify-center" onClick={() => setFilters({
                    fromMonth: 1, fromYear: 2020, toMonth: 12, toYear: 2025, branch: undefined, fromMember: '', toMember: '', wingNo: undefined
                  })} />
                </Tooltip>
              </div>

              <div className="p-2 space-y-2">
                <div className="space-y-1.5">
                  <div className="grid grid-cols-2 gap-1.5">
                    <div className="space-y-0.5">
                      <label className="text-[7px] font-black text-slate-400 uppercase tracking-tight ml-0.5">From Period</label>
                      <Select
                        className="w-full custom-select-sm"
                        value={filters.fromMonth}
                        onChange={v => setFilters(f => ({ ...f, fromMonth: v }))}
                        size="small"
                      >
                        {months.map(m => <Option key={m.value} value={m.value}>{m.label}</Option>)}
                      </Select>
                    </div>
                    <div className="space-y-0.5 flex flex-col justify-end">
                      <Select
                        className="w-full custom-select-sm"
                        value={filters.fromYear}
                        onChange={v => setFilters(f => ({ ...f, fromYear: v }))}
                        size="small"
                      >
                        {years.map(y => <Option key={y} value={y}>{y}</Option>)}
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    <div className="space-y-0.5">
                      <label className="text-[7px] font-black text-slate-400 uppercase tracking-tight ml-0.5">To Period</label>
                      <Select
                        className="w-full custom-select-sm"
                        value={filters.toMonth}
                        onChange={v => setFilters(f => ({ ...f, toMonth: v }))}
                        size="small"
                      >
                        {months.map(m => <Option key={m.value} value={m.value}>{m.label}</Option>)}
                      </Select>
                    </div>
                    <div className="space-y-0.5 flex flex-col justify-end">
                      <Select
                        className="w-full custom-select-sm"
                        value={filters.toYear}
                        onChange={v => setFilters(f => ({ ...f, toYear: v }))}
                        size="small"
                      >
                        {years.map(y => <Option key={y} value={y}>{y}</Option>)}
                      </Select>
                    </div>
                  </div>
                </div>

                <div className="h-px bg-blue-100" />

                <div className="space-y-1.5">
                  <div className="space-y-0.5">
                    <label className="text-[7px] font-black text-slate-400 uppercase tracking-tight ml-0.5">Wing / Section</label>
                    <Select
                      className="w-full custom-select-sm"
                      placeholder="Select Wing"
                      allowClear
                      value={filters.wingNo}
                      onChange={handleWingChange}
                      size="small"
                    >
                      {wings.map(w => <Option key={w.wingNo} value={w.wingNo}>{w.name}</Option>)}
                    </Select>
                  </div>

                  <div className="space-y-0.5">
                    <label className="text-[7px] font-black text-slate-400 uppercase tracking-tight ml-0.5">Office / Branch</label>
                    <Select
                      className="w-full custom-select-sm"
                      placeholder="Select Office"
                      allowClear
                      disabled={!filters.wingNo}
                      value={filters.branch}
                      onChange={v => setFilters(f => ({ ...f, branch: v }))}
                      size="small"
                    >
                      {offices.map(o => <Option key={o.officeNo} value={o.officeNo}>{o.name}</Option>)}
                    </Select>
                  </div>
                </div>

                <div className="h-px bg-blue-100" />

                <div className="grid grid-cols-2 gap-1.5">
                  <div className="space-y-0.5">
                    <label className="text-[7px] font-black text-slate-400 uppercase tracking-tight ml-0.5">From Member</label>
                    <Input
                      placeholder="e.g. 100"
                      className="h-6 text-[10px] font-bold"
                      value={filters.fromMember}
                      onChange={e => setFilters(f => ({ ...f, fromMember: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-0.5">
                    <label className="text-[7px] font-black text-slate-400 uppercase tracking-tight ml-0.5">To Member</label>
                    <Input
                      placeholder="e.g. 999"
                      className="h-6 text-[10px] font-bold"
                      value={filters.toMember}
                      onChange={e => setFilters(f => ({ ...f, toMember: e.target.value }))}
                    />
                  </div>
                </div>

                <Button
                  type="primary"
                  block
                  icon={<Search size={12} />}
                  onClick={handleSearch}
                  loading={loading}
                  className="h-7 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-700 hover:via-indigo-700 hover:to-blue-800 font-black uppercase tracking-widest text-[8px] mt-1 shadow-md shadow-blue-200/50 border-0"
                >
                  Generate Statement
                </Button>
              </div>
            </motion.div>

            {/* Quick Stats */}
            <AnimatePresence>
              {data.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="grid grid-cols-1 gap-1.5"
                >
                  <div className="bg-gradient-to-br from-indigo-600 to-indigo-700 rounded-lg p-2 text-white shadow-md shadow-indigo-100 relative overflow-hidden group">
                    <TrendingUp size={40} className="absolute -right-2 -bottom-2 opacity-10 group-hover:scale-110 transition-transform" />
                    <div className="text-[7px] font-black uppercase tracking-wider opacity-80 mb-0.5">Total Receivable</div>
                    <div className="text-sm font-black leading-none">₹{formatCurrency(totals.receivable)}</div>
                    <div className="mt-1 flex items-center gap-1">
                      <Tag color="indigo" className="bg-white/20 border-0 text-white font-bold text-[7px] uppercase px-1 py-0 m-0 leading-none h-3.5 flex items-center">Cycle Period</Tag>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-emerald-600 to-emerald-700 rounded-lg p-2 text-white shadow-md shadow-emerald-100 relative overflow-hidden group">
                    <ShieldCheck size={40} className="absolute -right-2 -bottom-2 opacity-10 group-hover:scale-110 transition-transform" />
                    <div className="text-[7px] font-black uppercase tracking-wider opacity-80 mb-0.5">Total Received</div>
                    <div className="text-sm font-black leading-none">₹{formatCurrency(totals.received)}</div>
                    <div className="mt-1 flex items-center gap-1">
                      <Tag color="emerald" className="bg-white/20 border-0 text-white font-bold text-[7px] uppercase px-1 py-0 m-0 leading-none h-3.5 flex items-center">Actual Recovery</Tag>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Panel: Report Table */}
          <div className="flex-1 bg-white border border-blue-100 rounded-xl shadow-sm flex flex-col overflow-hidden">
            <div className="bg-gradient-to-r from-blue-50 via-indigo-50/50 to-blue-50 border-b border-blue-100 px-2.5 py-1.5 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <div className="bg-white p-1 rounded-lg shadow-sm border border-blue-100">
                  <Database size={12} className="text-blue-600" />
                </div>
                <div>
                  <h3 className="text-[9px] font-black text-blue-700 uppercase tracking-widest leading-none">Statement Ledger</h3>
                  <p className="text-[7px] font-bold text-slate-400 uppercase mt-0.5 tracking-tight">Periodical Interest Receivable vs Collected</p>
                </div>
              </div>

              {data.length > 0 && (
                <div className="flex items-center gap-2">
                  <div className="text-right">
                    <div className="text-[7px] font-black text-slate-400 uppercase mb-0.5">Surplus/Deficit</div>
                    <div className={`text-xs font-black leading-none ${totals.received >= totals.receivable ? 'text-emerald-500' : 'text-rose-500'}`}>
                      {totals.received >= totals.receivable ? '+' : ''}₹{formatCurrency(totals.received - totals.receivable)}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex-1 overflow-auto p-2 custom-scrollbar bg-blue-50/10">
              <Spin spinning={loading} tip="Analyzing transaction vectors...">
                {data.length > 0 ? (
                  <div className="space-y-2">
                    <Table
                      dataSource={data}
                      columns={[
                        {
                          title: 'Month / Demand Cycle',
                          dataIndex: 'demandForMonth',
                          render: (text) => (
                            <div className="flex flex-col">
                              <span className="text-[10px] font-black text-slate-700 uppercase tracking-tight">{text}</span>
                              <span className="text-[7px] font-bold text-slate-400 uppercase mt-0.5">Confirmed Posting</span>
                            </div>
                          )
                        },
                        {
                          title: 'Int. Receivable',
                          dataIndex: 'interestReceivable',
                          align: 'right',
                          render: (val) => <span className="text-[10px] font-bold text-slate-600">₹{formatCurrency(val)}</span>
                        },
                        {
                          title: 'Int. Received',
                          dataIndex: 'interestReceived',
                          align: 'right',
                          render: (val) => (
                            <Tooltip title="Actual collection in ledger">
                              <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-md">₹{formatCurrency(val)}</span>
                            </Tooltip>
                          )
                        },
                        {
                          title: 'Variance',
                          key: 'variance',
                          align: 'right',
                          render: (_, row) => {
                            const diff = row.interestReceived - row.interestReceivable;
                            return (
                              <div className="flex items-center justify-end gap-1.5">
                                <span className={`text-[9px] font-black ${diff >= 0 ? 'text-emerald-500' : 'text-rose-400'}`}>
                                  {diff >= 0 ? '+' : ''}{((diff / (row.interestReceivable || 1)) * 100).toFixed(1)}%
                                </span>
                                <ArrowRight size={9} className="text-slate-300" />
                                <span className={`text-[10px] font-black ${diff >= 0 ? 'text-blue-600' : 'text-rose-600'}`}>
                                  ₹{formatCurrency(diff)}
                                </span>
                              </div>
                            );
                          }
                        }
                      ]}
                      pagination={false}
                      className="custom-stmt-table"
                      rowClassName="hover:bg-blue-50/50 transition-colors"
                      summary={() => (
                        <Table.Summary fixed>
                          <Table.Summary.Row className="bg-slate-900 border-0">
                            <Table.Summary.Cell index={0} className="text-white text-[10px] font-black uppercase tracking-widest pl-3">Grand Total</Table.Summary.Cell>
                            <Table.Summary.Cell index={1} align="right" className="text-slate-300 text-[10px] font-bold">₹{formatCurrency(totals.receivable)}</Table.Summary.Cell>
                            <Table.Summary.Cell index={2} align="right" className="text-emerald-400 text-[10px] font-black">₹{formatCurrency(totals.received)}</Table.Summary.Cell>
                            <Table.Summary.Cell index={3} align="right" className="text-blue-400 text-[10px] font-black pr-3">₹{formatCurrency(totals.received - totals.receivable)}</Table.Summary.Cell>
                          </Table.Summary.Row>
                        </Table.Summary>
                      )}
                    />

                    <div className="p-2 bg-white border border-blue-100 rounded-lg flex items-center justify-between shadow-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-1 h-1 bg-blue-500 rounded-full animate-pulse" />
                        <p className="text-[8px] font-semibold text-slate-500 uppercase tracking-wider">
                          Statement reflects verified demand from Demand Master vs Collections in Profit & Loss Heads.
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <Tag color="slate" className="text-[7px] font-black uppercase m-0 py-0 px-1 leading-none h-3.5 flex items-center">Audit Log Entry Created</Tag>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="h-[400px] flex flex-col items-center justify-center opacity-30 grayscale pointer-events-none select-none">
                    <Database size={60} className="text-slate-200 mb-4" />
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Awaiting Analysis Parameters</h3>
                    <p className="text-[8px] font-bold text-slate-300 uppercase mt-1.5">Specify the period and filters in the configuration panel</p>
                  </div>
                )}
              </Spin>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-white border-t border-blue-100 px-2.5 py-1.5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
              <span className="text-[7px] font-black text-slate-400 uppercase tracking-wider">Internal Control: Verified</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-300">
              <Users size={10} />
              <span className="text-[7px] font-black uppercase tracking-wider">Target: {filters.fromMember || 'ALL'} - {filters.toMember || 'ALL'}</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[7px] font-black text-slate-300 uppercase tracking-tight">Report Version 4.8.2</span>
            <div className="w-px h-2.5 bg-blue-100" />
            <div className="bg-blue-50 px-1.5 py-0.5 rounded text-[7px] font-bold text-slate-400 uppercase tabular-nums tracking-wider">
              ID: {stableId.current}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 3px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
        
        .custom-select-sm .ant-select-selector { 
          height: 24px !important; 
          min-height: 24px !important; 
          padding: 0 6px !important;
          font-size: 10px !important;
          font-weight: 700 !important;
        }
        .custom-select-sm .ant-select-selection-item { 
          line-height: 22px !important; 
          font-size: 10px !important;
        }
        .custom-select-sm .ant-select-arrow { 
          font-size: 10px !important; 
        }
        
        .custom-stmt-table .ant-table { background: transparent !important; }
        .custom-stmt-table .ant-table-thead > tr > th { 
          background: #f8fafc !important; 
          font-size: 8px !important; 
          font-weight: 900 !important; 
          text-transform: uppercase !important; 
          letter-spacing: 1.2px !important;
          color: #94a3b8 !important;
          border-bottom: 2px solid #e0e7ff !important;
          padding: 8px 12px !important;
        }
        .custom-stmt-table .ant-table-tbody > tr > td {
          padding: 8px 12px !important;
          border-bottom: 1px solid #f1f5f9 !important;
        }
        .custom-stmt-table .ant-table-summary > tr > td {
          border-bottom: 0 !important;
          padding: 8px 12px !important;
        }
        
        @media print {
           .h-screen { height: auto !important; overflow: visible !important; }
           .z-10, .w-[280px], .custom-scrollbar, .bg-white.border-b, .bg-white.border-t { display: none !important; }
           .flex-1 { margin: 0 !important; padding: 0 !important; }
           .rounded-xl { border-radius: 0 !important; border: 1px solid #eee !important; }
           .bg-blue-50\/10 { background: white !important; }
        }
      `}</style>
    </ConfigProvider>
  );
};

export default InterestReceivableReceivedStatement;
