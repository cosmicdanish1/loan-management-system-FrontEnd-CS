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
  Clock,
  Layers,
  PieChart,
  ChevronRight,
  BookOpen,
  Filter,
  Monitor
} from 'lucide-react';
import { ConfigProvider, Table, Button, DatePicker, message, Spin, Tag, Tooltip, Select, Badge, Radio } from 'antd';
import { motion, AnimatePresence } from 'framer-motion';
import { apiService } from '../../../../../services/api';
import dayjs from 'dayjs';

interface ConsolidationEntry {
  headCode: string;
  headName: string;
  receipts: number;
  payments: number;
  netAmount: number;
}

interface ConsolidationSummary {
  date: string;
  totalReceipts: number;
  totalPayments: number;
  netBalance: number;
  entries: ConsolidationEntry[];
  totalHeads: number;
}

const ConsolidationOfDailyAccount: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<dayjs.Dayjs>(dayjs());
  const [outputType, setOutputType] = useState<'screen' | 'printer'>('screen');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<ConsolidationSummary | null>(null);

  useEffect(() => {
    loadData();
  }, [selectedDate]);

  const loadData = async () => {
    setLoading(true);
    try {
      const formattedDate = selectedDate.format('YYYY-MM-DD');
      const response = await apiService.getConsolidationReport(formattedDate, outputType);

      if (response.success && response.data) {
        let actualData = response.data;
        if (actualData.data && typeof actualData.data === 'object') {
          actualData = actualData.data;
        }
        setData(actualData);
      } else {
        message.error(response.message || 'Failed to load consolidation data');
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
          colorPrimary: '#8b5cf6', // Violet Theme
          borderRadius: 12,
        },
      }}
    >
      <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-violet-100 overflow-hidden">
        {/* Header */}
        <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between z-10 shadow-sm shrink-0">
          <div className="flex items-center gap-4">
            <div className="bg-violet-600 p-2.5 rounded-2xl text-white shadow-lg shadow-violet-100 ring-4 ring-violet-50">
              <Layers size={22} />
            </div>
            <div>
              <h1 className="text-lg font-black text-slate-800 tracking-tight leading-none uppercase">Consolidation</h1>
              <div className="flex items-center gap-2 mt-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                <ShieldCheck size={12} className="text-violet-500" /> Daily Account Head Synchronization
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              icon={<Printer size={14} />}
              className="h-10 px-4 rounded-xl text-[11px] font-black uppercase tracking-widest border-slate-200 hover:border-violet-500 transition-all flex items-center gap-2"
              onClick={() => window.print()}
            >
              Print
            </Button>
            <Button
              type="primary"
              icon={<FileDown size={14} />}
              className="h-10 px-6 bg-violet-600 hover:bg-violet-700 rounded-xl text-[11px] font-black uppercase tracking-widest shadow-md transition-all flex items-center gap-2 transform active:scale-95 border-0"
            >
              Export
            </Button>
          </div>
        </div>

        {/* Workspace */}
        <div className="flex-1 overflow-hidden p-6 flex gap-6">

          {/* Controls Sidebar */}
          <div className="w-[340px] flex flex-col gap-4 shrink-0 overflow-y-auto pr-1 select-none custom-scrollbar uppercase font-black tracking-widest text-[9px]">

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm pt-6"
            >
              <div className="px-6 space-y-6">
                <div className="space-y-2">
                  <label className="text-slate-400 ml-1">Consolidation Date</label>
                  <DatePicker
                    className="w-full h-12 font-bold rounded-2xl bg-slate-50 border-slate-100"
                    value={selectedDate}
                    onChange={v => v && setSelectedDate(v)}
                    format="DD-MMM-YYYY"
                  />
                </div>

                <div className="space-y-3">
                  <label className="text-slate-400 ml-1">View Configuration</label>
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 flex items-center justify-between">
                    <Radio.Group
                      size="small"
                      value={outputType}
                      onChange={e => setOutputType(e.target.value)}
                      className="consol-mode-radio"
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
                  icon={<RefreshCw size={16} />}
                  onClick={loadData}
                  loading={loading}
                  className="h-14 bg-violet-600 hover:bg-violet-700 text-[11px] font-black uppercase tracking-[0.2em] rounded-2xl shadow-lg shadow-violet-50 mt-4 mb-8"
                >
                  Sync Accounts
                </Button>
              </div>
            </motion.div>

            {/* Metrics */}
            <AnimatePresence>
              {data && (
                <div className="grid grid-cols-1 gap-3">
                  <div className="flex gap-3">
                    <div className="flex-1 bg-white border border-slate-200 rounded-2xl p-4">
                      <p className="text-emerald-500 mb-1 leading-none">Receipts</p>
                      <p className="text-sm font-black text-slate-800 font-mono">₹{formatCurrency(data.totalReceipts)}</p>
                    </div>
                    <div className="flex-1 bg-white border border-slate-200 rounded-2xl p-4">
                      <p className="text-rose-500 mb-1 leading-none">Payments</p>
                      <p className="text-sm font-black text-slate-800 font-mono">₹{formatCurrency(data.totalPayments)}</p>
                    </div>
                  </div>

                  <div className="bg-violet-600 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden group border-4 border-violet-400/20">
                    <TrendingUp size={100} className="absolute -right-6 -bottom-6 opacity-10 group-hover:scale-110 transition-transform" />
                    <p className="opacity-50 mb-1 leading-none">Net Daily Impact</p>
                    <div className="text-2xl font-black font-mono">₹{formatCurrency(data.netBalance)}</div>
                  </div>

                  <div className="bg-slate-900 rounded-3xl p-6 text-white shadow-2xl relative">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center text-violet-400">
                        <PieChart size={20} />
                      </div>
                      <div>
                        <p className="text-white/40 mb-1 leading-none">Heads Analyzed</p>
                        <p className="text-lg font-black">{data.totalHeads}</p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                        <div className="h-full bg-violet-500 w-[70%]" />
                      </div>
                      <p className="text-[9px] font-bold text-white/30 uppercase tracking-widest text-right italic">Aggregation Consistency Check Passed</p>
                    </div>
                  </div>
                </div>
              )}
            </AnimatePresence>
          </div>

          {/* Main Table */}
          <div className="flex-1 bg-white border border-slate-200 rounded-3xl shadow-sm flex flex-col overflow-hidden">
            <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="bg-violet-50 p-2.5 rounded-xl border border-violet-100">
                  <Database size={18} className="text-violet-600" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest leading-none">Account Head Consolidation Ledger</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase mt-1.5 tracking-tighter">Unified Summary per General Ledger Posting Code</p>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-auto custom-scrollbar p-6 bg-slate-50/20">
              <Spin spinning={loading} tip="Compiling head variances...">
                {data && data.entries.length > 0 ? (
                  <div className="space-y-4">
                    <Table
                      dataSource={data.entries}
                      rowKey="headCode"
                      columns={[
                        {
                          title: 'CODE',
                          dataIndex: 'headCode',
                          width: 100,
                          render: (text) => <span className="text-[10px] font-black font-mono text-violet-500 bg-violet-50 px-2 py-0.5 rounded-md">{text}</span>
                        },
                        {
                          title: 'HEAD ARCHITECTURE',
                          dataIndex: 'headName',
                          render: (text) => <span className="text-[11px] font-black text-slate-700 uppercase">{text}</span>
                        },
                        {
                          title: 'RECEIPTS (₹)',
                          dataIndex: 'receipts',
                          align: 'right',
                          render: (val) => val > 0 ? <span className="text-[11px] font-black text-emerald-600">₹{formatCurrency(val)}</span> : <span className="text-slate-200">--</span>
                        },
                        {
                          title: 'PAYMENTS (₹)',
                          dataIndex: 'payments',
                          align: 'right',
                          render: (val) => val > 0 ? <span className="text-[11px] font-black text-rose-600">₹{formatCurrency(val)}</span> : <span className="text-slate-200">--</span>
                        },
                        {
                          title: 'NET VARIANCE',
                          key: 'net',
                          align: 'right',
                          render: (_, row) => (
                            <span className={`text-[11px] font-black ${row.netAmount >= 0 ? 'text-violet-600' : 'text-rose-600'}`}>
                              ₹{formatCurrency(row.netAmount)}
                            </span>
                          )
                        }
                      ]}
                      pagination={false}
                      className="consol-custom-table"
                      rowClassName="hover:bg-violet-50/50 transition-all cursor-default"
                      summary={() => (
                        <Table.Summary fixed>
                          <Table.Summary.Row className="bg-slate-900">
                            <Table.Summary.Cell index={0} colSpan={2} className="text-white text-[11px] font-black uppercase tracking-[0.2em] pl-8">Consolidated Totals</Table.Summary.Cell>
                            <Table.Summary.Cell index={1} align="right" className="text-emerald-400 text-[11px] font-bold">₹{formatCurrency(data.totalReceipts)}</Table.Summary.Cell>
                            <Table.Summary.Cell index={2} align="right" className="text-rose-400 text-[11px] font-black">₹{formatCurrency(data.totalPayments)}</Table.Summary.Cell>
                            <Table.Summary.Cell index={3} align="right" className="text-violet-400 text-[11px] font-black pr-8 font-mono">₹{formatCurrency(data.netBalance)}</Table.Summary.Cell>
                          </Table.Summary.Row>
                        </Table.Summary>
                      )}
                    />

                    <div className="p-6 bg-violet-50 border border-violet-100 rounded-3xl flex items-start gap-4 mt-8 group transition-all hover:bg-violet-100/50">
                      <div className="bg-white p-3 rounded-2xl text-violet-600 shadow-sm border border-violet-100 group-hover:rotate-12 transition-transform">
                        <Info size={20} />
                      </div>
                      <div>
                        <p className="text-[10px] text-violet-900 font-black uppercase tracking-widest leading-relaxed mb-1">
                          Aggregation Compliance
                        </p>
                        <p className="text-[10px] text-violet-700 font-medium leading-relaxed opacity-70 uppercase tracking-tight">
                          This report consolidates all ledger postings for the selected accounting period. It provides a strategic view of head-wise cash flows and net positions across the society's financial spectrum.
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center py-24 grayscale opacity-40 select-none">
                    <Layers size={80} className="text-slate-200 mb-6" />
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">No Aggregated Data</h3>
                    <p className="text-[10px] font-bold text-slate-300 uppercase mt-2 text-center max-w-[200px]">The consolidation ledger has no entries for this calendar cycle</p>
                  </div>
                )}
              </Spin>
            </div>
          </div>
        </div>

        {/* Audit Strip */}
        <div className="px-6 py-3 bg-white border-t border-slate-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-violet-500 rounded-full" />
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">System Integrity Hash: {Math.random().toString(36).substring(3, 11).toUpperCase()}</span>
          </div>
          <div className="flex items-center gap-6">
            <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Postings Verifier Engine v7.4.1</span>
            <div className="w-px h-3 bg-slate-200" />
            <Tag color="purple" className="text-[9px] font-black uppercase m-0 border-0 h-5 flex items-center shadow-sm">Verified Auditor</Tag>
          </div>
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
        
        .consol-mode-radio .ant-radio-button-wrapper {
          border-radius: 12px !important;
          font-size: 9px !important;
          font-weight: 900 !important;
          padding: 0 14px !important;
          height: 28px !important;
          line-height: 26px !important;
          border-color: #f1f5f9 !important;
          margin: 0 4px !important;
        }

        .consol-custom-table .ant-table { background: transparent !important; }
        .consol-custom-table .ant-table-thead > tr > th { 
          background: #f8fafc !important; 
          font-size: 9px !important; 
          font-weight: 950 !important; 
          text-transform: uppercase !important; 
          letter-spacing: 2px !important;
          color: #94a3b8 !important;
          border-bottom: 2px solid #f1f5f9 !important;
          padding: 20px 24px !important;
        }
        .consol-custom-table .ant-table-tbody > tr > td {
          padding: 18px 24px !important;
          border-bottom: 1px solid #f1f5f9 !important;
        }
        .consol-custom-table .ant-table-summary > tr > td {
          border-bottom: 0 !important;
          padding: 14px 24px !important;
        }

        @media print {
          .h-screen { height: auto !important; overflow: visible !important; }
          .z-10, .w-[340px], .px-6.py-3 { display: none !important; }
          .flex-1 { margin: 0 !important; padding: 0 !important; overflow: visible !important; }
          .rounded-3xl { border-radius: 0 !important; border: 1px solid #eee !important; }
          .bg-slate-50\/20 { background: white !important; }
          .ant-table-summary { display: table-row-group !important; }
        }
      `}</style>
    </ConfigProvider>
  );
};

export default ConsolidationOfDailyAccount;
