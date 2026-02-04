import React, { useState, useEffect, useMemo } from 'react';
import { Select, DatePicker, message, Button, Table, ConfigProvider } from 'antd';
import { motion } from 'framer-motion';
import {
  CreditCard, Search, Calendar, RefreshCcw,
  Filter, CheckCircle2, TrendingUp, Building2,
  Printer, Coins
} from 'lucide-react';
import { apiService } from '../../../../../../services/api';
import dayjs, { Dayjs } from 'dayjs';

const { Option } = Select;
const { RangePicker } = DatePicker;

interface DividendPaidData {
  memberNo: string;
  memberName: string;
  officeName: string;
  dividendAmount: number; // Changed from amount for consistency
  paymentDate: string;
  paymentMode: string;
  chequeNo: string;
  voucherNo: string;
}

interface SummaryMetrics {
  totalPaidCount: number;
  totalPaidAmount: number;
  avgPayment: number;
}

const DividendPaid: React.FC = () => {
  const currentYear = dayjs().year();
  const [selectedWing, setSelectedWing] = useState<string>('');
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null]>([
    dayjs(`${currentYear}-04-01`),
    dayjs()
  ]);
  const [loading, setLoading] = useState<boolean>(false);
  const [data, setData] = useState<DividendPaidData[]>([]);
  const [wings, setWings] = useState<string[]>([]); // Derived from data or fetched if available

  // Fetch unique wings on load or from separate API if updated
  useEffect(() => {
    // In a real scenario, fetch wings distinct list. 
    // Using a placeholder or fetching basic data to populate dropdown if needed.
    // For now, let's assume wings can be extracted or preset. 
    // If backend endpoint for wings exists, call it. 
    // apiService.getWings().then(...)
    const demoWings = ["NAGPUR", "AMRAVATI", "PUNE", "MUMBAI"];
    setWings(demoWings);
  }, []);

  const handleSearch = async () => {
    if (!dateRange || !dateRange[0] || !dateRange[1]) {
      message.warning('Please select a valid date range.');
      return;
    }

    setLoading(true);
    try {
      const response = await apiService.getDividendPaid(
        selectedWing,
        dateRange[0].format('YYYY-MM-DD'),
        dateRange[1].format('YYYY-MM-DD')
      );

      if (response.success && response.data?.data) {
        setData(response.data.data);
        message.success({
          content: `Payment Ledger Synced: ${response.data.data.length} Transactions`,
          icon: <CheckCircle2 className="text-emerald-500" size={16} />,
          className: "font-bold text-[11px] uppercase"
        });
      } else {
        setData([]);
        message.info('No payment records found for this period.');
      }
    } catch (error) {
      console.error('Error loading dividend paid:', error);
      message.error('Failed to sync payment ledger.');
    } finally {
      setLoading(false);
    }
  };

  const metrics = useMemo<SummaryMetrics>(() => ({
    totalPaidCount: data.length,
    totalPaidAmount: data.reduce((acc, curr) => acc + (curr.dividendAmount || 0), 0), // Updated to correct field
    avgPayment: data.length > 0 ? data.reduce((acc, curr) => acc + (curr.dividendAmount || 0), 0) / data.length : 0
  }), [data]);

  const handlePrint = () => {
    if (data.length === 0) return;
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const html = `
       <!DOCTYPE html>
       <html>
       <head>
         <title>Dividend Payment Ledger</title>
         <style>
            @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;800&family=JetBrains+Mono:wght@500&display=swap');
            body { font-family: 'Outfit', sans-serif; padding: 40px; color: #1e293b; }
            .header { border-bottom: 2px solid #0f172a; padding-bottom: 20px; margin-bottom: 30px; display: flex; justify-content: space-between; align-items: flex-end; }
            .title { font-size: 20px; font-weight: 800; text-transform: uppercase; letter-spacing: -0.5px; }
            .subtitle { font-size: 11px; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 1px; }
            table { width: 100%; border-collapse: collapse; font-size: 10px; }
            th { text-align: left; background: #f8fafc; padding: 8px; font-weight: 800; text-transform: uppercase; border-bottom: 2px solid #e2e8f0; }
            td { padding: 8px; border-bottom: 1px solid #f1f5f9; font-weight: 500; }
            .mono { font-family: 'JetBrains Mono', monospace; }
            .right { text-align: right; }
            .total-row { background: #f8fafc; font-weight: 800; }
         </style>
       </head>
       <body>
         <div class="header">
            <div>
               <div class="title">Dividend Payment Register</div>
               <div class="subtitle">Espat Employees Co-Op Society</div>
            </div>
            <div style="text-align: right;">
               <div class="subtitle">Period: ${dateRange[0]?.format('DD MMM YYYY')} - ${dateRange[1]?.format('DD MMM YYYY')}</div>
            </div>
         </div>
         <table>
            <thead>
               <tr>
                  <th width="5%">Sn</th>
                  <th width="10%">Trans Data</th>
                  <th width="10%">M.ID</th>
                  <th width="25%">Member Name</th>
                  <th width="15%">Office</th>
                  <th width="15%">Payment Mode</th>
                  <th width="10%">Ref No</th>
                  <th width="10%" class="right">Amount</th>
               </tr>
            </thead>
            <tbody>
               ${data.map((row, i) => `
                  <tr>
                     <td class="mono">${i + 1}</td>
                     <td class="mono">${dayjs(row.paymentDate).format('DD/MM/YY')}</td>
                     <td class="mono">#${row.memberNo}</td>
                     <td>${row.memberName}</td>
                     <td>${row.officeName || '-'}</td>
                     <td style="text-transform: uppercase; font-size: 9px; font-weight: 700;">${row.paymentMode || 'CASH'}</td>
                     <td class="mono">${row.chequeNo || row.voucherNo || '-'}</td>
                     <td class="right mono">₹${row.dividendAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                  </tr>
               `).join('')}
               <tr class="total-row">
                  <td colspan="7" class="right">TOTAL DISBURSED</td>
                  <td class="right mono">₹${metrics.totalPaidAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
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
    { title: 'Date', dataIndex: 'paymentDate', width: 100, render: (d: string) => <span className="font-mono text-xs text-slate-500 font-bold">{dayjs(d).format('DD MMM YY')}</span> },
    {
      title: 'Member', dataIndex: 'memberName', render: (t: string, r: DividendPaidData) => (
        <div>
          <div className="font-bold text-slate-700 text-xs">{t}</div>
          <div className="text-[10px] text-indigo-500 font-mono font-bold">#{r.memberNo}</div>
        </div>
      )
    },
    { title: 'Office', dataIndex: 'officeName', width: 150, render: (t: string) => <span className="text-[10px] font-bold text-slate-500 uppercase">{t}</span> },
    {
      title: 'Payment Ref', key: 'ref', width: 140, render: (_: any, r: DividendPaidData) => (
        <div className="flex flex-col">
          <span className="text-[10px] font-black uppercase text-slate-600">{r.paymentMode}</span>
          <span className="text-[9px] font-mono text-slate-400">{r.chequeNo || r.voucherNo || '-'}</span>
        </div>
      )
    },
    { title: 'Amount', dataIndex: 'dividendAmount', align: 'right' as const, width: 120, render: (v: number) => <span className="font-mono font-black text-emerald-600">₹{v?.toLocaleString()}</span> }
  ];

  const MetricCard = ({ title, value, icon: Icon, color }: any) => (
    <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between group hover:shadow-md transition-all">
      <div>
        <div className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1">{title}</div>
        <div className={`text-2xl font-black italic tracking-tight ${color}`}>{value}</div>
      </div>
      <div className={`p-3 rounded-2xl ${color.replace('text-', 'bg-')}/10`}>
        <Icon size={20} className={color} />
      </div>
    </div>
  );

  return (
    <ConfigProvider theme={{ token: { colorPrimary: '#059669', borderRadius: 8 } }}>
      <div className="min-h-screen bg-[#f8fbff] p-6 font-sans">
        <div className="max-w-7xl mx-auto space-y-6">

          {/* Header */}
          <div className="flex items-center justify-between pb-6 border-b border-slate-200/60">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-emerald-500 rounded-2xl shadow-lg shadow-emerald-200 text-white">
                <CreditCard size={24} strokeWidth={2.5} />
              </div>
              <div>
                <h1 className="text-xl font-black text-slate-800 uppercase italic tracking-tight">Dividend Paid Ledger</h1>
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                  <Building2 size={10} /> Treasury Dept • 5.3.2
                </div>
              </div>
            </div>
            <Button
              icon={<Printer size={16} />}
              disabled={data.length === 0}
              onClick={handlePrint}
              className="border-slate-200 font-bold uppercase text-[10px] tracking-widest shadow-sm hover:border-emerald-400 hover:text-emerald-600"
            >
              Export Ledger
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <MetricCard title="Total Transactions" value={metrics.totalPaidCount} icon={RefreshCcw} color="text-indigo-600" />
            <MetricCard title="Total Disbursed" value={`₹${(metrics.totalPaidAmount / 100000).toFixed(2)} L`} icon={Coins} color="text-emerald-600" />
            <MetricCard title="Avg. Payout" value={`₹${metrics.avgPayment.toFixed(0)}`} icon={TrendingUp} color="text-amber-600" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Filters */}
            <div className="lg:col-span-1 space-y-5">
              <div className="bg-white p-6 rounded-[2rem] shadow-xl shadow-slate-100 border border-white relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-400 to-teal-500" />
                <h3 className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-800 mb-6">
                  <Filter size={14} className="text-emerald-500" /> Ledger Filters
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider pl-1">Date Period</label>
                    <RangePicker
                      value={dateRange}
                      onChange={setDateRange}
                      className="w-full rounded-xl border-slate-200 py-2"
                      format="DD MMM YYYY"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider pl-1">Wing Filter</label>
                    <Select
                      className="w-full"
                      placeholder="All Wings"
                      allowClear
                      value={selectedWing}
                      onChange={setSelectedWing}
                    >
                      {wings.map(w => <Option key={w} value={w}>{w}</Option>)}
                    </Select>
                  </div>
                  <button
                    onClick={handleSearch}
                    disabled={loading}
                    className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all shadow-lg active:scale-95"
                  >
                    {loading ? <RefreshCcw size={14} className="animate-spin" /> : <Search size={14} />}
                    Sync Ledger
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
                  rowKey={(r) => r.memberNo + r.paymentDate}
                  pagination={{ pageSize: 8 }}
                  size="middle"
                  locale={{ emptyText: <div className="py-20 text-center opacity-40 text-xs font-bold uppercase tracking-widest">No transactions found</div> }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </ConfigProvider>
  );
};

export default DividendPaid;
