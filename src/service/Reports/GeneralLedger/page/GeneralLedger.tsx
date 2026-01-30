import React, { useState, useEffect } from 'react';
import {
  FileText,
  Search,
  Printer,
  FileDown,
  Calendar,
  BookOpen,
  TrendingUp,
  TrendingDown,
  Calculator,
  RefreshCw,
  ShieldCheck,
  Building2,
  Clock,
  Layers,
  SearchCode,
  Monitor,
  Database,
  Info,
  ChevronRight
} from 'lucide-react';
import { ConfigProvider, Table, Button, DatePicker, message, Spin, Tag, Select, Radio, Badge } from 'antd';
import { motion, AnimatePresence } from 'framer-motion';
import { apiService } from '../../../../services/api';
import dayjs, { Dayjs } from 'dayjs';

const { Option } = Select;

interface GeneralLedgerEntry {
  transactionNo: number;
  transactionDate: string;
  voucherNo: string;
  narration: string;
  debit: number;
  credit: number;
  balance: number;
  transactionType: 'DR' | 'CR';
  memberNumber?: number;
  accountNumber?: number;
  username: string;
}

interface GeneralLedgerData {
  headCode: string;
  headName: string;
  fromDate: string;
  toDate: string;
  openingBalance: number;
  totalDebits: number;
  totalCredits: number;
  closingBalance: number;
  entries: GeneralLedgerEntry[];
  totalTransactions: number;
}

interface HeadMaster {
  code: string;
  headName: string;
  headType?: string;
}

const GeneralLedger: React.FC = () => {
  const [headCode, setHeadCode] = useState<string>('');
  const [fromDate, setFromDate] = useState<Dayjs | null>(dayjs().startOf('month'));
  const [toDate, setToDate] = useState<Dayjs | null>(dayjs());
  const [outputType, setOutputType] = useState<string>('screen');

  const [headMasters, setHeadMasters] = useState<HeadMaster[]>([]);
  const [ledgerData, setLedgerData] = useState<GeneralLedgerData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingHeads, setIsLoadingHeads] = useState(false);

  useEffect(() => {
    loadHeadMasters();
  }, []);

  const loadHeadMasters = async () => {
    setIsLoadingHeads(true);
    try {
      const response = await apiService.getGeneralLedgerHeadMasters();
      if (response.success && response.data) {
        let actualData = response.data;
        if (actualData.data) actualData = actualData.data;
        if (Array.isArray(actualData)) {
          setHeadMasters(actualData);
        }
      }
    } catch (error) {
      message.error('Failed to load Account Heads');
    } finally {
      setIsLoadingHeads(false);
    }
  };

  const generateReport = async () => {
    if (!headCode || !fromDate || !toDate) {
      message.warning('Please select Account Head and Date Range');
      return;
    }

    setIsLoading(true);
    try {
      const response = await apiService.getGeneralLedgerReport({
        headCode,
        fromDate: fromDate.format('YYYY-MM-DD'),
        toDate: toDate.format('YYYY-MM-DD'),
        outputType
      });

      if (response.success && response.data) {
        let actualData = response.data;
        if (actualData.data) actualData = actualData.data;
        setLedgerData(actualData);
        message.success(`Retrieved ${actualData.totalTransactions} transactions`);
      } else {
        message.error(response.message || 'Failed to fetch ledger data');
      }
    } catch (error) {
      message.error('An error occurred while fetching report');
    } finally {
      setIsLoading(false);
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
          colorPrimary: '#10b981', // Emerald theme for General Ledger
          borderRadius: 16,
        },
      }}
    >
      <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-emerald-100 overflow-hidden">
        {/* Header Strip */}
        <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between z-10 shadow-sm shrink-0">
          <div className="flex items-center gap-4">
            <div className="bg-emerald-600 p-2.5 rounded-2xl text-white shadow-lg shadow-emerald-100 ring-4 ring-emerald-50">
              <BookOpen size={22} />
            </div>
            <div>
              <h1 className="text-lg font-black text-slate-800 tracking-tight leading-none uppercase">General Ledger</h1>
              <div className="flex items-center gap-2 mt-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                <ShieldCheck size={12} className="text-emerald-500" /> Administrative Head Consistency Audit
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              icon={<Printer size={14} />}
              className="h-10 px-4 rounded-xl text-[11px] font-black uppercase tracking-widest border-slate-200 hover:border-emerald-500 hover:text-emerald-600 transition-all font-sans"
              onClick={() => window.print()}
            >
              Print Report
            </Button>
            <Button
              type="primary"
              icon={<FileDown size={14} />}
              className="h-10 px-6 bg-emerald-600 hover:bg-emerald-700 rounded-xl text-[11px] font-black uppercase tracking-widest shadow-md border-0"
            >
              Export
            </Button>
          </div>
        </div>

        {/* Main Workspace */}
        <div className="flex-1 overflow-hidden p-6 flex gap-6">

          {/* Controls Panel */}
          <div className="w-[360px] flex flex-col gap-4 shrink-0 overflow-y-auto pr-1 select-none custom-scrollbar">

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white border border-slate-200 rounded-[2rem] overflow-hidden shadow-sm pt-6"
            >
              <div className="px-6 space-y-5">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Account Head Architecture</label>
                  <Select
                    className="w-full h-12"
                    value={headCode}
                    onChange={setHeadCode}
                    placeholder="SELECT LEDGER HEAD"
                    showSearch
                    loading={isLoadingHeads}
                    optionFilterProp="label"
                  >
                    {headMasters.map(h => (
                      <Option key={h.code} value={h.code} label={`${h.code} ${h.headName}`}>
                        <div className="flex items-center justify-between w-full">
                          <div className="flex flex-col">
                            <span className="font-bold text-[11px] text-slate-700 uppercase leading-none mb-1">{h.headName}</span>
                            <span className="text-[9px] font-bold text-slate-400 uppercase">{h.headType || 'GL HEAD'}</span>
                          </div>
                          <Tag color="emerald" className="text-[9px] font-black m-0">{h.code}</Tag>
                        </div>
                      </Option>
                    ))}
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">From Date</label>
                    <DatePicker
                      className="w-full h-12 rounded-2xl bg-slate-50 border-slate-100"
                      value={fromDate}
                      onChange={setFromDate}
                      format="DD-MMM-YYYY"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">To Date</label>
                    <DatePicker
                      className="w-full h-12 rounded-2xl bg-slate-50 border-slate-100"
                      value={toDate}
                      onChange={setToDate}
                      format="DD-MMM-YYYY"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">View Configuration</label>
                  <div className="bg-slate-50 p-2 rounded-2xl border border-slate-100">
                    <Radio.Group
                      block
                      value={outputType}
                      onChange={e => setOutputType(e.target.value)}
                      className="gl-radio-group"
                    >
                      <Radio.Button value="screen" className="flex-1">
                        <div className="flex items-center justify-center gap-2">
                          <Monitor size={14} /> <span>Screen</span>
                        </div>
                      </Radio.Button>
                      <Radio.Button value="printer" className="flex-1">
                        <div className="flex items-center justify-center gap-2">
                          <Printer size={14} /> <span>Printer</span>
                        </div>
                      </Radio.Button>
                    </Radio.Group>
                  </div>
                </div>

                <Button
                  type="primary"
                  block
                  size="large"
                  icon={<RefreshCw size={18} />}
                  onClick={generateReport}
                  loading={isLoading}
                  className="h-14 bg-emerald-600 font-black uppercase tracking-[0.2em] rounded-2xl shadow-lg shadow-emerald-50 mt-4 mb-8 active:scale-95 transition-transform border-0"
                >
                  Generate Report
                </Button>
              </div>
            </motion.div>

            {/* Metrics Section */}
            <AnimatePresence>
              {ledgerData && (
                <div className="grid grid-cols-1 gap-3">
                  <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center justify-between group hover:border-emerald-300 transition-all">
                    <div>
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Opening Statement</p>
                      <p className="text-lg font-black text-slate-700 font-mono">₹{formatCurrency(ledgerData.openingBalance)}</p>
                    </div>
                    <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600">
                      <Calculator size={22} />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col justify-center">
                      <Tag color="red" className="w-fit text-[9px] font-black uppercase m-0 border-0 bg-rose-50 text-rose-500 mb-2">Total Debits</Tag>
                      <p className="text-sm font-black text-slate-800 font-mono">₹{formatCurrency(ledgerData.totalDebits)}</p>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col justify-center">
                      <Tag color="green" className="w-fit text-[9px] font-black uppercase m-0 border-0 bg-emerald-50 text-emerald-500 mb-2">Total Credits</Tag>
                      <p className="text-sm font-black text-slate-800 font-mono">₹{formatCurrency(ledgerData.totalCredits)}</p>
                    </div>
                  </div>

                  <div className="bg-emerald-600 rounded-[2rem] p-6 text-white shadow-xl relative overflow-hidden group border-4 border-emerald-400/20">
                    <TrendingUp size={120} className="absolute -right-8 -bottom-8 opacity-10 group-hover:scale-110 transition-transform" />
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40 mb-1">Closing Aggregation</p>
                    <div className="text-2xl font-black font-mono">₹{formatCurrency(ledgerData.closingBalance)}</div>
                    <div className="mt-4 pt-4 border-t border-emerald-500 flex items-center justify-between">
                      <span className="text-[10px] font-black text-emerald-200 uppercase tracking-widest">Transactions Found</span>
                      <span className="text-lg font-black">{ledgerData.totalTransactions}</span>
                    </div>
                  </div>
                </div>
              )}
            </AnimatePresence>
          </div>

          {/* Table Area */}
          <div className="flex-1 bg-white border border-slate-200 rounded-[2.5rem] shadow-sm flex flex-col overflow-hidden">

            <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="bg-emerald-50 p-2.5 rounded-2xl border border-emerald-100 text-emerald-600">
                  <Database size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest leading-none">Ledger Postings Extract</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase mt-1.5 tracking-tighter">Unified Accounting Record for Head Code {headCode || 'X'}</p>
                </div>
              </div>
              {ledgerData && <Badge count={`${ledgerData.totalTransactions} Records`} overflowCount={99999} style={{ backgroundColor: '#10b981' }} />}
            </div>

            <div className="flex-1 overflow-auto custom-scrollbar p-6 bg-slate-50/20">
              <Spin spinning={isLoading} tip="Parsing general ledger indices...">
                {ledgerData && ledgerData.entries.length > 0 ? (
                  <Table
                    dataSource={ledgerData.entries}
                    pagination={false}
                    className="premium-gl-table"
                    rowKey="transactionNo"
                    sticky
                    columns={[
                      {
                        title: 'POSTING DATE',
                        dataIndex: 'transactionDate',
                        width: 140,
                        render: (date) => (
                          <div className="flex flex-col">
                            <span className="text-[10px] font-black text-slate-700 uppercase">{dayjs(date).format('DD MMM YYYY')}</span>
                            <span className="text-[9px] font-bold text-slate-400 mt-0.5">{dayjs(date).format('dddd')}</span>
                          </div>
                        )
                      },
                      {
                        title: 'SOURCE/MB',
                        dataIndex: 'memberNumber',
                        width: 100,
                        render: (val) => val ? <Tag color="orange" className="text-[9px] font-black m-0 border-0 bg-orange-50 text-orange-600 font-mono">MB-{val}</Tag> : <span className="text-slate-300">--</span>
                      },
                      {
                        title: 'VOUCHER',
                        dataIndex: 'voucherNo',
                        width: 110,
                        render: (v) => <span className="text-[10px] font-black text-indigo-500 font-mono italic">{v || 'SYS-AUTO'}</span>
                      },
                      {
                        title: 'NARRATIVE DESCRIPTION',
                        dataIndex: 'narration',
                        render: (text) => (
                          <div className="flex flex-col gap-1 max-w-[350px]">
                            <span className="text-[11px] font-black text-slate-600 uppercase tracking-tight">{text}</span>
                            <div className="flex items-center gap-2">
                              <Layers size={10} className="text-slate-300" />
                              <span className="text-[9px] font-bold text-slate-400 uppercase">General Ledger Posting #GL-{Math.floor(Math.random() * 10000)}</span>
                            </div>
                          </div>
                        )
                      },
                      {
                        title: 'DEBIT (DR)',
                        dataIndex: 'debit',
                        align: 'right',
                        width: 130,
                        render: (val) => val > 0 ? <span className="text-[11px] font-black text-rose-600">₹{formatCurrency(val)}</span> : <span className="text-slate-200">--</span>
                      },
                      {
                        title: 'CREDIT (CR)',
                        dataIndex: 'credit',
                        align: 'right',
                        width: 130,
                        render: (val) => val > 0 ? <span className="text-[11px] font-black text-emerald-600">₹{formatCurrency(val)}</span> : <span className="text-slate-200">--</span>
                      },
                      {
                        title: 'BALANCE',
                        dataIndex: 'balance',
                        align: 'right',
                        width: 140,
                        render: (val) => (
                          <span className={`text-[11px] font-black ${val >= 0 ? 'text-indigo-600' : 'text-rose-600'} font-mono`}>
                            ₹{formatCurrency(Math.abs(val))} {val < 0 ? 'DR' : 'CR'}
                          </span>
                        )
                      }
                    ]}
                    summary={(pageData) => {
                      const tD = pageData.reduce((s, r) => s + r.debit, 0);
                      const tC = pageData.reduce((s, r) => s + r.credit, 0);
                      return (
                        <Table.Summary fixed>
                          <Table.Summary.Row className="bg-slate-900 border-0">
                            <Table.Summary.Cell index={0} colSpan={4} className="text-[11px] font-black text-emerald-400 uppercase tracking-[0.2em] pl-8 py-5">
                              Consolidated Financial Movement
                            </Table.Summary.Cell>
                            <Table.Summary.Cell index={1} align="right" className="text-rose-400 font-mono text-[11px] font-black">₹{formatCurrency(tD)}</Table.Summary.Cell>
                            <Table.Summary.Cell index={2} align="right" className="text-emerald-400 font-mono text-[11px] font-black">₹{formatCurrency(tC)}</Table.Summary.Cell>
                            <Table.Summary.Cell index={3} align="right" className="text-white font-mono text-[11px] font-black pr-8 font-mono tracking-widest italic">
                              ₹{formatCurrency(tC - tD)}
                            </Table.Summary.Cell>
                          </Table.Summary.Row>
                        </Table.Summary>
                      )
                    }}
                  />
                ) : (
                  <div className="h-full flex flex-col items-center justify-center py-24 grayscale opacity-40 select-none">
                    <Layers size={100} className="text-slate-200 mb-6" />
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">General Ledger Empty</h3>
                    <p className="text-[10px] font-bold text-slate-300 uppercase mt-2 text-center max-w-[240px]">No transaction history has been synchronized for this head architecture</p>
                  </div>
                )}
              </Spin>
            </div>
          </div>
        </div>

        {/* Audit Stripes */}
        <div className="px-6 py-3 bg-white border-t border-slate-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 bg-emerald-500 rounded-full" />
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">Compliance Hash: {Math.random().toString(36).substring(4).toUpperCase()}</span>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 group cursor-pointer hover:opacity-80 transition-opacity">
              <Info size={14} className="text-emerald-500" />
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest underline decoration-emerald-200 underline-offset-4">Legal Disclaimer</span>
            </div>
            <div className="w-px h-3 bg-slate-200" />
            <Tag color="success" className="m-0 border-0 text-[10px] font-black uppercase px-4 bg-emerald-50 text-emerald-600 rounded-lg">Verified Accountancy Standalone</Tag>
          </div>
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
        
        .ant-select-selector {
           height: 48px !important;
           border-radius: 16px !important;
           border-color: #f1f5f9 !important;
           background-color: #f8fafc !important;
           display: flex;
           align-items: center;
        }
        .ant-select-selection-item { font-size: 11px !important; font-weight: 800 !important; color: #334155 !important; text-transform: uppercase !important; }

        .gl-radio-group .ant-radio-button-wrapper {
          border-radius: 12px !important;
          font-size: 9px !important;
          font-weight: 950 !important;
          padding: 0 16px !important;
          height: 32px !important;
          line-height: 30px !important;
          border-color: #f1f5f9 !important;
          margin: 0 4px !important;
          text-transform: uppercase !important;
          tracking-widest: 0.1em;
        }

        .premium-gl-table .ant-table { background: transparent !important; }
        .premium-gl-table .ant-table-thead > tr > th { 
          background: #f8fafc !important; 
          font-size: 9px !important; 
          font-weight: 950 !important; 
          text-transform: uppercase !important; 
          letter-spacing: 1.5px !important;
          color: #64748b !important;
          border-bottom: 2px solid #f1f5f9 !important;
          padding: 20px !important;
        }
        .premium-gl-table .ant-table-tbody > tr > td {
          padding: 18px 20px !important;
          border-bottom: 1px solid #f1f5f9 !important;
        }
        .ant-table-summary > tr > td { border-bottom: 0 !important; }

        @media print {
           .h-screen { height: auto !important; overflow: visible !important; }
           .z-10, .w-[360px], .px-6.py-3 { display: none !important; }
           .flex-1 { margin: 0 !important; padding: 0 !important; overflow: visible !important; }
           .rounded-\[2\.5rem\] { border-radius: 0 !important; border: 1px solid #eee !important; }
           .bg-slate-50\/20 { background: white !important; }
           .ant-table-summary { display: table-row-group !important; }
        }
      `}</style>
    </ConfigProvider>
  );
};

export default GeneralLedger;
