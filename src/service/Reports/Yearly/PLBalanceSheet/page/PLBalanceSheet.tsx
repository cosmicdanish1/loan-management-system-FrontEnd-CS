import React, { useState, useMemo } from 'react';
import { DatePicker, Checkbox, Button, message, Table, ConfigProvider, Row, Col } from 'antd';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calculator, TrendingUp, DollarSign, Printer, RefreshCcw,
  Filter, Info, BarChart3, Scale, Building2,
  Settings2, ListChecks, ArrowUpRight, ArrowDownRight
} from 'lucide-react';
import dayjs, { Dayjs } from 'dayjs';
import { apiService } from '../../../../../services/api';

interface FinancialData {
  key: string;
  headCode: string;
  headName: string;
  headType: string;
  openingBalance: number;
  periodDebit: number;
  periodCredit: number;
  closingBalance: number;
}

const formatAmount = (num: number) => {
  const abs = Math.abs(num);
  if (abs >= 10000000) return `₹${(abs / 10000000).toFixed(2)}Cr`;
  if (abs >= 100000) return `₹${(abs / 100000).toFixed(2)}L`;
  return `₹${abs.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
};

const MetricCard = ({ title, value, icon: Icon, color }: any) => (
  <motion.div whileHover={{ y: -2 }} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
    <div>
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{title}</p>
      <h3 className={`text-lg font-bold mt-0.5 ${color}`}>{formatAmount(value)}</h3>
    </div>
    <div className={`p-2.5 rounded-xl ${color.replace('text', 'bg')}/10 ${color}`}>
      <Icon size={18} />
    </div>
  </motion.div>
);

const PLBalanceSheet: React.FC = () => {
  const [activeTab, setActiveTab] = useState('setup');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<FinancialData[]>([]);
  const [dates, setDates] = useState<[Dayjs, Dayjs]>([dayjs('2015-04-01'), dayjs('2016-03-31')]);
  const [options, setOptions] = useState({ includeOpBal: true, hideZeroClosing: false, hideZeroTrans: false });

  const handleFetch = async () => {
    setLoading(true);
    try {
      const resp = await apiService.getFinancialSummary(
        dates[0].format('YYYY-MM-DD'), dates[1].format('YYYY-MM-DD'),
        options.includeOpBal, options.hideZeroClosing, options.hideZeroTrans
      );
      if (resp.success && Array.isArray(resp.data)) {
        setData(resp.data);
        message.success(`Retrieved ${resp.data.length} accounts`);
        setActiveTab('trial');
      } else {
        setData([]);
        throw new Error(resp.error || 'Invalid data received from server');
      }
    } catch (e: any) { message.error(e.message || 'Fetch failed'); }
    finally { setLoading(false); }
  };

  const totals = useMemo(() => {
    const list = Array.isArray(data) ? data : [];
    return {
      debit: list.reduce((s, i) => s + i.periodDebit, 0),
      credit: list.reduce((s, i) => s + i.periodCredit, 0),
      income: list.filter(i => i.headType === 'INC').reduce((s, i) => s + Math.abs(i.closingBalance), 0),
      expense: list.filter(i => i.headType === 'EXP').reduce((s, i) => s + Math.abs(i.closingBalance), 0),
      assets: list.filter(i => i.headType === 'AST').reduce((s, i) => s + Math.abs(i.closingBalance), 0),
      liabilities: list.filter(i => i.headType === 'LIA').reduce((s, i) => s + Math.abs(i.closingBalance), 0)
    };
  }, [data]);

  return (
    <ConfigProvider theme={{ token: { colorPrimary: '#4f46e5', borderRadius: 12 } }}>
      <div className="h-screen flex flex-col bg-slate-50 overflow-hidden font-sans">
        <div className="bg-slate-900 px-6 py-4 flex items-center justify-between shrink-0 shadow-2xl">
          <div className="flex items-center gap-4">
            <div className="bg-indigo-500 p-2.5 rounded-2xl text-white shadow-lg shadow-indigo-500/20"><Calculator size={22} /></div>
            <div>
              <h1 className="text-white text-base font-black uppercase tracking-tight">Financial Audit Intelligence</h1>
              <p className="text-indigo-300 text-[10px] font-bold uppercase tracking-widest flex items-center gap-2">
                <Building2 size={10} /> Society Final Accounts Hub
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button type="primary" className="bg-indigo-500 border-none h-10 px-6 font-black uppercase text-[10px] tracking-widest" icon={<Printer size={14} />}>Export Audit</Button>
          </div>
        </div>

        <div className="bg-white border-b border-slate-200 px-6 flex gap-8 shrink-0">
          {[
            { id: 'setup', icon: Settings2, label: 'Audit Setup' },
            { id: 'trial', icon: ListChecks, label: 'Trial Balance' },
            { id: 'pl', icon: TrendingUp, label: 'Profit & Loss' },
            { id: 'bs', icon: Scale, label: 'Balance Sheet' }
          ].map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)} className={`py-4 text-[10px] font-black uppercase tracking-widest transition-all relative flex items-center gap-2 ${activeTab === t.id ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}>
              <t.icon size={14} /> {t.label}
              {activeTab === t.id && <motion.div layoutId="tab" className="absolute bottom-0 left-0 w-full h-0.5 bg-indigo-600" />}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-auto p-6">
          <AnimatePresence mode="wait">
            {activeTab === 'setup' && (
              <motion.div key="setup" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="max-w-4xl mx-auto space-y-6">
                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-xl relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-1.5 bg-indigo-500" />
                  <div className="flex items-center gap-3 mb-8">
                    <Filter className="text-indigo-500" size={20} />
                    <h2 className="text-lg font-black text-slate-800 uppercase tracking-tight">Audit Parameters</h2>
                  </div>
                  <Row gutter={40}>
                    <Col span={12} className="space-y-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Review Period</label>
                        <div className="flex gap-2">
                          <DatePicker value={dates[0]} onChange={d => d && setDates([d, dates[1]])} className="h-12 flex-1 rounded-xl" format="DD-MMM-YYYY" />
                          <DatePicker value={dates[1]} onChange={d => d && setDates([dates[0], d])} className="h-12 flex-1 rounded-xl" format="DD-MMM-YYYY" />
                        </div>
                      </div>
                      <Checkbox checked={options.includeOpBal} onChange={e => setOptions({ ...options, includeOpBal: e.target.checked })}>
                        <span className="text-xs font-bold text-slate-600">Sync Global Opening Balances</span>
                      </Checkbox>
                    </Col>
                    <Col span={12} className="space-y-4 pt-6">
                      <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 italic text-[11px] text-slate-500 leading-relaxed">
                        Precision audit ensures all ledger heads are calculated based on the selected temporal window. Suppression filters allow targeted viewing of active accounts.
                      </div>
                    </Col>
                  </Row>
                  <div className="mt-10 flex justify-end gap-3 pt-6 border-t border-slate-100">
                    <Button onClick={() => setData([])} className="h-12 px-8 rounded-xl font-bold">Clear Ledger</Button>
                    <Button type="primary" onClick={handleFetch} loading={loading} className="h-12 px-10 rounded-xl font-black uppercase text-[11px] tracking-widest shadow-lg shadow-indigo-500/30">Generate Final Reports</Button>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab !== 'setup' && (
              <motion.div key="reports" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-7xl mx-auto space-y-6">
                <div className="grid grid-cols-4 gap-4">
                  {activeTab === 'trial' ? (
                    <>
                      <MetricCard title="Total Debit Activity" value={totals.debit} icon={ArrowDownRight} color="text-rose-500" />
                      <MetricCard title="Total Credit Activity" value={totals.credit} icon={ArrowUpRight} color="text-emerald-500" />
                      <MetricCard title="Closing Balance Net" value={Math.abs(totals.credit - totals.debit)} icon={Scale} color="text-indigo-500" />
                      <MetricCard title="Audit Verified" value={data.length} icon={Building2} color="text-slate-500" />
                    </>
                  ) : activeTab === 'pl' ? (
                    <>
                      <MetricCard title="Total Accrued Income" value={totals.income} icon={TrendingUp} color="text-emerald-500" />
                      <MetricCard title="Total Operational Expenses" value={totals.expense} icon={BarChart3} color="text-rose-500" />
                      <MetricCard title={totals.income >= totals.expense ? "Net Surplus (Profit)" : "Net Deficit (Loss)"} value={Math.abs(totals.income - totals.expense)} icon={DollarSign} color={totals.income >= totals.expense ? "text-emerald-600" : "text-rose-600"} />
                      <MetricCard title="Tax Liability Est." value={totals.income * 0.1} icon={Info} color="text-amber-500" />
                    </>
                  ) : (
                    <>
                      <MetricCard title="Total Fixed & Cur Assets" value={totals.assets} icon={Building2} color="text-indigo-500" />
                      <MetricCard title="Total Lib & Capital" value={totals.liabilities} icon={Scale} color="text-rose-500" />
                      <MetricCard title="Equity/Reserve Delta" value={totals.assets - totals.liabilities} icon={RefreshCcw} color="text-emerald-500" />
                      <MetricCard title="Asset Liquidity" value={totals.assets * 0.4} icon={TrendingUp} color="text-amber-500" />
                    </>
                  )}
                </div>

                <div className="bg-white rounded-[2rem] border border-slate-200 overflow-hidden shadow-sm">
                  <Table
                    dataSource={activeTab === 'trial' ? data : activeTab === 'pl' ? data.filter(i => ['INC', 'EXP'].includes(i.headType)) : data.filter(i => ['AST', 'LIA'].includes(i.headType))}
                    pagination={false} size="middle" loading={loading}
                    columns={[
                      { title: 'Code', dataIndex: 'headCode', key: 'headCode', width: 100, render: (c: string) => <span className="font-mono text-slate-400 font-bold">{c}</span> },
                      { title: 'Account Head', dataIndex: 'headName', key: 'headName', render: (n: string) => <span className="font-bold text-slate-700">{n}</span> },
                      ...(activeTab === 'trial' ? [
                        { title: 'Op. Balance', dataIndex: 'openingBalance', align: 'right' as const, render: (v: number) => formatAmount(v) },
                        { title: 'Period Debit', dataIndex: 'periodDebit', align: 'right' as const, render: (v: number) => <span className="text-rose-500 font-bold">{formatAmount(v)}</span> },
                        { title: 'Period Credit', dataIndex: 'periodCredit', align: 'right' as const, render: (v: number) => <span className="text-emerald-600 font-bold">{formatAmount(v)}</span> }
                      ] : []),
                      {
                        title: 'Closing Balance', dataIndex: 'closingBalance', align: 'right' as const, render: (v: number) => (
                          <div className={`font-black ${v < 0 ? 'text-rose-600' : 'text-emerald-700'}`}>
                            {formatAmount(v)} {v < 0 ? 'DR' : 'CR'}
                          </div>
                        )
                      }
                    ]}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </ConfigProvider>
  );
};

export default PLBalanceSheet;
