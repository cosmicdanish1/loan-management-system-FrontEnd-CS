import React, { useState, useEffect } from 'react';
import { Select, Button, Input, Table, message, ConfigProvider, DatePicker } from 'antd';
import { motion } from 'framer-motion';
import {
  ScrollText, Printer, Search, RefreshCcw,
  MapPin, User, FileCheck, Banknote
} from 'lucide-react';
import { apiService } from '../../../../../../services/api';
import dayjs, { Dayjs } from 'dayjs';

const { Option } = Select;

interface WarrantData {
  memberNo: string;
  memberName: string;
  address: string;
  officeName: string;
  shareBalance: number;
  dividendAmount: number;
  dividendRate: number;
  chequeNo: string;
  paymentDate: string;
  year: number;
}

const DividendWarrant: React.FC = () => {
  const currentYear = new Date().getFullYear();
  const [selectedWing, setSelectedWing] = useState<string>('');
  const [memberNo, setMemberNo] = useState<string>('');
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null]>([
    dayjs(`${currentYear}-04-01`),
    dayjs()
  ]);
  const [loading, setLoading] = useState<boolean>(false);
  const [data, setData] = useState<WarrantData[]>([]);
  const [wings, setWings] = useState<string[]>(["NAGPUR", "AMRAVATI", "PUNE", "MUMBAI"]);

  const handleSearch = async () => {
    setLoading(true);
    try {
      const response = await apiService.getDividendWarrant(
        selectedWing,
        undefined, // office
        dateRange[0]?.format('YYYY-MM-DD'),
        dateRange[1]?.format('YYYY-MM-DD'),
        memberNo
      );

      if (response.success && response.data?.data) {
        setData(response.data.data);
        message.success(`Loaded ${response.data.data.length} warrants`);
      } else {
        setData([]);
        message.info('No warrants found');
      }
    } catch (error) {
      console.error(error);
      message.error('Failed to load warrants');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    if (data.length === 0) return;
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const html = `
          <!DOCTYPE html>
          <html>
          <head>
            <title>Dividend Warrants</title>
            <style>
              @import url('https://fonts.googleapis.com/css2?family=Courier+Prime:wght@400;700&family=Outfit:wght@400;700&display=swap');
              body { margin: 0; padding: 0; background: #e2e8f0; font-family: 'Courier Prime', monospace; }
              .page { 
                 width: 210mm; /* A4 Width */
                 height: 99mm; /* 1/3 A4 approx or separate slip */
                 background: white;
                 padding: 20px;
                 margin: 20px auto;
                 border: 1px dashed #cbd5e1;
                 page-break-after: always;
                 position: relative;
                 box-sizing: border-box;
              }
              @media print {
                 body { background: white; }
                 .page { border: none; margin: 0; }
              }
              .warrant-header { display: flex; justify-content: space-between; border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 20px; }
              .society-name { font-family: 'Outfit', sans-serif; font-weight: 700; font-size: 16px; text-transform: uppercase; }
              .warrant-title { font-size: 14px; font-weight: 700; border: 1px solid #000; padding: 5px 10px; }
              
              .row { display: flex; margin-bottom: 10px; }
              .col { flex: 1; }
              .label { font-size: 10px; font-weight: 700; text-transform: uppercase; color: #64748b; }
              .val { font-size: 12px; font-weight: 700; color: #000; }
              
              .cheque-box { border: 2px solid #000; padding: 15px; margin-top: 20px; display: flex; justify-content: space-between; align-items: center; }
              .amount-box { font-size: 18px; font-weight: 700; }
              .signature { border-top: 1px solid #000; width: 200px; text-align: center; font-size: 10px; margin-top: 30px; margin-left: auto; }
            </style>
          </head>
          <body>
            ${data.map(w => `
              <div class="page">
                 <div class="warrant-header">
                    <div class="society-name">Espat Employees Co-Op Society Ltd.<br><span style="font-size: 10px; font-weight: 400;">Regd. No. 12345 • Nagpur</span></div>
                    <div class="warrant-title">DIVIDEND WARRANT ${w.year}</div>
                 </div>
                 
                 <div class="row">
                    <div class="col">
                       <div class="label">Warrant No</div>
                       <div class="val">${w.chequeNo || '__________'}</div>
                    </div>
                    <div class="col" style="text-align: right;">
                       <div class="label">Date</div>
                       <div class="val">${w.paymentDate ? dayjs(w.paymentDate).format('DD/MM/YYYY') : dayjs().format('DD/MM/YYYY')}</div>
                    </div>
                 </div>

                 <div class="row" style="margin-top: 20px;">
                    <div class="col" style="flex: 2;">
                       <div class="label">pay to</div>
                       <div class="val" style="font-size: 14px;">${w.memberName} (M.No: ${w.memberNo})</div>
                       <div class="val" style="font-size: 10px; margin-top: 5px;">${w.address || 'Address on record'}</div>
                    </div>
                    <div class="col">
                       <div class="label">Office</div>
                       <div class="val">${w.officeName}</div>
                    </div>
                 </div>

                 <div class="cheque-box">
                    <div>
                       <div class="label">Sum of Rupees</div>
                       <div class="val" style="text-transform: uppercase;">** Rupees ${w.dividendAmount} Only **</div>
                    </div>
                    <div class="amount-box">₹${w.dividendAmount.toFixed(2)}</div>
                 </div>

                 <div class="signature">Authorized Signatory</div>
              </div>
            `).join('')}
             <script>window.onload = () => { window.print(); window.close(); }</script>
          </body>
          </html>
        `;
    printWindow.document.write(html);
    printWindow.document.close();
  };

  const columns = [
    {
      title: 'Member Details', dataIndex: 'memberName', render: (t: string, r: WarrantData) => (
        <div>
          <div className="font-bold text-slate-700 text-xs">{t}</div>
          <div className="text-[10px] text-slate-400 font-mono">#{r.memberNo} • {r.officeName}</div>
        </div>
      )
    },
    { title: 'Share Bal', dataIndex: 'shareBalance', align: 'right' as const, render: (v: number) => <span className="font-mono text-xs">₹{v}</span> },
    { title: 'Div Amt', dataIndex: 'dividendAmount', align: 'right' as const, render: (v: number) => <span className="font-mono font-black text-emerald-600">₹{v}</span> },
    { title: 'Cheque No', dataIndex: 'chequeNo', align: 'right' as const, render: (v: string) => <span className="font-mono text-xs">{v || '-'}</span> }
  ];

  return (
    <ConfigProvider theme={{ token: { colorPrimary: '#3b82f6', borderRadius: 8 } }}>
      <div className="min-h-screen bg-[#f8fbff] p-6 font-sans">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between pb-6 border-b border-slate-200/60">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-500 rounded-2xl shadow-lg shadow-blue-200 text-white">
                <ScrollText size={24} strokeWidth={2.5} />
              </div>
              <div>
                <h1 className="text-xl font-black text-slate-800 uppercase italic tracking-tight">Dividend Warrants</h1>
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                  <FileCheck size={10} /> Printing Registry • 5.3.4
                </div>
              </div>
            </div>
            <Button onClick={handlePrint} icon={<Printer size={16} />} disabled={data.length === 0}>Print Warrants</Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Filters */}
            <div className="lg:col-span-1">
              <div className="bg-white p-6 rounded-[2rem] shadow-xl border border-white space-y-4">
                <h3 className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-800 mb-4">
                  <Search size={14} className="text-blue-500" /> Warrant Search
                </h3>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Date Range</label>
                  <DatePicker.RangePicker className="w-full" value={dateRange} onChange={setDateRange} format="DD-MMM-YYYY" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Wing</label>
                  <Select className="w-full" value={selectedWing} onChange={setSelectedWing} allowClear placeholder="Select Wing">
                    {wings.map(w => <Option key={w} value={w}>{w}</Option>)}
                  </Select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Member No</label>
                  <Input value={memberNo} onChange={e => setMemberNo(e.target.value)} placeholder="Specific Member" />
                </div>
                <Button onClick={handleSearch} block type="primary" size="large" className="bg-slate-900 border-none rounded-xl font-black uppercase tracking-widest text-[10px] h-12">
                  {loading ? <RefreshCcw className="animate-spin" /> : 'Find Warrants'}
                </Button>
              </div>
            </div>

            {/* List */}
            <div className="lg:col-span-3">
              <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden min-h-[400px]">
                <Table
                  dataSource={data}
                  columns={columns}
                  pagination={{ pageSize: 8 }}
                  locale={{ emptyText: <div className="py-20 text-center opacity-40 text-xs font-bold uppercase tracking-widest">No warrants generated</div> }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </ConfigProvider>
  );
};

export default DividendWarrant;
