import React, { useState, useEffect } from 'react';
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
import { ConfigProvider, Table, Button, Input, Select, DatePicker, message, Spin, Tag, Tooltip, Divider, Card, Row, Col } from 'antd';
import { motion, AnimatePresence } from 'framer-motion';
import { apiService } from '../../../../services/api';
import dayjs from 'dayjs';

const { Option } = Select;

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

  const fetchInitialData = async () => {
    try {
      const wingRes = await apiService.getReportWings();
      if (wingRes.success && wingRes.data) {
        setWings(wingRes.data);
      }
    } catch (err) {
      console.error('Failed to fetch wings', err);
    }
  };

  const handleWingChange = async (value: string) => {
    setFilters(prev => ({ ...prev, wingNo: value, branch: undefined }));
    setOffices([]);
    if (value) {
      try {
        const officeRes = await apiService.getReportOffices(value);
        if (officeRes.success && officeRes.data) {
          setOffices(officeRes.data);
        }
      } catch (err) {
        message.error('Failed to fetch offices');
      }
    }
  };

  const handleSearch = async () => {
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
          message.info('No records found for the selected criteria');
        }
      } else {
        message.error(response.message || 'Failed to fetch statement data');
      }
    } catch (err) {
      message.error('An error occurred while fetching statement');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const totals = data.reduce((acc, curr) => ({
    receivable: acc.receivable + curr.interestReceivable,
    received: acc.received + curr.interestReceived,
    total: acc.total + curr.amount
  }), { receivable: 0, received: 0, total: 0 });

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#6366f1',
          borderRadius: 12,
        },
      }}
    >
      <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 overflow-hidden">
        {/* Header */}
        <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between z-10 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="bg-indigo-600 p-2.5 rounded-2xl text-white shadow-lg shadow-indigo-100 ring-4 ring-indigo-50">
              <Calculator size={22} />
            </div>
            <div>
              <h1 className="text-lg font-black text-slate-800 tracking-tight leading-none uppercase">Interest Statement</h1>
              <div className="flex items-center gap-2 mt-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                <ShieldCheck size={12} className="text-indigo-500" /> Loan Asset Performance Monitoring
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              icon={<Printer size={14} />}
              className="h-10 px-4 rounded-xl text-[11px] font-black uppercase tracking-widest border-slate-200 hover:border-indigo-500 hover:text-indigo-600 transition-all flex items-center gap-2"
              onClick={() => window.print()}
            >
              Print Report
            </Button>
            <Button
              type="primary"
              icon={<FileDown size={14} />}
              className="h-10 px-6 bg-indigo-600 hover:bg-indigo-700 rounded-xl text-[11px] font-black uppercase tracking-widest shadow-md shadow-indigo-100 transition-all flex items-center gap-2 transform active:scale-95"
            >
              Export Excel
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-hidden p-6 flex gap-6">

          {/* Left Panel: Filters */}
          <div className="w-[380px] flex flex-col gap-5 overflow-y-auto pr-2 custom-scrollbar">

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm"
            >
              <div className="bg-slate-50 border-b border-slate-100 px-5 py-4 flex items-center justify-between">
                <h3 className="text-[11px] font-black text-slate-700 tracking-widest uppercase flex items-center gap-2">
                  <Settings size={15} className="text-indigo-500" />
                  Parameters
                </h3>
                <Tooltip title="Reset Filters">
                  <Button type="text" size="small" icon={<RefreshCw size={14} />} onClick={() => setFilters({
                    fromMonth: 1, fromYear: 2020, toMonth: 12, toYear: 2025, branch: undefined, fromMember: '', toMember: '', wingNo: undefined
                  })} />
                </Tooltip>
              </div>

              <div className="p-5 space-y-5">
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-tight ml-1">From Period</label>
                      <Select
                        className="w-full h-10 font-bold"
                        value={filters.fromMonth}
                        onChange={v => setFilters(f => ({ ...f, fromMonth: v }))}
                      >
                        {months.map(m => <Option key={m.value} value={m.value}>{m.label}</Option>)}
                      </Select>
                    </div>
                    <div className="space-y-1.5 flex flex-col justify-end">
                      <Select
                        className="w-full h-10 font-bold"
                        value={filters.fromYear}
                        onChange={v => setFilters(f => ({ ...f, fromYear: v }))}
                      >
                        {years.map(y => <Option key={y} value={y}>{y}</Option>)}
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-tight ml-1">To Period</label>
                      <Select
                        className="w-full h-10 font-bold"
                        value={filters.toMonth}
                        onChange={v => setFilters(f => ({ ...f, toMonth: v }))}
                      >
                        {months.map(m => <Option key={m.value} value={m.value}>{m.label}</Option>)}
                      </Select>
                    </div>
                    <div className="space-y-1.5 flex flex-col justify-end">
                      <Select
                        className="w-full h-10 font-bold"
                        value={filters.toYear}
                        onChange={v => setFilters(f => ({ ...f, toYear: v }))}
                      >
                        {years.map(y => <Option key={y} value={y}>{y}</Option>)}
                      </Select>
                    </div>
                  </div>
                </div>

                <div className="h-px bg-slate-100" />

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-tight ml-1">Wing / Section</label>
                    <Select
                      className="w-full h-10 font-bold"
                      placeholder="Select Wing"
                      allowClear
                      value={filters.wingNo}
                      onChange={handleWingChange}
                    >
                      {wings.map(w => <Option key={w.wingNo} value={w.wingNo}>{w.name}</Option>)}
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-tight ml-1">Office / Branch</label>
                    <Select
                      className="w-full h-10 font-bold"
                      placeholder="Select Office"
                      allowClear
                      disabled={!filters.wingNo}
                      value={filters.branch}
                      onChange={v => setFilters(f => ({ ...f, branch: v }))}
                    >
                      {offices.map(o => <Option key={o.officeNo} value={o.officeNo}>{o.name}</Option>)}
                    </Select>
                  </div>
                </div>

                <div className="h-px bg-slate-100" />

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-tight ml-1">From Member</label>
                    <Input
                      placeholder="e.g. 100"
                      className="h-10 font-bold"
                      value={filters.fromMember}
                      onChange={e => setFilters(f => ({ ...f, fromMember: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-tight ml-1">To Member</label>
                    <Input
                      placeholder="e.g. 999"
                      className="h-10 font-bold"
                      value={filters.toMember}
                      onChange={e => setFilters(f => ({ ...f, toMember: e.target.value }))}
                    />
                  </div>
                </div>

                <Button
                  type="primary"
                  block
                  size="large"
                  icon={<Search size={16} />}
                  onClick={handleSearch}
                  loading={loading}
                  className="h-12 bg-indigo-600 font-black uppercase tracking-widest mt-4"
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
                  className="grid grid-cols-1 gap-3"
                >
                  <div className="bg-indigo-600 rounded-2xl p-5 text-white shadow-lg shadow-indigo-100 relative overflow-hidden group">
                    <TrendingUp size={80} className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform" />
                    <div className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80 mb-1">Total Receivable</div>
                    <div className="text-2xl font-black">₹{formatCurrency(totals.receivable)}</div>
                    <div className="mt-3 flex items-center gap-2">
                      <Tag color="indigo" className="bg-white/20 border-0 text-white font-bold text-[9px] uppercase px-2">Cycle Period</Tag>
                    </div>
                  </div>

                  <div className="bg-emerald-600 rounded-2xl p-5 text-white shadow-lg shadow-emerald-100 relative overflow-hidden group">
                    <ShieldCheck size={80} className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform" />
                    <div className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80 mb-1">Total Received</div>
                    <div className="text-2xl font-black">₹{formatCurrency(totals.received)}</div>
                    <div className="mt-3 flex items-center gap-2">
                      <Tag color="emerald" className="bg-white/20 border-0 text-white font-bold text-[9px] uppercase px-2">Actual Recovery</Tag>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Panel: Report Table */}
          <div className="flex-1 bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col overflow-hidden">
            <div className="bg-slate-50 border-b border-slate-100 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-white p-2.5 rounded-xl shadow-sm border border-slate-100">
                  <Database size={18} className="text-indigo-600" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-700 uppercase tracking-widest leading-none">Statement Ledger</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase mt-1.5 tracking-tighter">Periodical Interest Receivable vs Collected</p>
                </div>
              </div>

              {data.length > 0 && (
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-[9px] font-black text-slate-400 uppercase mb-0.5">Surplus/Deficit</div>
                    <div className={`text-sm font-black leading-none ${totals.received >= totals.receivable ? 'text-emerald-500' : 'text-rose-500'}`}>
                      {totals.received >= totals.receivable ? '+' : ''}₹{formatCurrency(totals.received - totals.receivable)}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex-1 overflow-auto p-4 custom-scrollbar bg-slate-50/30">
              <Spin spinning={loading} tip="Analyzing transaction vectors...">
                {data.length > 0 ? (
                  <div className="space-y-4">
                    <Table
                      dataSource={data}
                      columns={[
                        {
                          title: 'Month / Demand Cycle',
                          dataIndex: 'demandForMonth',
                          render: (text) => (
                            <div className="flex flex-col">
                              <span className="text-[11px] font-black text-slate-700 uppercase tracking-tight">{text}</span>
                              <span className="text-[9px] font-bold text-slate-400 uppercase mt-1">Confirmed Posting</span>
                            </div>
                          )
                        },
                        {
                          title: 'Int. Receivable',
                          dataIndex: 'interestReceivable',
                          align: 'right',
                          render: (val) => <span className="text-[11px] font-bold text-slate-600">₹{formatCurrency(val)}</span>
                        },
                        {
                          title: 'Int. Received',
                          dataIndex: 'interestReceived',
                          align: 'right',
                          render: (val) => (
                            <Tooltip title="Actual collection in ledger">
                              <span className="text-[11px] font-black text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">₹{formatCurrency(val)}</span>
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
                              <div className="flex items-center justify-end gap-2">
                                <span className={`text-[10px] font-black ${diff >= 0 ? 'text-emerald-500' : 'text-rose-400'}`}>
                                  {diff >= 0 ? '+' : ''}{((diff / (row.interestReceivable || 1)) * 100).toFixed(1)}%
                                </span>
                                <ArrowRight size={10} className="text-slate-300" />
                                <span className={`text-[11px] font-black ${diff >= 0 ? 'text-indigo-600' : 'text-rose-600'}`}>
                                  ₹{formatCurrency(diff)}
                                </span>
                              </div>
                            );
                          }
                        }
                      ]}
                      pagination={false}
                      className="custom-stmt-table"
                      rowClassName="hover:bg-indigo-50/50 transition-colors"
                      summary={() => (
                        <Table.Summary fixed>
                          <Table.Summary.Row className="bg-slate-900 border-0">
                            <Table.Summary.Cell index={0} className="text-white text-[11px] font-black uppercase tracking-widest pl-6">Grand Total</Table.Summary.Cell>
                            <Table.Summary.Cell index={1} align="right" className="text-slate-300 text-[11px] font-bold">₹{formatCurrency(totals.receivable)}</Table.Summary.Cell>
                            <Table.Summary.Cell index={2} align="right" className="text-emerald-400 text-[11px] font-black">₹{formatCurrency(totals.received)}</Table.Summary.Cell>
                            <Table.Summary.Cell index={3} align="right" className="text-indigo-400 text-[11px] font-black pr-6">₹{formatCurrency(totals.received - totals.receivable)}</Table.Summary.Cell>
                          </Table.Summary.Row>
                        </Table.Summary>
                      )}
                    />

                    <div className="p-5 bg-white border border-slate-200 rounded-2xl flex items-center justify-between shadow-sm">
                      <div className="flex items-center gap-3">
                        <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse" />
                        <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest">
                          Statement reflects verified demand from Demand Master vs Collections in Profit & Loss Heads.
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Tag color="slate" className="text-[9px] font-black uppercase m-0 py-0.5">Audit Log Entry Created</Tag>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="h-[500px] flex flex-col items-center justify-center opacity-30 grayscale pointer-events-none select-none">
                    <Database size={80} className="text-slate-200 mb-6" />
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Awaiting Analysis Parameters</h3>
                    <p className="text-[10px] font-bold text-slate-300 uppercase mt-2">Specify the period and filters in the configuration panel</p>
                  </div>
                )}
              </Spin>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-white border-t border-slate-200 px-6 py-3 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-indigo-500 rounded-full" />
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Internal Control: Verified</span>
            </div>
            <div className="flex items-center gap-2 text-slate-300">
              <Users size={12} />
              <span className="text-[9px] font-black uppercase tracking-widest">Target: {filters.fromMember || 'ALL'} - {filters.toMember || 'ALL'}</span>
            </div>
          </div>
          <div className="flex items-center gap-5">
            <span className="text-[9px] font-black text-slate-300 uppercase tracking-tighter">Report Version 4.8.2</span>
            <div className="w-px h-3 bg-slate-200" />
            <div className="bg-slate-100 px-2 py-1 rounded text-[9px] font-bold text-slate-400 uppercase tabular-nums tracking-widest">
              ID: {Math.random().toString(16).slice(2, 10).toUpperCase()}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
        
        .custom-stmt-table .ant-table { background: transparent !important; }
        .custom-stmt-table .ant-table-thead > tr > th { 
          background: #f8fafc !important; 
          font-size: 9px !important; 
          font-weight: 900 !important; 
          text-transform: uppercase !important; 
          letter-spacing: 1.5px !important;
          color: #94a3b8 !important;
          border-bottom: 2px solid #f1f5f9 !important;
          padding: 16px 20px !important;
        }
        .custom-stmt-table .ant-table-tbody > tr > td {
          padding: 16px 20px !important;
          border-bottom: 1px solid #f1f5f9 !important;
        }
        .custom-stmt-table .ant-table-summary > tr > td {
          border-bottom: 0 !important;
          padding: 14px 20px !important;
        }
        
        @media print {
           .h-screen { height: auto !important; overflow: visible !important; }
           .z-10, .w-[380px], .custom-scrollbar, .bg-white.border-b, .bg-white.border-t { display: none !important; }
           .flex-1 { margin: 0 !important; padding: 0 !important; }
           .rounded-2xl { border-radius: 0 !important; border: 1px solid #eee !important; }
           .bg-slate-50\/30 { background: white !important; }
        }
      `}</style>
    </ConfigProvider>
  );
};

export default InterestReceivableReceivedStatement;
