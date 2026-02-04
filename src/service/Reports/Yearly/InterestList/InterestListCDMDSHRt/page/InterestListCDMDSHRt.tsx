import React, { useState, useEffect, useMemo } from 'react';
import { Select, Button, Table, message, ConfigProvider, Input } from 'antd';
import { motion } from 'framer-motion';
import {
  PiggyBank, ArrowDownUp, Printer, RefreshCcw,
  Coins, Filter, PieChart, ShieldCheck, Search
} from 'lucide-react';
import { apiService } from '../../../../../../services/api';
import dayjs from 'dayjs';

const { Option } = Select;

interface InterestData {
  memberNo: string;
  memberName: string;
  officeName: string;
  depositType: string;
  principalAmount: number;
  interestAmount: number;
  fromDate: string;
  toDate: string;
}

interface SummaryMetrics {
  totalInterest: number;
  avgInterest: number;
  count: number;
}

const InterestListCDMDSHRt: React.FC = () => {
  const currentYear = new Date().getFullYear();
  const [financialYear, setFinancialYear] = useState<string>(`${currentYear}-${currentYear + 1}`);
  const [selectedWing, setSelectedWing] = useState<string>('');
  const [accountType, setAccountType] = useState<string>('ALL'); // CD, MD, SHARE
  const [loading, setLoading] = useState<boolean>(false);
  const [data, setData] = useState<InterestData[]>([]);
  const [wings, setWings] = useState<string[]>(["NAGPUR", "AMRAVATI", "PUNE", "MUMBAI"]); // Demo wings

  const years = useMemo(() => Array.from({ length: 5 }, (_, i) => {
    const start = currentYear - 2 + i;
    return `${start}-${start + 1}`;
  }).reverse(), []);

  const handleSearch = async () => {
    setLoading(true);
    try {
      const response = await apiService.getInterestList(
        selectedWing,
        financialYear,
        accountType !== 'ALL' ? accountType : undefined
      );

      if (response.success && response.data?.data) {
        setData(response.data.data);
        message.success({
          content: `Interest Ledger Loaded: ${response.data.data.length} Records`,
          icon: <Coins className="text-amber-500" size={16} />,
          className: "font-bold text-[11px] uppercase"
        });
      } else {
        setData([]);
        message.info('No interest records found.');
      }
    } catch (error) {
      console.error(error);
      message.error('Failed to load interest data.');
    } finally {
      setLoading(false);
    }
  };

  const metrics = useMemo<SummaryMetrics>(() => ({
    count: data.length,
    totalInterest: data.reduce((acc, curr) => acc + (curr.interestAmount || 0), 0),
    avgInterest: data.length > 0 ? data.reduce((acc, curr) => acc + (curr.interestAmount || 0), 0) / data.length : 0
  }), [data]);

  const handlePrint = () => {
    if (data.length === 0) return;
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>Interest Distribution Report ${financialYear}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;800&family=JetBrains+Mono:wght@500&display=swap');
            body { font-family: 'Outfit', sans-serif; padding: 40px; color: #1e293b; }
            .header { text-align: center; border-bottom: 3px double #0f172a; padding-bottom: 20px; margin-bottom: 30px; }
            .title { font-size: 22px; font-weight: 800; text-transform: uppercase; }
            .subtitle { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 2px; color: #64748b; margin-top: 5px; }
            
            .metrics { display: flex; justify-content: space-between; margin-bottom: 20px; background: #f8fafc; padding: 15px; border: 1px solid #e2e8f0; }
            .metric { text-align: center; }
            .label { font-size: 9px; font-weight: 700; text-transform: uppercase; color: #94a3b8; letter-spacing: 1px; }
            .value { font-size: 16px; font-weight: 800; color: #0f172a; margin-top: 2px; }

            table { width: 100%; border-collapse: collapse; font-size: 10px; }
            th { text-align: left; background: #0f172a; color: white; padding: 10px; text-transform: uppercase; font-weight: 700; letter-spacing: 1px; }
            td { padding: 8px 10px; border-bottom: 1px solid #e2e8f0; font-weight: 500; }
            tr:nth-child(even) { background: #f8fafc; }
            .mono { font-family: 'JetBrains Mono', monospace; }
            .right { text-align: right; }
            .type-tag { font-size: 8px; font-weight: 800; padding: 2px 4px; background: #e2e8f0; border-radius: 4px; text-transform: uppercase; }
          </style>
        </head>
        <body>
          <div class="header">
             <div class="title">Interest Distribution Register</div>
             <div class="subtitle">Financial Year: ${financialYear} | Type: ${accountType}</div>
          </div>

          <div class="metrics">
             <div class="metric">
                <div class="label">Total Records</div>
                <div class="value">${metrics.count}</div>
             </div>
             <div class="metric">
                <div class="label">Total Interest Distributed</div>
                <div class="value">₹${metrics.totalInterest.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
             </div>
             <div class="metric">
                <div class="label">Average Payout</div>
                <div class="value">₹${metrics.avgInterest.toFixed(2)}</div>
             </div>
          </div>

          <table>
            <thead>
              <tr>
                <th width="5%">Sn</th>
                <th width="10%">Type</th>
                <th width="10%">M.ID</th>
                <th width="25%">Beneficiary Name</th>
                <th width="15%">Office</th>
                <th width="12%" class="right">Principal</th>
                <th width="10%">Period</th>
                <th width="13%" class="right">Interest</th>
              </tr>
            </thead>
            <tbody>
              ${data.map((row, i) => `
                <tr>
                   <td class="mono">${i + 1}</td>
                   <td><span class="type-tag">${row.depositType || 'GEN'}</span></td>
                   <td class="mono">#${row.memberNo}</td>
                   <td style="font-weight: 700;">${row.memberName}</td>
                   <td>${row.officeName || '-'}</td>
                   <td class="right mono">₹${(row.principalAmount || 0).toLocaleString('en-IN')}</td>
                   <td class="mono">${dayjs(row.fromDate).format('MM/YY')}</td>
                   <td class="right mono" style="font-weight: 700;">₹${(row.interestAmount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                </tr>
              `).join('')}
              <tr style="background: #e2e8f0; font-weight: 800;">
                 <td colspan="7" class="right" style="padding: 12px;">TOTAL INTEREST</td>
                 <td class="right mono">₹${metrics.totalInterest.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
              </tr>
            </tbody>
          </table>
          <script>window.onload = () => { window.print(); window.close(); }</script>
        </body>
        </html>
      `;
    printWindow.document.write(html);
    printWindow.document.close();
  };

  const columns = [
    { title: 'Type', dataIndex: 'depositType', width: 80, render: (t: string) => <span className="text-[9px] font-black bg-slate-100 px-2 py-0.5 rounded text-slate-500 uppercase">{t || 'MISC'}</span> },
    {
      title: 'Member', dataIndex: 'memberName', render: (t: string, r: InterestData) => (
        <div>
          <div className="font-bold text-slate-700 text-xs">{t}</div>
          <div className="text-[10px] text-indigo-500 font-mono font-bold">#{r.memberNo}</div>
        </div>
      )
    },
    { title: 'Office', dataIndex: 'officeName', width: 150, render: (t: string) => <span className="text-[10px] font-bold text-slate-500 uppercase">{t}</span> },
    { title: 'Principal', dataIndex: 'principalAmount', align: 'right' as const, render: (v: number) => <span className="font-mono text-xs text-slate-500">₹{v?.toLocaleString()}</span> },
    {
      title: 'Interest', dataIndex: 'interestAmount', align: 'right' as const, width: 140, render: (v: number) => (
        <span className="font-mono font-black text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-100">
          ₹{v?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
        </span>
      )
    }
  ];

  return (
    <ConfigProvider theme={{ token: { colorPrimary: '#f59e0b', borderRadius: 8 } }}>
      <div className="min-h-screen bg-[#f8fbff] p-6 font-sans">
        <div className="max-w-7xl mx-auto space-y-6">

          {/* Header */}
          <div className="flex items-center justify-between pb-6 border-b border-slate-200/60">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-amber-500 rounded-2xl shadow-lg shadow-amber-200 text-white">
                <PiggyBank size={24} strokeWidth={2.5} />
              </div>
              <div>
                <h1 className="text-xl font-black text-slate-800 uppercase italic tracking-tight">Interest Distribution</h1>
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                  <ShieldCheck size={10} /> Member Benefits • 5.3.3
                </div>
              </div>
            </div>
            <Button onClick={handlePrint} icon={<Printer size={16} />} disabled={data.length === 0}>Print Report</Button>
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 flex items-center justify-between">
              <div>
                <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">Total Payout</div>
                <div className="text-2xl font-black italic tracking-tight text-amber-500">
                  ₹{(metrics.totalInterest / 100000).toFixed(2)} L
                </div>
              </div>
              <div className="p-3 bg-amber-50 rounded-2xl"><Coins className="text-amber-500" /></div>
            </div>
            {/* Add more cards as needed */}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Filters */}
            <div className="lg:col-span-1 space-y-5">
              <div className="bg-white p-6 rounded-[2rem] shadow-xl border border-white">
                <h3 className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-800 mb-6">
                  <Filter size={14} className="text-amber-500" /> Configurations
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Financial Year</label>
                    <Select className="w-full" value={financialYear} onChange={setFinancialYear}>
                      {years.map(y => <Option key={y} value={y}>{y}</Option>)}
                    </Select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Deposit Type</label>
                    <Select className="w-full" value={accountType} onChange={setAccountType}>
                      <Option value="ALL">All Sources</Option>
                      <Option value="CD">Cumulative Deposit</Option>
                      <Option value="MD">Monthly Deposit</Option>
                      <Option value="SHARE">Share Capital</Option>
                    </Select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Wing</label>
                    <Select className="w-full" value={selectedWing} onChange={setSelectedWing} allowClear placeholder="All Wings">
                      {wings.map(w => <Option key={w} value={w}>{w}</Option>)}
                    </Select>
                  </div>
                  <button onClick={handleSearch} disabled={loading} className="w-full py-3 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-slate-800 transition-all flex items-center justify-center gap-2">
                    {loading ? <RefreshCcw size={14} className="animate-spin" /> : <Search size={14} />} Load Data
                  </button>
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="lg:col-span-3">
              <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden min-h-[400px]">
                <Table
                  dataSource={data}
                  columns={columns}
                  pagination={{ pageSize: 8 }}
                  locale={{ emptyText: <div className="py-20 text-center opacity-40 text-xs font-bold uppercase tracking-widest">No interest data found</div> }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </ConfigProvider>
  );
};

export default InterestListCDMDSHRt;
