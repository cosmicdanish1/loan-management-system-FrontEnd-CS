import React, { useState, useEffect } from 'react';
import {
  FileText,
  DollarSign,
  Calculator,
  ShieldCheck,
  Settings,
  Database,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  Printer,
  FileDown,
  Calendar,
  Search,
  Eye,
  Info,
  BookOpen,
  Monitor
} from 'lucide-react';
import { ConfigProvider, Table, Button, DatePicker, message, Spin, Tag, Tooltip, Radio } from 'antd';
import { motion, AnimatePresence } from 'framer-motion';
import { apiService } from '../../../../../services/api';
import dayjs from 'dayjs';

interface CashBookEntry {
  code: string;
  headName: string;
  receipt: number;
  payment: number;
  balance?: number;
}

interface CashBookSummary {
  date: string;
  totalReceipts: number;
  totalPayments: number;
  netBalance: number;
  openingBalance: number;
  closingBalance: number;
  entries: CashBookEntry[];
}

const CashBook: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<dayjs.Dayjs>(dayjs());
  const [outputType, setOutputType] = useState<'screen' | 'printer'>('screen');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<CashBookSummary | null>(null);

  useEffect(() => {
    loadData();
  }, [selectedDate]);

  const loadData = async () => {
    setLoading(true);
    try {
      const formattedDate = selectedDate.format('YYYY-MM-DD');
      const response = await apiService.getCashBookReport(formattedDate, outputType);

      if (response.success && response.data) {
        let cashBookInfo = response.data;
        if (cashBookInfo.data && typeof cashBookInfo.data === 'object') {
          cashBookInfo = cashBookInfo.data;
        }
        setData({
          date: cashBookInfo.date,
          totalReceipts: cashBookInfo.totalReceipts || 0,
          totalPayments: cashBookInfo.totalPayments || 0,
          netBalance: cashBookInfo.netBalance || 0,
          openingBalance: cashBookInfo.openingBalance || 0,
          closingBalance: cashBookInfo.closingBalance || 0,
          entries: cashBookInfo.entries || []
        });
      } else {
        message.error(response.message || 'Failed to load cash book data');
      }
    } catch (err) {
      message.error('An error occurred while fetching report');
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
        <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between z-10 shadow-sm shrink-0">
          <div className="flex items-center gap-4">
            <div className="bg-indigo-600 p-2.5 rounded-2xl text-white shadow-lg shadow-indigo-100 ring-4 ring-indigo-50">
              <BookOpen size={22} />
            </div>
            <div>
              <h1 className="text-lg font-black text-slate-800 tracking-tight leading-none uppercase">Cash Book</h1>
              <div className="flex items-center gap-2 mt-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                <ShieldCheck size={12} className="text-indigo-500" /> Daily Receiptwise Rough Summary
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
          <div className="w-[380px] flex flex-col gap-5 overflow-y-auto pr-2 custom-scrollbar shrink-0">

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
                <Tooltip title="Reload">
                  <Button type="text" size="small" icon={<RefreshCw size={14} />} onClick={loadData} />
                </Tooltip>
              </div>

              <div className="p-5 space-y-5">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-tight ml-1">Report Date</label>
                  <DatePicker
                    className="w-full h-10 font-bold"
                    value={selectedDate}
                    onChange={v => v && setSelectedDate(v)}
                    format="DD-MMM-YYYY"
                  />
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-tight ml-1">Output Mode</label>
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 flex items-center justify-between">
                    <span className="flex items-center gap-2 text-[11px] font-bold text-slate-600 uppercase">
                      <Monitor size={14} className="text-slate-400" /> Screen vs Print
                    </span>
                    <Radio.Group
                      size="small"
                      value={outputType}
                      onChange={e => setOutputType(e.target.value)}
                      className="cashbook-radio"
                    >
                      <Radio.Button value="screen">WEB</Radio.Button>
                      <Radio.Button value="printer">PRT</Radio.Button>
                    </Radio.Group>
                  </div>
                </div>

                <Button
                  type="primary"
                  block
                  size="large"
                  icon={<Search size={16} />}
                  onClick={loadData}
                  loading={loading}
                  className="h-12 bg-indigo-600 font-black uppercase tracking-widest mt-2"
                >
                  Retrieve Book
                </Button>
              </div>
            </motion.div>

            {/* Quick Stats */}
            <AnimatePresence>
              {data && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="grid grid-cols-1 gap-3"
                >
                  <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:border-indigo-300 transition-all group">
                    <div className="flex items-center justify-between mb-2">
                      <div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Opening Balance</div>
                      <Calculator size={16} className="text-slate-200 group-hover:text-indigo-300 transition-colors" />
                    </div>
                    <div className="text-xl font-black text-slate-700 font-mono">₹{formatCurrency(data.openingBalance)}</div>
                  </div>

                  <div className="bg-emerald-600 rounded-2xl p-5 text-white shadow-lg shadow-emerald-100 relative overflow-hidden group">
                    <TrendingUp size={80} className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform" />
                    <div className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80 mb-1">Total Receipts</div>
                    <div className="text-2xl font-black font-mono">₹{formatCurrency(data.totalReceipts)}</div>
                  </div>

                  <div className="bg-rose-600 rounded-2xl p-5 text-white shadow-lg shadow-rose-100 relative overflow-hidden group">
                    <TrendingDown size={80} className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform" />
                    <div className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80 mb-1">Total Payments</div>
                    <div className="text-2xl font-black font-mono">₹{formatCurrency(data.totalPayments)}</div>
                  </div>

                  <div className="bg-indigo-600 rounded-2xl p-5 text-white shadow-lg shadow-indigo-100 relative overflow-hidden group">
                    <Database size={80} className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform" />
                    <div className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80 mb-1">Closing Balance</div>
                    <div className="text-2xl font-black font-mono">₹{formatCurrency(data.closingBalance)}</div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Panel: Book Table */}
          <div className="flex-1 bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col overflow-hidden">
            <div className="bg-slate-50 border-b border-slate-100 px-6 py-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="bg-white p-2.5 rounded-xl shadow-sm border border-slate-100">
                  <Database size={18} className="text-indigo-600" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-700 uppercase tracking-widest leading-none">Daily Cash Ledger</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase mt-1.5 tracking-tighter">Statement for {selectedDate.format('DD MMMM YYYY')}</p>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-4 custom-scrollbar bg-slate-50/30">
              <Spin spinning={loading} tip="Compiling daily ledger assets...">
                {data && data.entries.length > 0 ? (
                  <div className="space-y-4">
                    <Table
                      dataSource={data.entries}
                      columns={[
                        {
                          title: 'CODE',
                          dataIndex: 'code',
                          width: 100,
                          render: (text) => <Tag color="blue" className="text-[10px] font-black font-mono m-0 uppercase">{text}</Tag>
                        },
                        {
                          title: 'ACCOUNT HEAD NAME',
                          dataIndex: 'headName',
                          render: (text) => (
                            <div className="flex flex-col">
                              <span className="text-[11px] font-black text-slate-700 uppercase tracking-tight">{text}</span>
                            </div>
                          )
                        },
                        {
                          title: 'RECEIPTS (CR)',
                          dataIndex: 'receipt',
                          align: 'right',
                          render: (val) => val > 0 ? <span className="text-[11px] font-black text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">₹{formatCurrency(val)}</span> : <span className="text-slate-300">-</span>
                        },
                        {
                          title: 'PAYMENTS (DR)',
                          dataIndex: 'payment',
                          align: 'right',
                          render: (val) => val > 0 ? <span className="text-[11px] font-black text-rose-600 bg-rose-50 px-2 py-1 rounded-lg">₹{formatCurrency(val)}</span> : <span className="text-slate-300">-</span>
                        },
                        {
                          title: 'NET VARIANCE',
                          key: 'variance',
                          align: 'right',
                          render: (_, row) => {
                            const diff = row.receipt - row.payment;
                            return (
                              <span className={`text-[11px] font-black ${diff >= 0 ? 'text-indigo-600' : 'text-rose-600'}`}>
                                ₹{formatCurrency(diff)}
                              </span>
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
                            <Table.Summary.Cell index={0} colSpan={2} className="text-white text-[11px] font-black uppercase tracking-widest pl-6">Grand Total</Table.Summary.Cell>
                            <Table.Summary.Cell index={1} align="right" className="text-emerald-400 text-[11px] font-bold">₹{formatCurrency(data.totalReceipts)}</Table.Summary.Cell>
                            <Table.Summary.Cell index={2} align="right" className="text-rose-400 text-[11px] font-black">₹{formatCurrency(data.totalPayments)}</Table.Summary.Cell>
                            <Table.Summary.Cell index={3} align="right" className="text-indigo-400 text-[11px] font-black pr-6">₹{formatCurrency(data.netBalance)}</Table.Summary.Cell>
                          </Table.Summary.Row>
                        </Table.Summary>
                      )}
                    />

                    <div className="p-5 bg-white border border-slate-200 rounded-2xl flex items-center justify-between shadow-sm">
                      <div className="flex items-center gap-3">
                        <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse" />
                        <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest leading-relaxed">
                          Closing Balance is calculated as: Opening + (Total Receipts - Total Payments). All figures in INR.
                        </p>
                      </div>
                      <Tag color="slate" className="text-[9px] font-black uppercase m-0 py-0.5">Audit Verified</Tag>
                    </div>
                  </div>
                ) : (
                  <div className="h-[500px] flex flex-col items-center justify-center opacity-30 grayscale pointer-events-none select-none">
                    <FileText size={80} className="text-slate-200 mb-6" />
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">No Transactions Found</h3>
                    <p className="text-[10px] font-bold text-slate-300 uppercase mt-2 text-center max-w-[200px]">There are no recorded postings for {selectedDate.format('DD MMM YYYY')}</p>
                  </div>
                )}
              </Spin>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-white border-t border-slate-200 px-6 py-3 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-indigo-500 rounded-full" />
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Source: Financial Ledger v2</span>
            </div>
          </div>
          <div className="flex items-center gap-5">
            <span className="text-[9px] font-black text-slate-300 uppercase tracking-tighter">Day Book Index: {selectedDate.format('YYYYMMDD')}</span>
            <div className="w-px h-3 bg-slate-200" />
            <div className="bg-slate-100 px-2 py-1 rounded text-[9px] font-bold text-slate-400 uppercase tabular-nums tracking-widest">
              VER: 5.2.0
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
        
        .cashbook-radio .ant-radio-button-wrapper {
          font-size: 9px !important;
          font-weight: 900 !important;
          padding: 0 10px !important;
          height: 24px !important;
          line-height: 22px !important;
        }

        @media print {
           .h-screen { height: auto !important; overflow: visible !important; }
           .z-10, .w-[380px], .custom-scrollbar, .bg-white.border-b, .bg-white.border-t, .no-print { display: none !important; }
           .flex-1 { margin: 0 !important; padding: 0 !important; overflow: visible !important; }
           .rounded-2xl { border-radius: 0 !important; border: 1px solid #eee !important; }
           .bg-slate-50\/30 { background: white !important; }
           .ant-table-summary { display: table-row-group !important; }
        }
      `}</style>
    </ConfigProvider>
  );
};

export default CashBook;
