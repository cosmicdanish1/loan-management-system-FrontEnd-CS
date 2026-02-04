import React, { useState, useEffect, useMemo } from 'react';
import { Select, Card, Row, Col, Button, Table, message, InputNumber, ConfigProvider } from 'antd';
import { motion, AnimatePresence } from 'framer-motion';
import {
  DollarSign, Printer, Search, Users, Building2,
  ShieldCheck, Percent, FileText, BarChart3,
  ArrowRight, Coins, RefreshCcw, Filter, PieChart
} from 'lucide-react';
import { apiService } from '../../../../../../services/api';
import dayjs from 'dayjs';

const { Option } = Select;

interface DividendData {
  memberNo: string;
  memberName: string;
  wing: string;
  office: string;
  designation: string;
  shareAmount: number;
  dividendAmount: number;
  dividendRate: number;
}

interface SummaryMetrics {
  totalMembers: number;
  totalShareCapital: number;
  totalDividend: number;
}

const DividendReport: React.FC = () => {
  const currentYear = new Date().getFullYear();
  const [selectedWing, setSelectedWing] = useState<string>('');
  const [selectedOffice, setSelectedOffice] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('MBNO');
  const [dividendRate, setDividendRate] = useState<number>(10);
  const [financialYear, setFinancialYear] = useState<string>(`${currentYear}-${currentYear + 1}`);
  const [loading, setLoading] = useState<boolean>(false);
  const [data, setData] = useState<DividendData[]>([]);
  const [wings, setWings] = useState<string[]>([]);
  const [offices, setOffices] = useState<string[]>([]);

  // Calculate dynamic years
  const years = useMemo(() => Array.from({ length: 5 }, (_, i) => {
    const start = currentYear - 2 + i;
    return `${start}-${start + 1}`;
  }).reverse(), []);

  useEffect(() => {
    fetchFilters();
  }, []);

  const fetchFilters = async () => {
    try {
      const response = await apiService.getDividendReport();
      if (response.success && response.data?.data) {
        const uniqueWings = [...new Set(response.data.data.map((m: any) => m.officeName).filter(Boolean))] as string[];
        // Note: API might return officeName for wing or actual office. Adjusting based on logic.
        setWings(uniqueWings.sort());
      }
    } catch (error) {
      console.error('Error fetching filters:', error);
    }
  };

  const handleSearch = async () => {
    if (dividendRate <= 0 || dividendRate > 100) {
      message.warning('Please enter a valid dividend rate between 0.1% and 100%');
      return;
    }

    setLoading(true);
    try {
      const response = await apiService.getDividendReport(
        selectedWing,
        selectedOffice,
        financialYear,
        dividendRate,
        sortBy
      );

      if (response.success && response.data?.data) {
        setData(response.data.data);
        message.success({
          content: `Ledger Synchronized: ${response.data.data.length} Eligible Members`,
          icon: <ShieldCheck className="text-emerald-500" size={16} />,
          className: "font-bold text-[11px] uppercase"
        });
      } else {
        setData([]);
        message.error('Data pull failed or empty result set.');
      }
    } catch (error) {
      console.error('Error loading dividend report:', error);
      message.error('System synchronization timeout.');
    } finally {
      setLoading(false);
    }
  };

  const metrics = useMemo<SummaryMetrics>(() => ({
    totalMembers: data.length,
    totalShareCapital: data.reduce((acc, curr) => acc + (curr.shareAmount || 0), 0),
    totalDividend: data.reduce((acc, curr) => acc + (curr.dividendAmount || 0), 0)
  }), [data]);

  const handlePrint = () => {
    if (data.length === 0) {
      message.warning('No operational data to export.');
      return;
    }

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Dividend Allocation Register ${financialYear}</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;800&family=JetBrains+Mono:wght@500&display=swap');
          
          body { font-family: 'Outfit', sans-serif; padding: 40px; color: #1e293b; }
          .header { border-bottom: 3px double #0f172a; padding-bottom: 25px; margin-bottom: 35px; text-align: center; }
          .logo-text { font-size: 24px; font-weight: 800; color: #0f172a; letter-spacing: -1px; text-transform: uppercase; margin: 0; }
          .subtitle { font-size: 14px; font-weight: 600; color: #64748b; margin-top: 5px; text-transform: uppercase; letter-spacing: 2px; }
          
          .meta-grid { display: grid; grid-template-cols: repeat(4, 1fr); gap: 20px; margin-bottom: 30px; background: #f8fafc; padding: 20px; border-radius: 12px; border: 1px solid #e2e8f0; }
          .meta-item { text-align: center; }
          .meta-label { font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 1px; }
          .meta-value { font-size: 18px; font-weight: 800; color: #0f172a; margin-top: 5px; }
          .highlight { color: #4f46e5; }
          
          table { width: 100%; border-collapse: collapse; margin-top: 10px; }
          th { background: #0f172a; color: white; text-align: left; padding: 12px 15px; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; }
          td { padding: 10px 15px; border-bottom: 1px solid #f1f5f9; font-size: 11px; font-weight: 500; }
          tr:nth-child(even) { background: #f8fafc; }
          
          .mono { font-family: 'JetBrains Mono', monospace; font-size: 11px; }
          .amount { text-align: right; font-weight: 700; }
          .footer { position: fixed; bottom: 40px; left: 40px; right: 40px; border-top: 1px solid #e2e8f0; padding-top: 20px; display: flex; justify-content: space-between; font-size: 10px; color: #94a3b8; text-transform: uppercase; font-weight: 600; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="logo-text">Espat Society • Dividend Allocation</div>
          <div class="subtitle">Financial Year: ${financialYear} | Rate: ${dividendRate}%</div>
        </div>

        <div class="meta-grid">
           <div class="meta-item">
             <div class="meta-label">Total Beneficiaries</div>
             <div class="meta-value">${metrics.totalMembers}</div>
           </div>
           <div class="meta-item">
             <div class="meta-label">Total Share Capital</div>
             <div class="meta-value">₹${metrics.totalShareCapital.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
           </div>
           <div class="meta-item">
             <div class="meta-label">Dividend Distributed</div>
             <div class="meta-value highlight">₹${metrics.totalDividend.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
           </div>
           <div class="meta-item">
             <div class="meta-label">Allocation Rate</div>
             <div class="meta-value">${dividendRate}%</div>
           </div>
        </div>

        <table>
          <thead>
            <tr>
              <th width="5%">S.No</th>
              <th width="10%">M.No</th>
              <th width="25%">Beneficiary Name</th>
              <th width="20%">Designation</th>
              <th width="15%">Allocated Wing</th>
              <th width="12%" style="text-align: right;">Share Capital</th>
              <th width="13%" style="text-align: right;">Dividend Amt</th>
            </tr>
          </thead>
          <tbody>
            ${data.map((item, i) => `
              <tr>
                <td class="mono">${i + 1}</td>
                <td class="mono">#${item.memberNo}</td>
                <td style="font-weight: 700; color: #334155;">${item.memberName || 'UNKNOWN'}</td>
                <td>${item.designation || '-'}</td>
                <td>${item.wing || '-'}</td>
                <td class="amount mono">₹${(item.shareAmount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                <td class="amount mono" style="color: #4f46e5;">₹${(item.dividendAmount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
              </tr>
            `).join('')}
            <tr style="background: #f1f5f9; border-top: 2px solid #cbd5e1;">
              <td colspan="5" style="text-align: right; font-weight: 800; text-transform: uppercase; padding: 15px;">Official Ledger Total</td>
              <td class="amount mono" style="font-size: 13px;">₹${metrics.totalShareCapital.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
              <td class="amount mono" style="font-size: 13px; color: #4f46e5;">₹${metrics.totalDividend.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
            </tr>
          </tbody>
        </table>

        <div class="footer">
          <div>Generated by Audit Sentinel • ${dayjs().format('DD MMM YYYY HH:mm')}</div>
          <div>Authorized Signature: ______________________</div>
        </div>
        <script>window.onload = () => { window.print(); window.close(); }</script>
      </body>
      </html>
    `;
    printWindow.document.write(html);
    printWindow.document.close();
  };

  const columns = [
    {
      title: 'Member Ident',
      dataIndex: 'memberNo',
      key: 'memberNo',
      width: 120,
      render: (text: string) => (
        <span className="font-mono text-[11px] font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
          #{text}
        </span>
      )
    },
    {
      title: 'Beneficiary Details',
      dataIndex: 'memberName',
      key: 'memberName',
      render: (text: string, record: DividendData) => (
        <div className="flex flex-col">
          <span className="font-black text-slate-700 text-[13px] tracking-tight">{text}</span>
          <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1 uppercase">
            <ShieldCheck size={10} className="text-emerald-500" /> {record.designation || 'General Member'}
          </span>
        </div>
      )
    },
    {
      title: 'Allocation Hub',
      dataIndex: 'wing',
      key: 'wing',
      width: 150,
      render: (text: string) => (
        <div className="flex flex-col">
          <span className="text-[11px] font-bold text-slate-600 uppercase tracking-tight">{text || 'N/A'}</span>
          <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Wing Sector</span>
        </div>
      )
    },
    {
      title: 'Share Capital',
      dataIndex: 'shareAmount',
      key: 'shareAmount',
      align: 'right' as const,
      width: 160,
      render: (val: number) => (
        <div className="flex flex-col items-end">
          <span className="font-mono text-[13px] font-bold text-slate-600 tracking-tight">
            ₹{val?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </span>
          <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Principal</span>
        </div>
      )
    },
    {
      title: 'Dividend Declared',
      dataIndex: 'dividendAmount',
      key: 'dividendAmount',
      align: 'right' as const,
      width: 180,
      render: (val: number) => (
        <div className="flex flex-col items-end">
          <span className="font-mono text-[14px] font-black text-emerald-600 tracking-tight bg-emerald-50 px-3 py-0.5 rounded-lg border border-emerald-100">
            ₹{val?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </span>
          <span className="text-[9px] font-bold text-emerald-600/60 uppercase tracking-widest mt-1">@ {dividendRate}% Yield</span>
        </div>
      )
    }
  ];

  const MetricCard = ({ title, value, sub, icon: Icon, color }: any) => (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white border border-slate-200 p-5 rounded-[2rem] shadow-sm relative overflow-hidden group hover:shadow-xl hover:border-indigo-200 transition-all flex-1 min-w-[200px]"
    >
      <div className={`absolute -right-4 -top-4 opacity-[0.03] group-hover:scale-110 transition-transform duration-500`}>
        <Icon size={120} />
      </div>
      <div className="flex flex-col justify-between h-full relative z-10">
        <div className="flex items-center gap-3 mb-3">
          <div className={`p-2.5 rounded-xl ${color} bg-opacity-10 backdrop-blur-sm`}>
            <Icon size={18} className={color} />
          </div>
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{title}</span>
        </div>
        <div>
          <div className="text-2xl font-black text-slate-800 tracking-tighter italic leading-none">{value}</div>
          <div className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-wider">{sub}</div>
        </div>
      </div>
    </motion.div>
  );

  return (
    <ConfigProvider theme={{ token: { colorPrimary: '#4f46e5', borderRadius: 10 } }}>
      <div className="h-screen flex flex-col bg-[#f8fbff] font-sans overflow-hidden">
        {/* Header */}
        <div className="bg-white/90 backdrop-blur-md border-b border-slate-200 px-8 py-4 flex items-center justify-between sticky top-0 z-50 shadow-sm shrink-0">
          <div className="flex items-center gap-4">
            <div className="bg-indigo-600 p-3 rounded-2xl text-white shadow-lg shadow-indigo-100 ring-4 ring-indigo-50">
              <PieChart size={24} strokeWidth={2.5} />
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-800 tracking-tight leading-none uppercase italic">5.3.1 Dividend Allocation Registry</h1>
              <div className="flex items-center gap-2 mt-1.5 font-bold text-[10px] text-slate-400 uppercase tracking-[0.2em] leading-none">
                <Building2 size={12} className="text-indigo-500" /> Financial Reporting • Espat Society
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button
              onClick={handlePrint}
              disabled={data.length === 0}
              className="h-10 px-5 bg-white hover:bg-slate-50 border-slate-200 rounded-xl text-[10px] font-black flex items-center gap-2 uppercase tracking-widest transition-all hover:border-indigo-400"
            >
              <Printer size={16} /> Print Official Ledger
            </Button>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-8 max-w-[1600px] mx-auto w-full space-y-8">
          {/* Metrics */}
          <div className="flex flex-wrap gap-6">
            <MetricCard
              title="Total Beneficiaries"
              value={metrics.totalMembers}
              sub="Eligible Members"
              icon={Users}
              color="text-indigo-600"
            />
            <MetricCard
              title="Share Capital Pool"
              value={`₹${(metrics.totalShareCapital / 10000000).toFixed(2)} Cr`}
              sub="Total Equity"
              icon={Coins}
              color="text-amber-600"
            />
            <MetricCard
              title="Dividend Outflow"
              value={`₹${metrics.totalDividend.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`}
              sub="Total Distributed"
              icon={BarChart3}
              color="text-emerald-600"
            />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
            {/* Filter Panel */}
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="xl:col-span-1 space-y-6">
              <div className="bg-white/80 backdrop-blur-xl border border-white p-6 rounded-[2rem] shadow-xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-purple-500" />

                <div className="flex items-center gap-2 mb-6 text-indigo-700">
                  <Filter size={18} />
                  <h3 className="text-sm font-black uppercase tracking-widest">Configuration</h3>
                </div>

                <div className="space-y-5">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Wing Segment</label>
                    <Select
                      className="w-full h-11"
                      placeholder="Select Wing"
                      value={selectedWing}
                      onChange={setSelectedWing}
                      allowClear
                    >
                      {wings.map(w => <Option key={w} value={w}>{w}</Option>)}
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Dividend Rate (%)</label>
                    <div className="relative">
                      <Percent size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 z-10" />
                      <InputNumber
                        value={dividendRate}
                        onChange={(val) => setDividendRate(val || 0)}
                        className="w-full h-11 pl-7 pt-1 font-bold"
                        min={0} max={100} step={0.1}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Financial Year</label>
                    <Select className="w-full h-11" value={financialYear} onChange={setFinancialYear}>
                      {years.map(y => <Option key={y} value={y}>{y}</Option>)}
                    </Select>
                  </div>

                  <div className="pt-4">
                    <button
                      onClick={handleSearch}
                      disabled={loading}
                      className="w-full h-12 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-[11px] font-black uppercase tracking-widest shadow-lg shadow-slate-200 transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
                    >
                      {loading ? <RefreshCcw size={16} className="animate-spin" /> : <DollarSign size={16} />}
                      Calculate Dividend
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Data Table */}
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="xl:col-span-3">
              <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-lg overflow-hidden min-h-[500px]">
                <div className="px-8 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                  <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Calculated Ledger</span>
                  <span className="bg-slate-200 text-slate-600 px-3 py-1 rounded-full text-[10px] font-black uppercase">{data.length} Records</span>
                </div>
                <Table
                  dataSource={data}
                  columns={columns}
                  rowKey="memberNo"
                  loading={loading}
                  pagination={{ pageSize: 8, className: "px-6 py-4" }}
                  className="audit-table-v2"
                  locale={{ emptyText: <div className="py-20 text-center text-slate-400 font-bold uppercase tracking-widest opacity-50">No Dividend Data Calculated</div> }}
                />
              </div>
            </motion.div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-white border-t border-slate-200 px-8 py-3 flex items-center justify-between opacity-60 shrink-0">
          <div className="flex items-center gap-2">
            <Building2 size={12} className="text-slate-400" />
            <span className="text-[9px] font-black text-slate-500 uppercase tracking-tight italic">Trust Nagpur • Financial Governance</span>
          </div>
          <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">DIV_CALC_ENGINE_V2.0</div>
        </div>
      </div>
      <style>{`
        .audit-table-v2 .ant-table { background: transparent !important; }
        .audit-table-v2 .ant-table-thead > tr > th { 
          background: #f8fbff !important; 
          border-bottom: 2px solid #eef2f6 !important;
          color: #64748b !important;
          font-size: 10px !important;
          font-weight: 800 !important;
          text-transform: uppercase !important;
          letter-spacing: 0.1em !important;
          padding: 16px 24px !important;
        }
        .audit-table-v2 .ant-table-tbody > tr > td { padding: 16px 24px !important; }
        .ant-select-selector { border-radius: 12px !important; border: 1px solid #e2e8f0 !important; background: #f8fafc !important; }
      `}</style>
    </ConfigProvider>
  );
};

export default DividendReport;
