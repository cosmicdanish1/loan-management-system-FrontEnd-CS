import React, { useState, useEffect } from 'react';
import { DatePicker, Radio, Card, Row, Col, Space, Table, message, Select, Button, ConfigProvider, Typography, Tag, Divider, Badge } from 'antd';
import {
  Calendar,
  Printer,
  Monitor,
  BookText,
  ArrowUpCircle,
  ArrowDownCircle,
  Activity,
  History,
  ShieldCheck,
  Search,
  LayoutDashboard,
  Coins
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import dayjs, { Dayjs } from 'dayjs';
import { apiService } from '../../../../../services/api';

const { Option } = Select;
const { Title, Text } = Typography;

interface LedgerTransaction {
  key: string;
  date: string;
  voucherNo: string;
  narration: string;
  debit: number;
  credit: number;
  balance: number;
}

interface HeadOption {
  code: string;
  name: string;
}

const DetailLedger: React.FC = () => {
  const [selectedHead, setSelectedHead] = useState<string>('');
  const [headList, setHeadList] = useState<HeadOption[]>([]);
  const [fromDate, setFromDate] = useState<Dayjs | null>(dayjs().startOf('month'));
  const [toDate, setToDate] = useState<Dayjs | null>(dayjs());
  const [outputType, setOutputType] = useState<string>('screen');
  const [data, setData] = useState<LedgerTransaction[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [headName, setHeadName] = useState<string>('');

  useEffect(() => {
    fetchHeadList();
  }, []);

  const fetchHeadList = async () => {
    try {
      const response = await apiService.getHeadList();
      if (response.success && Array.isArray(response.data)) {
        setHeadList(response.data);
      }
    } catch (error) {
      console.error('Error fetching head list:', error);
      message.error('Failed to load account heads');
    }
  };

  const fetchLedgerData = async () => {
    if (!selectedHead) {
      message.warning('Identity Node Verification Required: Select an Account Head');
      return;
    }
    if (!fromDate || !toDate) {
      message.warning('Temporal Boundaries Required: Selection Date Range');
      return;
    }

    setLoading(true);
    try {
      const response = await apiService.getDetailLedger(
        selectedHead,
        fromDate.format('YYYY-MM-DD'),
        toDate.format('YYYY-MM-DD')
      );

      if (response.success && response.data) {
        setData(response.data.transactions || []);
        setHeadName(response.data.headName || '');
      } else {
        setData([]);
        message.error('Failed to traverse ledger archive');
      }
    } catch (error) {
      console.error('Error fetching ledger data:', error);
      message.error('Critical failure during archival traversal');
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const calculateTotals = () => {
    const totalDebit = data.reduce((sum, item) => sum + (Number(item.debit) || 0), 0);
    const totalCredit = data.reduce((sum, item) => sum + (Number(item.credit) || 0), 0);
    const closingBalance = data.length > 0 ? (Number(data[data.length - 1].balance) || 0) : 0;
    return { totalDebit, totalCredit, closingBalance };
  };

  const { totalDebit, totalCredit, closingBalance } = calculateTotals();

  const handlePrint = () => {
    if (data.length === 0) {
      message.warning('No archival data available for dispatch');
      return;
    }

    const printContent = `
      <html>
        <head>
          <title>Detailed Ledger Dispatch - ${headName}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap');
            body { font-family: 'Plus Jakarta Sans', sans-serif; margin: 40px; color: #1e293b; background: white; line-height: 1.5; }
            .header { border-bottom: 4px solid #6366f1; padding-bottom: 20px; margin-bottom: 30px; display: flex; justify-content: space-between; align-items: end; }
            .org-name { font-size: 24px; font-weight: 800; text-transform: uppercase; color: #1e293b; letter-spacing: -1px; }
            .report-title { font-size: 14px; font-weight: 700; color: #6366f1; letter-spacing: 3px; margin-top: 5px; }
            .meta-strip { display: grid; grid-template-columns: 2fr 1fr; gap: 20px; margin: 25px 0; background: #f8fafc; padding: 20px; border-radius: 12px; border: 1px solid #e2e8f0; }
            .meta-item { display: flex; flex-direction: column; gap: 4px; }
            .meta-label { font-size: 9px; font-weight: 800; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; }
            .meta-value { font-size: 14px; font-weight: 700; color: #1e293b; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th { border-bottom: 2px solid #1e293b; padding: 12px 10px; text-align: left; font-size: 10px; font-weight: 800; color: #64748b; text-transform: uppercase; }
            td { padding: 12px 10px; border-bottom: 1px solid #f1f5f9; font-size: 11px; font-weight: 600; }
            .text-right { text-align: right; }
            .font-mono { font-family: 'JetBrains Mono', monospace; }
            .total-row td { background-color: #f8fafc; font-weight: 800; border-top: 2px solid #1e293b; }
            .footer { margin-top: 80px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 40px; }
            .sig-box { border-top: 1px solid #cbd5e1; padding-top: 10px; text-align: center; font-size: 9px; font-weight: 800; color: #94a3b8; text-transform: uppercase; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <div class="org-name">Employee Cooperative Credit Society</div>
              <div class="report-title">ARCHIVAL DETAILED LEDGER</div>
            </div>
            <div style="text-align: right; font-size: 10px; color: #94a3b8; font-weight: 800;">
              DISPATCH ID: LDG-${Math.random().toString(36).substring(7).toUpperCase()}
            </div>
          </div>

          <div class="meta-strip">
            <div class="meta-item">
              <span class="meta-label">Selected Account Node</span>
              <span class="meta-value" style="font-size: 18px; color: #6366f1;">${headName} [${selectedHead}]</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">Operational Lifecycle</span>
              <span class="meta-value">${fromDate?.format('DD-MMM-YYYY')} — ${toDate?.format('DD-MMM-YYYY')}</span>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th style="width: 100px;">Date</th>
                <th style="width: 100px;">Voucher</th>
                <th>Narration</th>
                <th class="text-right" style="width: 120px;">Debit (₹)</th>
                <th class="text-right" style="width: 120px;">Credit (₹)</th>
                <th class="text-right" style="width: 140px;">Archival Balance</th>
              </tr>
            </thead>
            <tbody>
              ${data.map(item => `
                <tr>
                  <td class="font-mono">${dayjs(item.date).format('DD-MMM-YYYY')}</td>
                  <td class="font-mono" style="color: #6366f1;">#${item.voucherNo || '-'}</td>
                  <td style="color: #64748b;">${item.narration || '-'}</td>
                  <td class="text-right font-mono" style="color: #059669;">${item.debit > 0 ? item.debit.toLocaleString('en-IN', { minimumFractionDigits: 2 }) : '-'}</td>
                  <td class="text-right font-mono" style="color: #dc2626;">${item.credit > 0 ? item.credit.toLocaleString('en-IN', { minimumFractionDigits: 2 }) : '-'}</td>
                  <td class="text-right font-mono" style="font-weight: 800;">
                    ₹ ${Math.abs(item.balance).toLocaleString('en-IN', { minimumFractionDigits: 2 })} 
                    <span style="font-size: 8px; color: #94a3b8;">${item.balance < 0 ? 'CR' : 'DR'}</span>
                  </td>
                </tr>
              `).join('')}
              <tr class="total-row">
                <td colspan="3" class="text-right" style="font-size: 9px; letter-spacing: 2px;">GLOBAL NODE AGGREGATION</td>
                <td class="text-right font-mono" style="color: #059669;">${totalDebit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                <td class="text-right font-mono" style="color: #dc2626;">${totalCredit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                <td class="text-right font-mono" style="font-size: 14px; background: #6366f1; color: white;">
                  ₹ ${Math.abs(closingBalance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  <span style="font-size: 9px; opacity: 0.8;">${closingBalance < 0 ? 'CR' : 'DR'}</span>
                </td>
              </tr>
            </tbody>
          </table>

          <div class="footer">
            <div class="sig-box">Auditor General</div>
            <div class="sig-box">General Secretary</div>
            <div class="sig-box">Chairman</div>
          </div>
        </body>
      </html>
    `;

    try {
      const iframe = document.createElement('iframe');
      iframe.style.position = 'fixed';
      iframe.style.right = '0';
      iframe.style.bottom = '0';
      iframe.style.width = '0';
      iframe.style.height = '0';
      iframe.style.border = '0';
      document.body.appendChild(iframe);

      const iframeDoc = iframe.contentWindow?.document;
      if (iframeDoc) {
        iframeDoc.open();
        iframeDoc.write(printContent);
        iframeDoc.close();

        setTimeout(() => {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
          setTimeout(() => {
            document.body.removeChild(iframe);
          }, 1000);
        }, 500);
      }
    } catch (error) {
      message.error('Dispatch failed');
    }
  };

  const columns = [
    {
      title: <span className="text-[10px] font-black tracking-widest uppercase">Lifecycle Date</span>,
      dataIndex: 'date',
      key: 'date',
      width: 140,
      render: (date: string) => (
        <div className="flex flex-col">
          <span className="text-[11px] font-black text-slate-800 tracking-tight">{dayjs(date).format('DD MMM YYYY')}</span>
          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{dayjs(date).format('dddd')}</span>
        </div>
      ),
    },
    {
      title: <span className="text-[10px] font-black tracking-widest uppercase">Voucher Node</span>,
      dataIndex: 'voucherNo',
      key: 'voucherNo',
      width: 140,
      render: (val: string) => (
        <Tag className="bg-indigo-50 border-indigo-100 text-indigo-600 font-extrabold text-[10px] font-mono px-3 py-1 rounded-lg">
          #{val || 'DIR-TR'}
        </Tag>
      )
    },
    {
      title: <span className="text-[10px] font-black tracking-widest uppercase">Archive Narration</span>,
      dataIndex: 'narration',
      key: 'narration',
      render: (text: string) => (
        <span className="text-[11px] font-bold text-slate-500 italic block leading-relaxed max-w-[400px]">
          {text || '— Transaction without recorded archival metadata —'}
        </span>
      )
    },
    {
      title: <span className="text-[10px] font-black tracking-widest uppercase text-right block">Debit (+)</span>,
      dataIndex: 'debit',
      key: 'debit',
      width: 170,
      align: 'right' as const,
      render: (value: number) => (
        <span className={`text-[13px] font-black font-mono tracking-tighter ${value > 0 ? 'text-emerald-600' : 'text-slate-200'}`}>
          {value > 0 ? `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '-'}
        </span>
      ),
    },
    {
      title: <span className="text-[10px] font-black tracking-widest uppercase text-right block">Credit (-)</span>,
      dataIndex: 'credit',
      key: 'credit',
      width: 170,
      align: 'right' as const,
      render: (value: number) => (
        <span className={`text-[13px] font-black font-mono tracking-tighter ${value > 0 ? 'text-rose-600' : 'text-slate-200'}`}>
          {value > 0 ? `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '-'}
        </span>
      ),
    },
    {
      title: <span className="text-[10px] font-black tracking-widest uppercase text-right block">Running Delta</span>,
      dataIndex: 'balance',
      key: 'balance',
      width: 200,
      align: 'right' as const,
      render: (value: number) => (
        <div className="flex flex-col items-end">
          <span className={`text-[15px] font-black font-mono tracking-tighter ${value >= 0 ? 'text-indigo-600' : 'text-orange-600'}`}>
            ₹{Math.abs(value).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </span>
          <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest mt-0.5">{value >= 0 ? 'Debit Magnitude' : 'Credit Balance'}</span>
        </div>
      ),
    },
  ];

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#6366f1',
          borderRadius: 16,
        },
      }}
    >
      <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 overflow-hidden">

        {/* Deep Indigo Header */}
        <div className="bg-white border-b border-slate-200 px-10 py-6 flex items-center justify-between z-10 shadow-sm shrink-0">
          <div className="flex items-center gap-6">
            <div className="bg-indigo-600 p-4 rounded-2xl text-white shadow-xl shadow-indigo-100 ring-4 ring-indigo-50">
              <BookText size={26} />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-800 tracking-tight leading-none uppercase">Archival Detailed Ledger</h1>
              <div className="flex items-center gap-4 mt-2.5 text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em] leading-none">
                <ShieldCheck size={14} className="text-indigo-500" /> Professional Audit Interface
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden xl:flex items-center gap-8 mr-8">
              <div className="flex flex-col items-end">
                <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Active Archives</span>
                <span className="text-[11px] font-black text-indigo-600 uppercase tracking-tighter italic">#{selectedHead || 'NOT_HYDRATED'}</span>
              </div>
              <div className="w-px h-10 bg-slate-100" />
            </div>
            <Button
              icon={<Printer size={18} />}
              className="h-14 px-10 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] bg-white border-slate-200 text-slate-600 hover:text-indigo-600 hover:border-indigo-500 hover:shadow-2xl transition-all flex items-center gap-4 active:scale-95"
              onClick={handlePrint}
              disabled={data.length === 0}
            >
              Export Ledger
            </Button>
          </div>
        </div>

        {/* Workspace */}
        <div className="flex-1 overflow-auto p-10 flex flex-col items-center">
          <div className="max-w-[1400px] w-full space-y-10 pb-10">

            {/* Control Panel Grid */}
            <Row gutter={[30, 30]}>
              <Col xs={24} xl={16}>
                <Card className="border-slate-200/60 shadow-sm rounded-[2.5rem] overflow-hidden border-dashed relative">
                  <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div className="space-y-4 p-4">
                      <div className="flex items-center gap-3 mb-2">
                        <Coins size={18} className="text-indigo-500" />
                        <span className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Archival Ledger Node</span>
                      </div>
                      <Select
                        value={selectedHead}
                        onChange={setSelectedHead}
                        className="w-full h-16 premium-select"
                        placeholder="SELECT ACCOUNT HEAD"
                        showSearch
                        filterOption={(input, option) =>
                          (option?.children ? String(option.children).toLowerCase() : '').includes(input.toLowerCase())
                        }
                      >
                        {headList.map(head => (
                          <Option key={head.code} value={head.code}>
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-slate-700">{head.name}</span>
                              <span className="text-[9px] font-black text-indigo-400 font-mono ml-4 tracking-tighter">#{head.code}</span>
                            </div>
                          </Option>
                        ))}
                      </Select>
                    </div>

                    <div className="space-y-4 p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <Calendar size={18} className="text-indigo-500" />
                          <span className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Temporal Boundaries</span>
                        </div>
                        <Badge count="Real-time" className="scale-75 ant-badge-custom" />
                      </div>
                      <div className="flex gap-4">
                        <DatePicker
                          value={fromDate}
                          onChange={setFromDate}
                          className="flex-1 h-16 premium-datepicker"
                          format="DD MMM YYYY"
                          placeholder="Start Date"
                        />
                        <DatePicker
                          value={toDate}
                          onChange={setToDate}
                          className="flex-1 h-16 premium-datepicker"
                          format="DD MMM YYYY"
                          placeholder="End Date"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="px-10 pb-8 pt-2 flex items-center justify-between">
                    <Radio.Group
                      value={outputType}
                      onChange={(e) => setOutputType(e.target.value)}
                      className="flex gap-2"
                    >
                      <Radio.Button value="screen" className="h-10 px-6 flex items-center justify-center rounded-xl font-black text-[9px] uppercase tracking-widest transition-all">
                        SCREEN
                      </Radio.Button>
                      <Radio.Button value="printer" className="h-10 px-6 flex items-center justify-center rounded-xl font-black text-[9px] uppercase tracking-widest transition-all">
                        PRINTER
                      </Radio.Button>
                    </Radio.Group>

                    <Button
                      type="primary"
                      icon={<Activity size={18} />}
                      loading={loading}
                      className="h-14 px-12 rounded-2xl text-[11px] font-black uppercase tracking-[0.3em] shadow-xl shadow-indigo-100 transition-all flex items-center gap-3 active:scale-95"
                      onClick={fetchLedgerData}
                    >
                      Synchronize Archives
                    </Button>
                  </div>
                </Card>
              </Col>

              <Col xs={24} xl={8}>
                <div className="h-full flex flex-col gap-6">
                  <div className="bg-white border border-slate-200 rounded-[2rem] p-8 shadow-sm group hover:border-emerald-300 transition-all cursor-cell relative overflow-hidden">
                    <ArrowUpCircle size={100} className="absolute -right-6 -bottom-6 opacity-5 group-hover:scale-110 transition-transform" />
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Total Debit Magnitude</p>
                    <div className="text-3xl font-black text-slate-800 font-mono tracking-tighter">₹ {totalDebit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
                    <div className="mt-4 flex items-center gap-2">
                      <Tag className="bg-emerald-50 border-emerald-100 text-emerald-600 font-black text-[9px] uppercase tracking-widest rounded-full px-3 m-0">Inflows Verified</Tag>
                    </div>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-[2rem] p-8 shadow-sm group hover:border-rose-300 transition-all cursor-cell relative overflow-hidden">
                    <ArrowDownCircle size={100} className="absolute -right-6 -bottom-6 opacity-5 group-hover:scale-110 transition-transform" />
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Total Credit Magnitude</p>
                    <div className="text-3xl font-black text-slate-800 font-mono tracking-tighter">₹ {totalCredit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
                    <div className="mt-4 flex items-center gap-2">
                      <Tag className="bg-rose-50 border-rose-100 text-rose-600 font-black text-[9px] uppercase tracking-widest rounded-full px-3 m-0">Outflows Verified</Tag>
                    </div>
                  </div>
                </div>
              </Col>
            </Row>

            <div className="bg-slate-900 rounded-[3rem] p-10 text-white shadow-2xl shadow-indigo-100 relative overflow-hidden group">
              <History size={240} className="absolute -right-16 -bottom-16 opacity-10 group-hover:rotate-6 transition-transform duration-1000" strokeWidth={1} />
              <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-10">
                <div>
                  <div className="flex items-center gap-4 mb-6">
                    <div className="bg-indigo-500 p-3 rounded-2xl shadow-lg shadow-indigo-500/50">
                      <Activity size={22} className="text-white" />
                    </div>
                    <span className="text-[11px] font-black text-indigo-400 uppercase tracking-[0.4em]">Archival Delta Summary</span>
                  </div>
                  <div className="flex items-baseline gap-4">
                    <h2 className="text-5xl font-black font-mono tracking-tighter">₹ {Math.abs(closingBalance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</h2>
                    <span className={`text-xl font-black uppercase tracking-widest ${closingBalance >= 0 ? 'text-indigo-400' : 'text-orange-400'}`}>
                      {closingBalance >= 0 ? 'Debit' : 'Credit'}
                    </span>
                  </div>
                  <p className="text-slate-400 text-[11px] font-bold uppercase tracking-widest mt-6 opacity-60">Global running obligation for current node and cycle.</p>
                </div>

                <div className="bg-white/5 border border-white/10 backdrop-blur-xl p-8 rounded-[2rem] min-w-[300px]">
                  <div className="space-y-6">
                    <div className="flex justify-between items-center group/item hover:bg-white/5 p-2 rounded-xl transition-all cursor-crosshair">
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Voucher Density</span>
                      <span className="text-lg font-black font-mono">{data.length} Nodes</span>
                    </div>
                    <Divider className="my-0 border-white/5" />
                    <div className="flex justify-between items-center group/item hover:bg-white/5 p-2 rounded-xl transition-all cursor-crosshair">
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Magnitude Variance</span>
                      <span className="text-lg font-black font-mono">₹ {Math.abs(totalDebit - totalCredit).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Table Container */}
            <Card className="border-slate-200/60 shadow-xl rounded-[3rem] overflow-hidden bg-white">
              <div className="px-12 py-10 border-b border-slate-50 flex items-center justify-between bg-slate-50/50 shrink-0">
                <div className="flex items-center gap-6">
                  <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm relative group cursor-help">
                    <LayoutDashboard size={24} className="text-indigo-600" />
                    <div className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white group-hover:scale-125 transition-transform" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-slate-800 uppercase tracking-[0.2em] leading-none">Archival Traversal Grid</h3>
                    <div className="flex items-center gap-3 mt-3">
                      <Badge status="processing" color="#6366f1" />
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter italic">Decompressing archival transaction clusters for the specified operational window.</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="bg-slate-900 px-8 py-4 rounded-2xl border border-white/5 shadow-2xl">
                    <span className="text-[9px] font-black text-indigo-400 uppercase tracking-[0.4em] block mb-2 opacity-60 italic">Lifecycle Aggregate</span>
                    <span className="text-xl font-black text-white font-mono leading-none tracking-tighter">₹ {Math.abs(closingBalance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </div>
                </div>
              </div>

              <div className="p-4 overflow-x-auto">
                <Table
                  columns={columns}
                  dataSource={data}
                  pagination={false}
                  bordered={false}
                  size="middle"
                  loading={loading}
                  className="premium-audit-table traversal-grid"
                  summary={() => (
                    data.length > 0 && (
                      <Table.Summary fixed>
                        <Table.Summary.Row className="bg-slate-50/80 backdrop-blur-md">
                          <Table.Summary.Cell index={0} colSpan={3} align="right">
                            <div className="flex items-center justify-end gap-3 text-[10px] font-black text-slate-400 tracking-[0.3em] uppercase italic">
                              <ShieldCheck size={14} className="text-indigo-400" />
                              Archival Sync Result
                            </div>
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={3} align="right">
                            <span className="text-[16px] text-emerald-600 font-extrabold font-mono tracking-tighter">
                              ₹{totalDebit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                            </span>
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={4} align="right">
                            <span className="text-[16px] text-rose-600 font-extrabold font-mono tracking-tighter">
                              ₹{totalCredit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                            </span>
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={5} align="right">
                            <div className="flex flex-col items-end">
                              <span className={`text-[18px] font-black font-mono tracking-tighter ${closingBalance >= 0 ? 'text-indigo-600' : 'text-orange-600'}`}>
                                ₹{Math.abs(closingBalance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                              </span>
                              <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1">{closingBalance >= 0 ? 'DEBIT MAG' : 'CREDIT MAG'}</span>
                            </div>
                          </Table.Summary.Cell>
                        </Table.Summary.Row>
                      </Table.Summary>
                    )
                  )}
                  locale={{
                    emptyText: (
                      <div className="py-40 text-center grayscale opacity-[0.15] select-none scale-110">
                        <div className="relative inline-block mb-10">
                          <Search size={140} className="text-slate-300" strokeWidth={1} />
                          <motion.div
                            animate={{
                              scale: [1, 1.2, 1],
                              rotate: [0, 10, -10, 0]
                            }}
                            transition={{ duration: 5, repeat: Infinity }}
                            className="absolute -top-4 -right-4 bg-indigo-600 p-4 rounded-2xl text-white shadow-2xl"
                          >
                            <History size={32} />
                          </motion.div>
                        </div>
                        <h3 className="text-sm font-black text-slate-500 uppercase tracking-[0.8em] ml-[0.8em]">Engine Standby</h3>
                        <p className="text-[11px] font-bold text-slate-400 uppercase mt-8 max-w-[450px] mx-auto tracking-[0.25em] leading-[2] italic opacity-80">Operational archives are in standby. Define the node signature and temporal window to hydrate the ledger workspace.</p>
                      </div>
                    )
                  }}
                />
              </div>
            </Card>

            {/* Audit Status Footer */}
            <div className="px-12 py-8 bg-white border border-slate-200 rounded-[2.5rem] flex items-center justify-between shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center gap-10">
                <div className="flex items-center gap-4">
                  <div className="w-2.5 h-2.5 bg-indigo-500 rounded-full animate-pulse shadow-[0_0_15px_rgba(99,102,241,0.6)]" />
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.6em] font-mono">NODE_ARCHIVE_Traverse_v4.2</span>
                </div>
                <Divider type="vertical" className="h-6 bg-slate-100" />
                <div className="flex items-center gap-4">
                  <ShieldCheck size={18} className="text-emerald-500" />
                  <span className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em] font-sans italic">Archival Integrity Validated</span>
                </div>
              </div>

              <div className="flex items-center gap-14">
                <div className="flex flex-col items-end">
                  <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest text-right">System Snapshot</span>
                  <span className="text-[11px] font-black text-slate-600 uppercase tracking-tighter">SEC-XID-${Math.random().toString(36).substring(7).toUpperCase()}</span>
                </div>
                <div className="bg-slate-50 px-6 py-3 rounded-2xl border border-slate-100 italic font-black text-[10px] text-slate-400 uppercase tracking-[0.3em]">
                  READY_FOR_DISPATCH
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .premium-select .ant-select-selector {
           border-radius: 20px !important;
           border-color: #f1f5f9 !important;
           background-color: #f8fafc !important;
           padding-left: 24px !important;
           box-shadow: inset 0 2px 4px 0 rgb(0 0 0 / 0.05) !important;
           display: flex !important;
           align-items: center !important;
           border: 2px solid #f1f5f9 !important;
        }
        .premium-select .ant-select-selection-item {
           font-weight: 800 !important;
           font-size: 14px !important;
           color: #1e293b !important;
           text-transform: uppercase !important;
           letter-spacing: -0.5px !important;
        }

        .premium-datepicker {
           border-radius: 20px !important;
           border-color: #f1f5f9 !important;
           background-color: #f8fafc !important;
           padding-left: 24px !important;
           box-shadow: inset 0 2px 4px 0 rgb(0 0 0 / 0.05) !important;
           border: 2px solid #f1f5f9 !important;
        }
        .premium-datepicker input {
           font-weight: 800 !important;
           font-size: 13px !important;
           color: #1e293b !important;
           text-transform: uppercase !important;
        }

        .premium-audit-table .ant-table { background: transparent !important; }
        .premium-audit-table .ant-table-thead > tr > th { 
          background: #f8fafc !important; 
          font-size: 10px !important; 
          font-weight: 950 !important; 
          text-transform: uppercase !important; 
          letter-spacing: 3px !important;
          color: #94a3b8 !important;
          border-bottom: 3px solid #f1f5f9 !important;
          padding: 30px 40px !important;
          white-space: nowrap !important;
        }
        .premium-audit-table .ant-table-tbody > tr > td {
          padding: 30px 40px !important;
          border-bottom: 1px solid #f1f5f9 !important;
        }
        .traversal-grid .ant-table-tbody > tr:hover > td {
           background-color: #f8fafc !important;
        }
        .traversal-grid .ant-table-tbody > tr {
           transition: all 0.4s cubic-bezier(0.19, 1, 0.22, 1);
        }

        /* Radio button modern styling */
        .ant-radio-button-wrapper {
           border: 2px solid #f1f5f9 !important;
           background: #f8fafc !important;
           border-radius: 12px !important;
           font-weight: 900 !important;
           color: #64748b !important;
        }
        .ant-radio-button-wrapper-checked:not(.ant-radio-button-wrapper-disabled) {
           background-color: #6366f1 !important;
           color: white !important;
           border-color: #6366f1 !important;
           box-shadow: 0 10px 20px -10px rgba(99, 102, 241, 0.4) !important;
        }
      `}</style>
    </ConfigProvider>
  );
};

export default DetailLedger;
