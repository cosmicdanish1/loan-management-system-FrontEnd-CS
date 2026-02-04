import React, { useState, useEffect } from 'react';
import { DatePicker, Radio, Card, Row, Col, Space, Table, message, Select, Button, ConfigProvider, Typography, Tag, Divider, Badge } from 'antd';
import {
  Calendar,
  Printer,
  Monitor,
  Landmark,
  ArrowUpCircle,
  ArrowDownCircle,
  Activity,
  History,
  ShieldCheck,
  Search,
  LayoutDashboard,
  Building2,
  Lock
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

interface BankOption {
  code: string;
  name: string;
}

const BankDetailLedger: React.FC = () => {
  const [selectedBank, setSelectedBank] = useState<string>('');
  const [bankList, setBankList] = useState<BankOption[]>([]);
  const [fromDate, setFromDate] = useState<Dayjs | null>(dayjs().startOf('month'));
  const [toDate, setToDate] = useState<Dayjs | null>(dayjs());
  const [outputType, setOutputType] = useState<string>('screen');
  const [data, setData] = useState<LedgerTransaction[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [bankName, setBankName] = useState<string>('');
  const [openingBalance, setOpeningBalance] = useState<number>(0);

  useEffect(() => {
    fetchBankList();
  }, []);

  const fetchBankList = async () => {
    try {
      const response = await apiService.getBankList();
      if (response.success && Array.isArray(response.data)) {
        setBankList(response.data);
      }
    } catch (error) {
      console.error('Error fetching bank list:', error);
      message.error('Failed to load institutional vault nodes');
    }
  };

  const fetchLedgerData = async () => {
    if (!selectedBank) {
      message.warning('Vault Node Required: Please select a bank account');
      return;
    }
    if (!fromDate || !toDate) {
      message.warning('Temporal Boundaries Required: Selection Date Range');
      return;
    }

    setLoading(true);
    try {
      const response = await apiService.getBankDetailLedger(
        selectedBank,
        fromDate.format('YYYY-MM-DD'),
        toDate.format('YYYY-MM-DD')
      );

      if (response.success && response.data) {
        setData(response.data.transactions || []);
        setBankName(response.data.bankName || '');
        setOpeningBalance(response.data.openingBalance || 0);
      } else {
        setData([]);
        message.error('Failed to traverse institutional vault');
      }
    } catch (error) {
      console.error('Error fetching ledger data:', error);
      message.error('Critical failure during vault archival traversal');
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const calculateTotals = () => {
    const totalDebit = data.reduce((sum, item) => sum + (Number(item.debit) || 0), 0);
    const totalCredit = data.reduce((sum, item) => sum + (Number(item.credit) || 0), 0);
    const closingBalance = data.length > 0 ? (Number(data[data.length - 1].balance) || 0) : openingBalance;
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
          <title>Institutional Vault Ledger - ${bankName}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap');
            body { font-family: 'Plus Jakarta Sans', sans-serif; margin: 40px; color: #1e293b; background: white; line-height: 1.5; }
            .header { border-bottom: 4px solid #b45309; padding-bottom: 25px; margin-bottom: 35px; display: flex; justify-content: space-between; align-items: end; }
            .org-name { font-size: 24px; font-weight: 800; text-transform: uppercase; color: #1e293b; letter-spacing: -1px; }
            .report-title { font-size: 14px; font-weight: 700; color: #b45309; letter-spacing: 3px; margin-top: 5px; }
            .info-capsule { display: grid; grid-template-columns: 2fr 1fr; gap: 30px; margin: 30px 0; background: #fffbeb; padding: 25px; border-radius: 16px; border: 1px solid #fef3c7; }
            .capsule-item { display: flex; flex-direction: column; gap: 6px; }
            .capsule-label { font-size: 9px; font-weight: 800; color: #92400e; text-transform: uppercase; letter-spacing: 1px; }
            .capsule-value { font-size: 15px; font-weight: 800; color: #1e293b; }
            table { width: 100%; border-collapse: collapse; margin-top: 25px; }
            th { border-bottom: 2px solid #1e293b; padding: 15px 12px; text-align: left; font-size: 10px; font-weight: 800; color: #64748b; text-transform: uppercase; }
            td { padding: 15px 12px; border-bottom: 1px solid #f1f5f9; font-size: 11px; font-weight: 600; }
            .text-right { text-align: right; }
            .font-mono { font-family: 'JetBrains Mono', monospace; }
            .total-row td { background-color: #fffcf0; font-weight: 800; border-top: 2px solid #b45309; }
            .footer { margin-top: 100px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 50px; }
            .sig-box { border-top: 1px solid #cbd5e1; padding-top: 15px; text-align: center; font-size: 9px; font-weight: 800; color: #94a3b8; text-transform: uppercase; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <div class="org-name">Employee Cooperative Credit Society</div>
              <div class="report-title">INSTITUTIONAL VAULT LEDGER</div>
            </div>
            <div style="text-align: right; font-size: 10px; color: #94a3b8; font-weight: 800;">
              VAULT-AUTH-KEY: ${Math.random().toString(36).substring(7).toUpperCase()}
            </div>
          </div>

          <div class="info-capsule">
            <div class="capsule-item">
              <span class="capsule-label">Institutional Vault Selection</span>
              <span class="capsule-value" style="font-size: 20px; color: #b45309;">${bankName}</span>
            </div>
            <div class="capsule-item">
              <span class="capsule-label">Operational Lifecycle</span>
              <span class="capsule-value">${fromDate?.format('DD MMM YYYY')} — ${toDate?.format('DD MMM YYYY')}</span>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th style="width: 110px;">Timestamp</th>
                <th style="width: 110px;">Voucher</th>
                <th>Narration</th>
                <th class="text-right" style="width: 130px;">Liquidity In (+)</th>
                <th class="text-right" style="width: 130px;">Capital Out (-)</th>
                <th class="text-right" style="width: 150px;">Vault Balance</th>
              </tr>
            </thead>
            <tbody>
              ${data.map(item => `
                <tr>
                  <td class="font-mono">${dayjs(item.date).format('DD-MMM-YYYY')}</td>
                  <td class="font-mono" style="color: #b45309;">#${item.voucherNo || 'VLT-DIR'}</td>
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
                <td colspan="3" class="text-right" style="font-size: 9px; letter-spacing: 2px;">GLOBAL VAULT AGGREGATION</td>
                <td class="text-right font-mono" style="color: #059669;">${totalDebit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                <td class="text-right font-mono" style="color: #dc2626;">${totalCredit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                <td class="text-right font-mono" style="font-size: 16px; background: #b45309; color: white;">
                  ₹ ${Math.abs(closingBalance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  <span style="font-size: 10px; opacity: 0.8;">${closingBalance < 0 ? 'CR' : 'DR'}</span>
                </td>
              </tr>
            </tbody>
          </table>

          <div class="footer">
            <div class="sig-box">Treasury Officer</div>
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
      message.error('Vault Dispatch failed');
    }
  };

  const columns = [
    {
      title: <span className="text-[10px] font-black tracking-widest uppercase">Operational Date</span>,
      dataIndex: 'date',
      key: 'date',
      width: 140,
      render: (date: string) => (
        <div className="flex flex-col">
          <span className="text-[11px] font-black text-slate-800 tracking-tight">{dayjs(date).format('DD MMM YYYY')}</span>
          <span className="text-[9px] font-bold text-amber-600 uppercase tracking-widest mt-0.5">{dayjs(date).format('dddd')}</span>
        </div>
      ),
    },
    {
      title: <span className="text-[10px] font-black tracking-widest uppercase">Vault Node</span>,
      dataIndex: 'voucherNo',
      key: 'voucherNo',
      width: 140,
      render: (val: string) => (
        <Tag className="bg-amber-50 border-amber-100 text-amber-600 font-extrabold text-[10px] font-mono px-3 py-1 rounded-lg">
          #{val || 'VLT-DIR'}
        </Tag>
      )
    },
    {
      title: <span className="text-[10px] font-black tracking-widest uppercase">Archival Metadata</span>,
      dataIndex: 'narration',
      key: 'narration',
      render: (text: string) => (
        <span className="text-[11px] font-bold text-slate-500 italic block leading-relaxed max-w-[400px]">
          {text || '— Vault transaction without recorded metadata —'}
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
      title: <span className="text-[10px] font-black tracking-widest uppercase text-right block">Vault Delta</span>,
      dataIndex: 'balance',
      key: 'balance',
      width: 200,
      align: 'right' as const,
      render: (value: number) => (
        <div className="flex flex-col items-end">
          <span className={`text-[15px] font-black font-mono tracking-tighter ${value >= 0 ? 'text-amber-600' : 'text-orange-600'}`}>
            ₹{Math.abs(value).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </span>
          <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest mt-0.5">{value >= 0 ? 'Vault Debit' : 'Vault Credit'}</span>
        </div>
      ),
    },
  ];

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#b45309',
          borderRadius: 20,
        },
      }}
    >
      <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-amber-100 overflow-hidden">

        {/* GOLD Header */}
        <div className="bg-white border-b border-slate-200 px-10 py-6 flex items-center justify-between z-10 shadow-sm shrink-0">
          <div className="flex items-center gap-6">
            <div className="bg-amber-600 p-4 rounded-2xl text-white shadow-xl shadow-amber-100 ring-4 ring-amber-50">
              <Landmark size={26} />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-800 tracking-tight leading-none uppercase">Institutional Vault Ledger</h1>
              <div className="flex items-center gap-4 mt-2.5 text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em] leading-none">
                <ShieldCheck size={14} className="text-amber-500" /> Secure Treasury Interface
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden xl:flex items-center gap-8 mr-8">
              <div className="flex flex-col items-end">
                <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Vault Presence</span>
                <span className="text-[11px] font-black text-amber-600 uppercase tracking-tighter italic">#{selectedBank || 'NULL_NODE'}</span>
              </div>
              <div className="w-px h-10 bg-slate-100" />
            </div>
            <Button
              icon={<Printer size={18} />}
              className="h-14 px-10 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] bg-white border-slate-200 text-slate-600 hover:text-amber-600 hover:border-amber-500 hover:shadow-2xl transition-all flex items-center gap-4 active:scale-95"
              onClick={handlePrint}
              disabled={data.length === 0}
            >
              Vault Dispatch
            </Button>
          </div>
        </div>

        {/* Workspace */}
        <div className="flex-1 overflow-auto p-10 flex flex-col items-center">
          <div className="max-w-[1500px] w-full space-y-10 pb-10">

            {/* Control Panel Grid */}
            <Row gutter={[30, 30]}>
              <Col xs={24} xl={16}>
                <Card className="border-slate-200/60 shadow-sm rounded-[3rem] overflow-hidden border-dashed relative">
                  <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div className="space-y-4 p-4">
                      <div className="flex items-center gap-3 mb-2">
                        <Building2 size={18} className="text-amber-500" />
                        <span className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Institutional Vault Selection</span>
                      </div>
                      <Select
                        value={selectedBank}
                        onChange={setSelectedBank}
                        className="w-full h-16 premium-select"
                        placeholder="SELECT BANK VAULT"
                        showSearch
                        filterOption={(input, option) => {
                          const optionText = option && option.children ? String(option.children) : '';
                          return optionText.toLowerCase().includes(input.toLowerCase());
                        }}
                      >
                        {bankList.map(bank => (
                          <Option key={bank.code} value={bank.code}>
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-slate-700">{bank.name}</span>
                              <span className="text-[9px] font-black text-amber-400 font-mono ml-4 tracking-tighter">NODE-{bank.code}</span>
                            </div>
                          </Option>
                        ))}
                      </Select>
                    </div>

                    <div className="space-y-4 p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <Calendar size={18} className="text-amber-500" />
                          <span className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Temporal Boundaries</span>
                        </div>
                        <Badge status="processing" color="#b45309" text={<span className="text-[9px] font-black text-amber-600 uppercase">Synchronized</span>} />
                      </div>
                      <div className="flex gap-4">
                        <DatePicker
                          value={fromDate}
                          onChange={setFromDate}
                          className="flex-1 h-16 premium-datepicker"
                          format="DD MMM YYYY"
                        />
                        <DatePicker
                          value={toDate}
                          onChange={setToDate}
                          className="flex-1 h-16 premium-datepicker"
                          format="DD MMM YYYY"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="px-10 pb-10 pt-2 flex items-center justify-between">
                    <Radio.Group
                      value={outputType}
                      onChange={(e) => setOutputType(e.target.value)}
                      className="flex gap-3"
                    >
                      <Radio.Button value="screen" className="h-11 px-8 flex items-center justify-center rounded-xl font-black text-[10px] tracking-widest uppercase transition-all">
                        SCREEN
                      </Radio.Button>
                      <Radio.Button value="printer" className="h-11 px-8 flex items-center justify-center rounded-xl font-black text-[10px] tracking-widest uppercase transition-all">
                        PRINTER
                      </Radio.Button>
                    </Radio.Group>

                    <Button
                      type="primary"
                      icon={<Activity size={20} />}
                      loading={loading}
                      className="h-16 px-14 rounded-2xl text-[12px] font-black uppercase tracking-[0.3em] shadow-2xl shadow-amber-100 transition-all flex items-center gap-4 active:scale-95 border-none bg-amber-600 hover:bg-amber-700 hover:shadow-amber-200"
                      onClick={fetchLedgerData}
                    >
                      Traverse Vault Archives
                    </Button>
                  </div>
                </Card>
              </Col>

              <Col xs={24} xl={8}>
                <div className="h-full flex flex-col gap-6">
                  <div className="bg-white border border-slate-200 rounded-[2.5rem] p-9 shadow-sm group hover:border-emerald-300 transition-all cursor-cell relative overflow-hidden">
                    <ArrowUpCircle size={100} className="absolute -right-6 -bottom-6 opacity-5 group-hover:scale-110 transition-transform" />
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 text-emerald-600">Archival Liquidity Inflows</p>
                    <div className="text-3xl font-black text-slate-800 font-mono tracking-tighter">₹ {totalDebit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
                    <div className="mt-4">
                      <Tag className="bg-emerald-50 border-emerald-100 text-emerald-600 font-black text-[9px] uppercase tracking-widest rounded-full px-4 m-0">Verified Integrity</Tag>
                    </div>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-[2.5rem] p-9 shadow-sm group hover:border-rose-300 transition-all cursor-cell relative overflow-hidden">
                    <ArrowDownCircle size={100} className="absolute -right-6 -bottom-6 opacity-5 group-hover:scale-110 transition-transform" />
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 text-rose-600">Archival Capital Outflows</p>
                    <div className="text-3xl font-black text-slate-800 font-mono tracking-tighter">₹ {totalCredit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
                    <div className="mt-4">
                      <Tag className="bg-rose-50 border-rose-100 text-rose-600 font-black text-[9px] uppercase tracking-widest rounded-full px-4 m-0">Verified Integrity</Tag>
                    </div>
                  </div>
                </div>
              </Col>
            </Row>

            <div className="bg-slate-900 rounded-[4rem] p-12 text-white shadow-2xl shadow-amber-50 relative overflow-hidden group border border-white/5">
              <History size={260} className="absolute -right-16 -bottom-16 opacity-10 group-hover:rotate-12 transition-transform duration-1000" strokeWidth={0.5} />
              <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-12">
                <div className="flex-1 w-full lg:w-auto">
                  <div className="flex items-center gap-5 mb-8">
                    <div className="bg-amber-500 p-4 rounded-3xl shadow-lg shadow-amber-500/50">
                      <Lock size={26} className="text-white" />
                    </div>
                    <span className="text-[12px] font-black text-amber-400 uppercase tracking-[0.5em]">Consolidated Vault Liquidity</span>
                  </div>
                  <div className="flex items-baseline gap-6">
                    <h2 className="text-6xl font-black font-mono tracking-tighter text-white">₹ {Math.abs(closingBalance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</h2>
                    <div className={`px-5 py-2 rounded-full text-[11px] font-black uppercase tracking-widest ${closingBalance >= 0 ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'}`}>
                      {closingBalance >= 0 ? 'Primary Debit' : 'Institutional Credit'}
                    </div>
                  </div>
                  <p className="text-slate-500 text-[11px] font-bold uppercase tracking-[0.2em] mt-8 max-w-[500px] leading-relaxed italic opacity-70">Secured running liquidity magnitude for the selected institutional vault node and operational lifecycle temporal window.</p>
                </div>

                <div className="bg-white/5 border border-white/10 backdrop-blur-3xl p-10 rounded-[3rem] min-w-[350px] shadow-2xl">
                  <div className="space-y-8">
                    <div className="flex justify-between items-center group/item hover:bg-white/5 p-3 rounded-2xl transition-all">
                      <span className="text-[11px] font-black text-slate-500 uppercase tracking-[0.25em]">Archival Density</span>
                      <span className="text-xl font-black font-mono text-amber-400">{data.length} Clusters</span>
                    </div>
                    <Divider className="my-0 border-white/10" />
                    <div className="flex justify-between items-center group/item hover:bg-white/5 p-3 rounded-2xl transition-all">
                      <span className="text-[11px] font-black text-slate-500 uppercase tracking-[0.25em]">Initial Liquidity</span>
                      <span className="text-xl font-black font-mono text-slate-300">₹ {openingBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Table Container */}
            <Card className="border-slate-200/60 shadow-xl rounded-[4rem] overflow-hidden bg-white">
              <div className="px-14 py-12 border-b border-slate-50 flex items-center justify-between bg-slate-50/20 shrink-0">
                <div className="flex items-center gap-8">
                  <div className="bg-white p-5 rounded-[1.75rem] border border-slate-200 shadow-sm relative group cursor-help">
                    <LayoutDashboard size={28} className="text-amber-600" />
                    <motion.div
                      animate={{ opacity: [0.4, 1, 0.4] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="absolute -top-2 -right-2 w-5 h-5 bg-emerald-500 rounded-full border-2 border-white"
                    />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-800 uppercase tracking-[0.3em] leading-none">Vault Traversal Grid</h3>
                    <div className="flex items-center gap-4 mt-4">
                      <Badge status="processing" color="#b45309" />
                      <p className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.1em] italic">Decompressing institutional vault transaction clusters for the specified operational lifecycle.</p>
                    </div>
                  </div>
                </div>

                <div className="hidden sm:flex items-center gap-6">
                  <div className="bg-slate-900 px-10 py-5 rounded-[2rem] border border-white/5 shadow-2xl">
                    <span className="text-[10px] font-black text-amber-400 uppercase tracking-[0.4em] block mb-2 opacity-60 italic">Global Vault Aggregation</span>
                    <span className="text-2xl font-black text-white font-mono leading-none tracking-tighter">₹ {Math.abs(closingBalance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </div>
                </div>
              </div>

              <div className="p-6 overflow-x-auto">
                <Table
                  columns={columns}
                  dataSource={data}
                  pagination={false}
                  bordered={false}
                  size="middle"
                  loading={loading}
                  className="premium-audit-table vault-grid"
                  summary={() => (
                    data.length > 0 && (
                      <Table.Summary fixed>
                        <Table.Summary.Row className="bg-slate-50/50 backdrop-blur-lg">
                          <Table.Summary.Cell index={0} colSpan={3} align="right">
                            <div className="flex items-center justify-end gap-4 text-[11px] font-black text-slate-400 tracking-[0.4em] uppercase italic">
                              <ShieldCheck size={16} className="text-amber-500" />
                              Vault Sync Finalized
                            </div>
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={3} align="right">
                            <span className="text-[18px] text-emerald-600 font-extrabold font-mono tracking-tighter">
                              ₹{totalDebit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                            </span>
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={4} align="right">
                            <span className="text-[18px] text-rose-600 font-extrabold font-mono tracking-tighter">
                              ₹{totalCredit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                            </span>
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={5} align="right">
                            <div className="flex flex-col items-end">
                              <span className={`text-[20px] font-black font-mono tracking-tighter ${closingBalance >= 0 ? 'text-amber-600' : 'text-orange-600'}`}>
                                ₹{Math.abs(closingBalance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                              </span>
                              <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.3em] mt-1">{closingBalance >= 0 ? 'DR BALANCE' : 'CR BALANCE'}</span>
                            </div>
                          </Table.Summary.Cell>
                        </Table.Summary.Row>
                      </Table.Summary>
                    )
                  )}
                  locale={{
                    emptyText: (
                      <div className="py-44 text-center grayscale opacity-[0.12] select-none scale-110">
                        <div className="relative inline-block mb-12">
                          <Search size={160} className="text-slate-300" strokeWidth={1} />
                          <motion.div
                            animate={{
                              scale: [1, 1.25, 1],
                              rotate: 360
                            }}
                            transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                            className="absolute -top-6 -right-6 bg-amber-600 p-6 rounded-[2rem] text-white shadow-2xl rotate-12"
                          >
                            <Landmark size={40} />
                          </motion.div>
                        </div>
                        <h3 className="text-base font-black text-slate-500 uppercase tracking-[1em] ml-[1em]">Vault Locked</h3>
                        <p className="text-[12px] font-bold text-slate-400 uppercase mt-10 max-w-[500px] mx-auto tracking-[0.4em] leading-[2.2] italic opacity-80">Institutional archives are awaiting a vault signature. Define the primary node and temporal window to trigger archival hydration.</p>
                      </div>
                    )
                  }}
                />
              </div>
            </Card>

            {/* Audit Status Footer */}
            <div className="px-14 py-10 bg-white border border-slate-200 rounded-[3.5rem] flex items-center justify-between shadow-sm hover:shadow-xl transition-all duration-500 group overflow-hidden relative">
              <div className="absolute top-0 left-0 w-2 h-full bg-amber-500" />
              <div className="flex items-center gap-12 relative z-10">
                <div className="flex items-center gap-5">
                  <div className="w-3 h-3 bg-amber-500 rounded-full animate-pulse shadow-[0_0_20px_rgba(217,119,6,0.8)]" />
                  <span className="text-[11px] font-black text-slate-400 uppercase tracking-[0.8em] font-mono">VAULT_NODE_INTERNAL_ARCHIVE_v5.0</span>
                </div>
                <Divider type="vertical" className="h-10 bg-slate-100" />
                <div className="flex items-center gap-5">
                  <ShieldCheck size={22} className="text-emerald-500 group-hover:scale-110 transition-transform" />
                  <span className="text-[11px] font-black text-slate-700 uppercase tracking-[0.4em] font-sans italic">Treasury Integrity Validated</span>
                </div>
              </div>

              <div className="flex items-center gap-16 relative z-10">
                <div className="flex flex-col items-end">
                  <span className="text-[10px] font-black text-slate-300 uppercase tracking-[0.4em] text-right mb-1">Session Snapshot</span>
                  <span className="text-[13px] font-black text-amber-600 uppercase tracking-tighter">VAULT-XID-${Math.random().toString(36).substring(7).toUpperCase()}</span>
                </div>
                <div className="bg-amber-50 px-8 py-4 rounded-3xl border border-amber-100 italic font-black text-[11px] text-amber-700 uppercase tracking-[0.5em] shadow-sm transform group-hover:-translate-x-2 transition-transform">
                  READY_FOR_COMMITTAL
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 8px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #fffbeb; border-radius: 12px; border: 3px solid white; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #fef3c7; }

        .premium-select .ant-select-selector {
           border-radius: 24px !important;
           border-color: #f1f5f9 !important;
           background-color: #f8fafc !important;
           padding-left: 28px !important;
           box-shadow: inset 0 2px 4px 0 rgb(0 0 0 / 0.05) !important;
           display: flex !important;
           align-items: center !important;
           border: 2px solid #f1f5f9 !important;
           transition: all 0.3s ease !important;
        }
        .premium-select .ant-select-selector:hover {
           border-color: #b45309 !important;
        }
        .premium-select .ant-select-selection-item {
           font-weight: 800 !important;
           font-size: 15px !important;
           color: #1e293b !important;
           text-transform: uppercase !important;
           letter-spacing: -0.5px !important;
        }

        .premium-datepicker {
           border-radius: 24px !important;
           border-color: #f1f5f9 !important;
           background-color: #f8fafc !important;
           padding-left: 28px !important;
           box-shadow: inset 0 2px 4px 0 rgb(0 0 0 / 0.05) !important;
           border: 2px solid #f1f5f9 !important;
           transition: all 0.3s ease !important;
        }
        .premium-datepicker:hover {
           border-color: #b45309 !important;
        }
        .premium-datepicker input {
           font-weight: 800 !important;
           font-size: 14px !important;
           color: #1e293b !important;
           text-transform: uppercase !important;
        }

        .premium-audit-table .ant-table { background: transparent !important; }
        .premium-audit-table .ant-table-thead > tr > th { 
          background: #f8fafc !important; 
          font-size: 11px !important; 
          font-weight: 950 !important; 
          text-transform: uppercase !important; 
          letter-spacing: 4px !important;
          color: #94a3b8 !important;
          border-bottom: 4px solid #f1f5f9 !important;
          padding: 35px 45px !important;
          white-space: nowrap !important;
        }
        .premium-audit-table .ant-table-tbody > tr > td {
          padding: 35px 45px !important;
          border-bottom: 1px solid #f1f5f9 !important;
        }
        .vault-grid .ant-table-tbody > tr:hover > td {
           background-color: #fffcf0 !important;
        }
        .vault-grid .ant-table-tbody > tr {
           transition: all 0.5s cubic-bezier(0.165, 0.84, 0.44, 1);
        }

        .ant-radio-button-wrapper {
           border: 2px solid #f1f5f9 !important;
           background: #f8fafc !important;
           border-radius: 14px !important;
           font-weight: 950 !important;
           color: #64748b !important;
           height: 44px !important;
           display: flex !important;
           align-items: center !important;
           justify-content: center !important;
           padding: 0 30px !important;
        }
        .ant-radio-button-wrapper-checked:not(.ant-radio-button-wrapper-disabled) {
           background-color: #b45309 !important;
           color: white !important;
           border-color: #b45309 !important;
           box-shadow: 0 10px 25px -10px rgba(180, 83, 9, 0.5) !important;
        }
      `}</style>
    </ConfigProvider>
  );
};

export default BankDetailLedger;
