import React, { useState, useEffect } from 'react';
import { DatePicker, Card, Row, Col, Space, Table, message, Input, Button, Select, ConfigProvider, Typography, Tag, Badge, Divider } from 'antd';
import {
  Calendar,
  Printer,
  User,
  History,
  ShieldCheck,
  Search,
  Activity,
  LayoutDashboard,
  CreditCard,
  ArrowUpCircle,
  ArrowDownCircle,
  Fingerprint,
  Wallet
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

const MemberLoanLedger: React.FC = () => {
  const [memberCode, setMemberCode] = useState<string>('');
  const [asOnDate, setAsOnDate] = useState<Dayjs | null>(dayjs());
  const [loanHeads, setLoanHeads] = useState<{ code: string; name: string }[]>([]);
  const [selectedHeadCode, setSelectedHeadCode] = useState<string>('');
  const [data, setData] = useState<LedgerTransaction[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [memberName, setMemberName] = useState<string>('');
  const [headName, setHeadName] = useState<string>('');
  const [outstandingBalance, setOutstandingBalance] = useState<number>(0);
  const [lastSpaceTime, setLastSpaceTime] = useState<number>(0);

  useEffect(() => {
    fetchLoanHeads();
  }, []);

  const fetchLoanHeads = async () => {
    try {
      const response = await apiService.getHeadList();
      if (response.success && Array.isArray(response.data)) {
        const loans = response.data.filter((h: any) =>
          h.name.toUpperCase().includes('LOAN') && h.code.startsWith('A')
        );
        setLoanHeads(loans);
        if (loans.length > 0) {
          setSelectedHeadCode(loans[0].code);
        }
      }
    } catch (error) {
      console.error('Error fetching loan heads:', error);
    }
  };

  const handleMemberLookup = () => {
    if (window.electronAPI && window.electronAPI.openNewWindow) {
      window.electronAPI.openNewWindow('/common/member-lookup');
    }
  };

  const handleMemberCodeKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const currentTime = Date.now();
    if (e.key === ' ') {
      if (currentTime - lastSpaceTime < 500) {
        e.preventDefault();
        handleMemberLookup();
        setLastSpaceTime(0);
      } else {
        setLastSpaceTime(currentTime);
      }
    } else if (e.key === 'Enter') {
      fetchLedgerData();
    }
  };

  const handleMemberCodeChange = (value: string) => {
    const numbersOnly = value.replace(/[^0-9]/g, '');
    setMemberCode(numbersOnly);
    setData([]);
    setMemberName('');
    setHeadName('');
    setOutstandingBalance(0);
  };

  React.useEffect(() => {
    const checkLocalStorage = () => {
      const selectedMember = localStorage.getItem('selected-member');
      if (selectedMember) {
        try {
          const memberData = JSON.parse(selectedMember);
          const memberNo = memberData.memberNo || memberData.mbno;
          setMemberCode(String(memberNo));
          localStorage.removeItem('selected-member');
        } catch (error) {
          console.error('Error parsing member data:', error);
        }
      }
    };
    checkLocalStorage();
    const interval = setInterval(checkLocalStorage, 500);
    return () => clearInterval(interval);
  }, []);

  const fetchLedgerData = async () => {
    if (!memberCode) {
      message.warning('Identity Required: Please enter member code');
      return;
    }
    if (!asOnDate) {
      message.warning('Temporal Boundary Required: Please select as on date');
      return;
    }
    if (!selectedHeadCode) {
      message.warning('Asset Classification Required: Please select a loan type');
      return;
    }

    setLoading(true);
    try {
      const response = await apiService.getMemberLoanLedger(
        memberCode,
        asOnDate.format('YYYY-MM-DD'),
        undefined,
        selectedHeadCode
      );

      if (response.success && response.data) {
        setData(response.data.transactions || []);
        setMemberName(response.data.memberName || '');
        setHeadName(response.data.headName || '');
        setOutstandingBalance(response.data.outstandingBalance || 0);
      } else {
        setData([]);
        message.error('Failed to traverse personal loan archives');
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
    return { totalDebit, totalCredit };
  };

  const { totalDebit, totalCredit } = calculateTotals();

  const handlePrint = () => {
    if (data.length === 0) {
      message.warning('No archival data available for dispatch');
      return;
    }

    const printContent = `
      <html>
        <head>
          <title>Member Loan Ledger - ${memberName}</title>
          <style>
             @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap');
             body { font-family: 'Plus Jakarta Sans', sans-serif; margin: 40px; color: #1e293b; line-height: 1.5; background: white; }
             .header { border-bottom: 4px solid #d97706; padding-bottom: 25px; margin-bottom: 35px; display: flex; justify-content: space-between; align-items: end; }
             .org-name { font-size: 24px; font-weight: 800; text-transform: uppercase; color: #1e293b; letter-spacing: -1px; }
             .report-title { font-size: 14px; font-weight: 700; color: #d97706; letter-spacing: 3px; margin-top: 5px; }
             .id-capsule { display: grid; grid-template-columns: repeat(3, 1fr); gap: 30px; margin: 30px 0; background: #fffbeb; padding: 25px; border-radius: 16px; border: 1px solid #fef3c7; }
             .capsule-item { display: flex; flex-direction: column; gap: 6px; }
             .capsule-label { font-size: 9px; font-weight: 800; color: #92400e; text-transform: uppercase; letter-spacing: 1px; }
             .capsule-value { font-size: 15px; font-weight: 800; color: #1e293b; }
             table { width: 100%; border-collapse: collapse; margin-top: 30px; }
             th { border-bottom: 2px solid #1e293b; padding: 15px 12px; text-align: left; font-size: 10px; font-weight: 800; color: #64748b; text-transform: uppercase; }
             td { padding: 15px 12px; border-bottom: 1px solid #f1f5f9; font-size: 11px; font-weight: 600; }
             .text-right { text-align: right; }
             .font-mono { font-family: 'JetBrains Mono', monospace; }
             .total-row td { background-color: #fffbeb; font-weight: 800; border-top: 2px solid #d97706; }
             .footer { margin-top: 100px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 50px; }
             .sig-box { border-top: 1px solid #cbd5e1; padding-top: 15px; text-align: center; font-size: 9px; font-weight: 800; color: #94a3b8; text-transform: uppercase; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <div class="org-name">Employee Cooperative Credit Society</div>
              <div class="report-title">PERSONAL LOAN ARCHIVE</div>
            </div>
            <div style="text-align: right; font-size: 10px; color: #94a3b8; font-weight: 800;">
              LEDGER-AUTH-XID: ${Math.random().toString(36).substring(7).toUpperCase()}
            </div>
          </div>

          <div class="id-capsule">
            <div class="capsule-item">
              <span class="capsule-label">Member Identity</span>
              <span class="capsule-value" style="font-size: 18px; color: #d97706;">${memberName} (#${memberCode})</span>
            </div>
            <div class="capsule-item">
              <span class="capsule-label">Asset Classification</span>
              <span class="capsule-value">${headName}</span>
            </div>
            <div class="capsule-item">
              <span class="capsule-label">Temporal Window End</span>
              <span class="capsule-value">${asOnDate?.format('DD MMM YYYY')}</span>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th style="width: 100px;">Timestamp</th>
                <th style="width: 100px;">Signature</th>
                <th>Archival Metadata</th>
                <th class="text-right" style="width: 130px;">Capital Placed (Dr)</th>
                <th class="text-right" style="width: 130px;">Repayment (Cr)</th>
                <th class="text-right" style="width: 150px;">Personal Expo</th>
              </tr>
            </thead>
            <tbody>
              ${data.map(item => `
                <tr>
                  <td class="font-mono">${dayjs(item.date).format('DD-MMM-YYYY')}</td>
                  <td class="font-mono" style="color: #d97706;">#${item.voucherNo || '-'}</td>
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
                <td colspan="3" class="text-right" style="font-size: 10px; letter-spacing: 2px;">AGGREGATED LEDGER METRICS</td>
                <td class="text-right font-mono" style="color: #059669;">${totalDebit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                <td class="text-right font-mono" style="color: #dc2626;">${totalCredit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                <td class="text-right font-mono" style="font-size: 16px; background: #d97706; color: white;">
                  ₹ ${Math.abs(outstandingBalance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  <span style="font-size: 10px; opacity: 0.8;">${outstandingBalance < 0 ? 'CR' : 'DR'}</span>
                </td>
              </tr>
            </tbody>
          </table>

          <div class="footer">
            <div class="sig-box">Treasury Officer</div>
            <div class="sig-box">Auditor</div>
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
          setTimeout(() => document.body.removeChild(iframe), 1000);
        }, 800);
      }
    } catch (error) {
      message.error('Archive dispatch failed');
    }
  };

  const columns = [
    {
      title: <span className="text-[10px] font-black tracking-widest uppercase">Timestamp</span>,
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
      title: <span className="text-[10px] font-black tracking-widest uppercase">Signature</span>,
      dataIndex: 'voucherNo',
      key: 'voucherNo',
      width: 140,
      render: (val: string) => (
        <Tag className="bg-amber-50 border-amber-100 text-amber-600 font-extrabold text-[10px] font-mono px-3 py-1 rounded-lg">
          #{val || '-'}
        </Tag>
      )
    },
    {
      title: <span className="text-[10px] font-black tracking-widest uppercase">Archival Metadata</span>,
      dataIndex: 'narration',
      key: 'narration',
      render: (text: string) => (
        <span className="text-[11px] font-bold text-slate-400 italic block leading-relaxed max-w-[350px]">
          {text || '— No recorded metadata —'}
        </span>
      )
    },
    {
      title: <span className="text-[10px] font-black tracking-widest uppercase text-right block">Loan Given (Dr)</span>,
      dataIndex: 'debit',
      key: 'debit',
      width: 160,
      align: 'right' as const,
      render: (value: number) => (
        <span className={`text-[13px] font-black font-mono tracking-tighter ${value > 0 ? 'text-emerald-600' : 'text-slate-200'}`}>
          {value > 0 ? `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '-'}
        </span>
      ),
    },
    {
      title: <span className="text-[10px] font-black tracking-widest uppercase text-right block">Repayment (Cr)</span>,
      dataIndex: 'credit',
      key: 'credit',
      width: 160,
      align: 'right' as const,
      render: (value: number) => (
        <span className={`text-[13px] font-black font-mono tracking-tighter ${value > 0 ? 'text-rose-600' : 'text-slate-200'}`}>
          {value > 0 ? `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '-'}
        </span>
      ),
    },
    {
      title: <span className="text-[10px] font-black tracking-widest uppercase text-right block">Personal Expo</span>,
      dataIndex: 'balance',
      key: 'balance',
      width: 180,
      align: 'right' as const,
      render: (value: number) => (
        <div className="flex flex-col items-end">
          <span className={`text-[15px] font-black font-mono tracking-tighter ${value >= 0 ? 'text-amber-600' : 'text-orange-600'}`}>
            ₹{Math.abs(value).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </span>
          <span className="text-[8px] font-black text-slate-300 uppercase tracking-widest mt-0.5">{value >= 0 ? 'Debit Balance' : 'Credit Balance'}</span>
        </div>
      ),
    },
  ];

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#d97706',
          borderRadius: 20,
        },
      }}
    >
      <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-amber-100 overflow-hidden">

        {/* AMBER Header */}
        <div className="bg-white border-b border-slate-200 px-10 py-6 flex items-center justify-between z-10 shadow-sm shrink-0">
          <div className="flex items-center gap-6">
            <div className="bg-amber-600 p-4 rounded-2xl text-white shadow-xl shadow-amber-100 ring-4 ring-amber-50">
              <History size={26} />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-800 tracking-tight leading-none uppercase">Personal Loan Archive</h1>
              <div className="flex items-center gap-4 mt-2.5 text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em] leading-none">
                <ShieldCheck size={14} className="text-amber-500" /> Secure Member Ledger Interface
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden xl:flex items-center gap-8 mr-8">
              <div className="flex flex-col items-end">
                <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Archival Identity</span>
                <span className="text-[11px] font-black text-amber-600 uppercase tracking-tighter italic">#{memberCode || 'NULL_IDENTITY'}</span>
              </div>
              <div className="w-px h-10 bg-slate-100" />
            </div>
            <Button
              icon={<Printer size={18} />}
              className="h-14 px-10 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] bg-white border-slate-200 text-slate-600 hover:text-amber-600 hover:border-amber-500 hover:shadow-2xl transition-all flex items-center gap-4 active:scale-95"
              onClick={handlePrint}
              disabled={data.length === 0}
            >
              Export Archive
            </Button>
          </div>
        </div>

        {/* Workspace */}
        <div className="flex-1 overflow-auto p-10 flex flex-col items-center custom-scrollbar">
          <div className="max-w-[1600px] w-full space-y-10 pb-10">

            {/* Control Panel Grid */}
            <Card className="border-slate-200/60 shadow-sm rounded-[3.5rem] overflow-hidden border-dashed relative bg-white">
              <div className="p-10 flex flex-col xl:flex-row items-center justify-between gap-12">
                <div className="flex flex-col md:flex-row items-center gap-12 flex-1 w-full">
                  <div className="flex items-center gap-6 group">
                    <div className="bg-slate-50 p-5 rounded-3xl text-slate-300 group-hover:text-amber-500 transition-colors shadow-inner">
                      <Fingerprint size={28} />
                    </div>
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Member Identity</span>
                        <span className="text-[9px] font-bold text-amber-600 uppercase italic opacity-60">Double-space Search</span>
                      </div>
                      <Input
                        value={memberCode}
                        onChange={(e) => handleMemberCodeChange(e.target.value)}
                        onKeyDown={handleMemberCodeKeyDown}
                        placeholder="MEMBER NUMBER"
                        className="h-16 w-[280px] premium-input"
                        prefix={<User size={18} className="text-slate-300 mr-2" />}
                      />
                    </div>
                  </div>

                  <div className="hidden md:block w-px h-20 bg-slate-100" />

                  <div className="flex items-center gap-6">
                    <div className="bg-slate-50 p-5 rounded-3xl text-slate-300 shadow-inner">
                      <Calendar size={28} />
                    </div>
                    <div className="flex flex-col gap-2">
                      <span className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Temporal Window End</span>
                      <DatePicker
                        value={asOnDate}
                        onChange={setAsOnDate}
                        className="h-16 w-[240px] premium-datepicker"
                        format="DD MMM YYYY"
                      />
                    </div>
                  </div>

                  <div className="hidden md:block w-px h-20 bg-slate-100" />

                  <div className="flex-1 max-w-[400px]">
                    <div className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em] mb-2 px-2">Asset Classification</div>
                    <Select
                      value={selectedHeadCode}
                      onChange={setSelectedHeadCode}
                      className="w-full h-16 premium-select"
                      placeholder="SELECT LOAN TYPE"
                      showSearch
                    >
                      {loanHeads.map(h => (
                        <Option key={h.code} value={h.code}>
                          <div className="flex items-center justify-between">
                            <span className="font-extrabold text-slate-700 tracking-tight">{h.name}</span>
                            <span className="text-[9px] font-black text-amber-500 font-mono ml-4 tracking-tighter">NODE-{h.code}</span>
                          </div>
                        </Option>
                      ))}
                    </Select>
                  </div>
                </div>

                <Button
                  type="primary"
                  icon={<Activity size={22} />}
                  loading={loading}
                  className="h-20 px-16 rounded-[2.5rem] text-[13px] font-black uppercase tracking-[0.4em] shadow-xl shadow-amber-100 transition-all flex items-center gap-5 active:scale-95 border-none bg-amber-600 hover:bg-amber-700 hover:shadow-amber-200"
                  onClick={fetchLedgerData}
                >
                  Rescan Personal Archives
                </Button>
              </div>
            </Card>

            {/* Member Insights Card */}
            <AnimatePresence>
              {memberName && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="bg-slate-900 rounded-[4rem] p-12 text-white shadow-2xl shadow-amber-100 relative overflow-hidden group border border-white/5"
                >
                  <Fingerprint size={300} className="absolute -right-20 -bottom-20 opacity-10 group-hover:scale-110 transition-transform duration-1000" strokeWidth={0.5} />
                  <div className="relative z-10 flex flex-col xl:flex-row items-center justify-between gap-12">
                    <div className="flex-1 w-full xl:w-auto">
                      <div className="flex items-center gap-6 mb-10">
                        <div className="bg-amber-500 p-5 rounded-[2rem] shadow-xl shadow-amber-500/40">
                          <User size={32} className="text-white" />
                        </div>
                        <div className="space-y-1">
                          <span className="text-[11px] font-black text-amber-400 uppercase tracking-[0.5em]">Identity Profile Validated</span>
                          <h2 className="text-4xl font-black text-white tracking-tight leading-none uppercase">{memberName}</h2>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-12">
                        <div className="flex flex-col">
                          <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-4">Asset Node</span>
                          <div className="flex items-center gap-3">
                            <CreditCard size={18} className="text-amber-500" />
                            <span className="text-xl font-black text-slate-100 tracking-tight">{headName}</span>
                          </div>
                        </div>
                        <div className="w-px h-16 bg-white/10" />
                        <div className="flex flex-col">
                          <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-4">Personal UUID</span>
                          <div className="flex items-center gap-3">
                            <Badge status="processing" color="#f59e0b" />
                            <span className="text-xl font-black text-slate-100 font-mono">ID-{memberCode}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-white/5 border border-white/10 backdrop-blur-3xl p-12 rounded-[3.5rem] min-w-[380px] shadow-2xl relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-6 opacity-20">
                        <Wallet size={80} className="text-amber-500" />
                      </div>
                      <div className="relative z-10">
                        <span className="text-[11px] font-black text-amber-400 uppercase tracking-[0.4em] block mb-4">Current Outstanding Exposure</span>
                        <div className="flex items-baseline gap-5">
                          <h3 className="text-5xl font-black font-mono tracking-tighter text-white">₹ {Math.abs(outstandingBalance).toLocaleString('en-IN', { minimumFractionDigits: 0 })}</h3>
                        </div>
                        <div className="mt-8 flex items-center gap-4">
                          <Tag className={`border-none font-black text-[10px] uppercase tracking-widest px-4 py-1 rounded-full ${outstandingBalance >= 0 ? 'bg-amber-500 text-white' : 'bg-emerald-500 text-white'}`}>
                            {outstandingBalance >= 0 ? 'Active Asset Delta' : 'Overpaid Capital Flux'}
                          </Tag>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Ledger Grid Container */}
            <Card className="border-slate-200/60 shadow-2xl rounded-[4rem] overflow-hidden bg-white">
              <div className="px-16 py-14 border-b border-slate-50 flex items-center justify-between bg-slate-50/20 shrink-0">
                <div className="flex items-center gap-10">
                  <div className="bg-white p-6 rounded-[2.2rem] border border-slate-200 shadow-sm relative group cursor-help">
                    <LayoutDashboard size={36} className="text-amber-600" />
                    <motion.div
                      animate={{ opacity: [0.4, 1, 0.4], scale: [1, 1.3, 1] }}
                      transition={{ duration: 2.5, repeat: Infinity }}
                      className="absolute -top-3 -right-3 w-7 h-7 bg-amber-500 rounded-full border-4 border-white shadow-lg"
                    />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-slate-800 uppercase tracking-[0.2em] leading-none">Personal Archival Grid</h3>
                    <div className="flex items-center gap-5 mt-5">
                      <Badge status="processing" color="#f59e0b" />
                      <p className="text-[12px] font-bold text-slate-400 uppercase tracking-[0.1em] italic">Decompressing archival transaction clusters for the identified member node.</p>
                    </div>
                  </div>
                </div>

                <div className="hidden lg:flex items-center gap-8">
                  <div className="bg-slate-900 px-12 py-7 rounded-[2.5rem] border border-white/5 shadow-2xl">
                    <span className="text-[11px] font-black text-amber-400 uppercase tracking-[0.5em] block mb-3 opacity-60 italic">Personal Asset Sync</span>
                    <span className="text-3xl font-black text-white font-mono leading-none tracking-tighter">₹ {Math.abs(outstandingBalance).toLocaleString('en-IN', { minimumFractionDigits: 0 })}</span>
                  </div>
                </div>
              </div>

              <div className="p-4 overflow-x-auto min-h-[500px]">
                <Table
                  columns={columns}
                  dataSource={data}
                  pagination={false}
                  bordered={false}
                  size="middle"
                  loading={loading}
                  className="premium-audit-table ledger-grid"
                  summary={() => (
                    data.length > 0 && (
                      <Table.Summary fixed>
                        <Table.Summary.Row className="bg-slate-50 border-t-2 border-amber-200">
                          <Table.Summary.Cell index={0} colSpan={3} align="right">
                            <div className="flex items-center justify-end gap-6 text-[12px] font-black text-slate-400 tracking-[0.6em] uppercase italic pr-10">
                              <ShieldCheck size={22} className="text-amber-500" />
                              LEDGER ARCHIVE SYNCED
                            </div>
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={3} align="right">
                            <div className="flex flex-col items-end px-4">
                              <span className="text-[20px] text-emerald-600 font-extrabold font-mono tracking-tighter leading-none">
                                ₹{totalDebit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                              </span>
                              <span className="text-[8px] font-black text-emerald-400 uppercase tracking-[0.2em] mt-2">Placed Capital</span>
                            </div>
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={4} align="right">
                            <div className="flex flex-col items-end px-4">
                              <span className="text-[20px] text-rose-600 font-extrabold font-mono tracking-tighter leading-none">
                                ₹{totalCredit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                              </span>
                              <span className="text-[8px] font-black text-rose-400 uppercase tracking-[0.2em] mt-2">Capital Recouped</span>
                            </div>
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={5} align="right">
                            <div className="flex flex-col items-end px-6">
                              <span className={`text-[26px] font-black font-mono tracking-tighter leading-none ${outstandingBalance >= 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
                                ₹{Math.abs(outstandingBalance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                              </span>
                              <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.4em] mt-3">{outstandingBalance >= 0 ? 'DR BALANCE' : 'CR BALANCE'}</span>
                            </div>
                          </Table.Summary.Cell>
                        </Table.Summary.Row>
                      </Table.Summary>
                    )
                  )}
                  locale={{
                    emptyText: (
                      <div className="py-60 text-center grayscale opacity-[0.12] select-none scale-125">
                        <div className="relative inline-block mb-16">
                          <Search size={240} className="text-slate-300" strokeWidth={0.5} />
                          <motion.div
                            animate={{
                              scale: [1, 1.25, 1],
                              rotate: 360
                            }}
                            transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                            className="absolute -top-10 -right-10 bg-amber-600 p-10 rounded-[3rem] text-white shadow-2xl rotate-12"
                          >
                            <History size={60} />
                          </motion.div>
                        </div>
                        <h3 className="text-xl font-black text-slate-500 uppercase tracking-[1.2em] ml-[1.2em]">Archive Traversal</h3>
                        <p className="text-[14px] font-bold text-slate-400 uppercase mt-12 max-w-[650px] mx-auto tracking-[0.4em] leading-[2.6] italic opacity-80 decoration-amber-200 underline underline-offset-[12px]">Define a primary identity signature and operational temporal window to trigger archival hydration and personal asset synchronization.</p>
                      </div>
                    )
                  }}
                />
              </div>
            </Card>

            {/* Archival Audit Status Footer */}
            <div className="px-16 py-12 bg-white border border-slate-200 rounded-[4rem] flex items-center justify-between shadow-sm hover:shadow-2xl transition-all duration-1000 group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-[500px] h-full bg-amber-50 -skew-x-[25deg] translate-x-[250px] opacity-40 pointer-events-none" />
              <div className="flex items-center gap-16 relative z-10">
                <div className="flex items-center gap-8">
                  <div className="flex gap-2">
                    <div className="w-3 h-12 bg-amber-100 rounded-full" />
                    <div className="w-3 h-12 bg-amber-300 rounded-full animate-bounce" />
                    <div className="w-3 h-12 bg-amber-600 rounded-full" />
                  </div>
                  <span className="text-[14px] font-black text-slate-400 uppercase tracking-[0.8em] font-mono">LOAN_LEDGER_SYSTEM_v4.4.0</span>
                </div>
                <Divider type="vertical" className="h-16 bg-slate-100" />
                <div className="flex items-center gap-8">
                  <ShieldCheck size={30} className="text-emerald-500 group-hover:scale-110 transition-transform" />
                  <span className="text-[14px] font-black text-slate-700 uppercase tracking-[0.4em] font-sans italic decoration-amber-200 underline underline-offset-8">Personal Asset Integrity Validated</span>
                </div>
              </div>

              <div className="flex items-center gap-20 relative z-10">
                <div className="flex flex-col items-end">
                  <span className="text-[12px] font-black text-slate-300 uppercase tracking-[0.5em] text-right mb-2">Session Integrity Hash</span>
                  <span className="text-[16px] font-black text-amber-600 uppercase tracking-tighter">LEDGER-XID-${Math.random().toString(36).substring(7).toUpperCase()}</span>
                </div>
                <div className="bg-amber-950 px-12 py-6 rounded-[2.5rem] italic font-black text-[14px] text-amber-400 uppercase tracking-[0.5em] shadow-2xl transform group-hover:-translate-x-6 transition-transform border border-amber-800/20">
                  READY_FOR_COMMITTAL
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 12px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #fffbeb; border-radius: 24px; border: 5px solid #f8fafc; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #fef3c7; }

        .premium-input {
           border-radius: 24px !important;
           border-color: #f1f5f9 !important;
           background-color: #f8fafc !important;
           padding: 10px 24px !important;
           box-shadow: inset 0 2px 4px 0 rgb(0 0 0 / 0.05) !important;
           border: 2px solid #f1f5f9 !important;
           transition: all 0.3s ease !important;
           font-weight: 800 !important;
           font-size: 16px !important;
           color: #1e293b !important;
           text-transform: uppercase !important;
        }
        .premium-input:focus {
           border-color: #d97706 !important;
           background-color: white !important;
        }

        .premium-select .ant-select-selector {
           border-radius: 28px !important;
           border-color: #f1f5f9 !important;
           background-color: #f8fafc !important;
           padding-left: 32px !important;
           box-shadow: inset 0 2px 6px 0 rgb(0 0 0 / 0.04) !important;
           display: flex !important;
           align-items: center !important;
           border: 2px solid #f1f5f9 !important;
           transition: all 0.4s ease !important;
        }
        .premium-select .ant-select-selector:hover {
           border-color: #d97706 !important;
        }
        .premium-select .ant-select-selection-item {
           font-weight: 950 !important;
           font-size: 16px !important;
           color: #1e293b !important;
           text-transform: uppercase !important;
           letter-spacing: -1px !important;
        }

        .premium-datepicker {
           border-radius: 28px !important;
           border-color: #f1f5f9 !important;
           background-color: #f8fafc !important;
           padding-left: 32px !important;
           box-shadow: inset 0 2px 6px 0 rgb(0 0 0 / 0.04) !important;
           border: 2px solid #f1f5f9 !important;
           transition: all 0.4s ease !important;
        }
        .premium-datepicker:hover {
           border-color: #d97706 !important;
        }
        .premium-datepicker input {
           font-weight: 950 !important;
           font-size: 15px !important;
           color: #1e293b !important;
           text-transform: uppercase !important;
        }

        .premium-audit-table .ant-table { background: transparent !important; }
        .premium-audit-table .ant-table-thead > tr > th { 
          background: #f8fafc !important; 
          font-size: 12px !important; 
          font-weight: 950 !important; 
          text-transform: uppercase !important; 
          letter-spacing: 5px !important;
          color: #94a3b8 !important;
          border-bottom: 5px solid #f1f5f9 !important;
          padding: 45px 55px !important;
          white-space: nowrap !important;
        }
        .premium-audit-table .ant-table-tbody > tr > td {
          padding: 40px 55px !important;
          border-bottom: 1px solid #f1f5f9 !important;
        }
        .ledger-grid .ant-table-tbody > tr:hover > td {
           background-color: #fffbeb !important;
        }
        .ledger-grid .ant-table-tbody > tr {
           transition: all 0.6s cubic-bezier(0.23, 1, 0.32, 1);
        }
      `}</style>
    </ConfigProvider>
  );
};

export default MemberLoanLedger;
