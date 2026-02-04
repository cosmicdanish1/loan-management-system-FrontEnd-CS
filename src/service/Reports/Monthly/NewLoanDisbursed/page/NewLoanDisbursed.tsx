import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Table, message, Button, DatePicker, Space, Select, ConfigProvider, Typography, Tag, Badge, Divider } from 'antd';
import {
  Printer,
  Calendar,
  Coins,
  TrendingUp,
  FileCheck,
  Activity,
  History,
  ShieldCheck,
  Search,
  LayoutDashboard,
  Wallet,
  ArrowUpRight,
  Briefcase
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import dayjs, { Dayjs } from 'dayjs';
import { apiService } from '../../../../../services/api';

const { Option } = Select;
const { Title, Text } = Typography;

interface LoanRecord {
  key: string;
  mbno: string;
  memberName: string;
  designation: string;
  department: string;
  loanType: string;
  loanCaseNo: string;
  loanAmount: number;
  installmentAmount: number;
  numberOfInstallments: number;
  purpose: string;
  disbursementDate: string;
}

interface LoanType {
  code: string;
  name: string;
}

const NewLoanDisbursed: React.FC = () => {
  const [data, setData] = useState<LoanRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [fromDate, setFromDate] = useState<Dayjs | null>(dayjs().startOf('month'));
  const [loanTypes, setLoanTypes] = useState<LoanType[]>([]);
  const [selectedLoanType, setSelectedLoanType] = useState<string>('');

  useEffect(() => {
    fetchLoanTypes();
  }, []);

  const fetchLoanTypes = async () => {
    try {
      const response = await apiService.getLoanTypes();
      if (response.success && Array.isArray(response.data)) {
        setLoanTypes(response.data);
      }
    } catch (error) {
      console.error('Error fetching loan types:', error);
    }
  };

  const fetchLoanData = async () => {
    if (!fromDate) {
      message.warning('Temporal Boundary Required: Please select a starting date');
      return;
    }

    setLoading(true);
    try {
      const response = await apiService.getNewLoanDisbursed(
        fromDate.format('YYYY-MM-DD'),
        selectedLoanType || undefined
      );

      if (response.success && Array.isArray(response.data)) {
        setData(response.data);
      } else {
        setData([]);
        message.error('Failed to traverse asset formation archives');
      }
    } catch (error) {
      console.error('Error fetching loan data:', error);
      message.error('Critical failure during asset lifecycle traversal');
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const calculateTotals = () => {
    const totalAmount = data.reduce((sum, item) => sum + (Number(item.loanAmount) || 0), 0);
    return { totalAmount };
  };

  const { totalAmount } = calculateTotals();

  const handlePrint = () => {
    if (data.length === 0) {
      message.warning('No archival data available for dispatch');
      return;
    }

    const printContent = `
      <html>
        <head>
          <title>Asset Formation Report - NEW_LOAN_DISBURSED</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap');
            body { font-family: 'Plus Jakarta Sans', sans-serif; margin: 40px; color: #1e293b; line-height: 1.5; background: white; }
            .header { border-bottom: 4px solid #059669; padding-bottom: 25px; margin-bottom: 35px; display: flex; justify-content: space-between; align-items: end; }
            .org-name { font-size: 24px; font-weight: 800; text-transform: uppercase; color: #1e293b; letter-spacing: -1px; }
            .report-title { font-size: 14px; font-weight: 700; color: #059669; letter-spacing: 3px; margin-top: 5px; }
            .meta-strip { display: grid; grid-template-columns: 2fr 1fr; gap: 30px; margin: 30px 0; background: #f0fdf4; padding: 25px; border-radius: 16px; border: 1px solid #dcfce7; }
            .meta-item { display: flex; flex-direction: column; gap: 6px; }
            .meta-label { font-size: 9px; font-weight: 800; color: #15803d; text-transform: uppercase; letter-spacing: 1px; }
            .meta-value { font-size: 15px; font-weight: 800; color: #1e293b; }
            table { width: 100%; border-collapse: collapse; margin-top: 30px; }
            th { border-bottom: 2px solid #1e293b; padding: 15px 12px; text-align: left; font-size: 10px; font-weight: 800; color: #64748b; text-transform: uppercase; }
            td { padding: 15px 12px; border-bottom: 1px solid #f1f5f9; font-size: 11px; font-weight: 600; }
            .text-right { text-align: right; }
            .text-center { text-align: center; }
            .font-mono { font-family: 'JetBrains Mono', monospace; }
            .total-row td { background-color: #f0fdf4; font-weight: 800; border-top: 2px solid #059669; }
            .footer { margin-top: 100px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 50px; }
            .sig-box { border-top: 1px solid #cbd5e1; padding-top: 15px; text-align: center; font-size: 9px; font-weight: 800; color: #94a3b8; text-transform: uppercase; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <div class="org-name">Employee Cooperative Credit Society</div>
              <div class="report-title">ASSET FORMATION MANIFEST</div>
            </div>
            <div style="text-align: right; font-size: 10px; color: #94a3b8; font-weight: 800;">
              MANIFEST-ID: LN-DISB-${Math.random().toString(36).substring(7).toUpperCase()}
            </div>
          </div>

          <div class="meta-strip">
            <div class="meta-item">
              <span class="meta-label">Operational Lifecycle Start</span>
              <span class="meta-value">${fromDate?.format('DD MMM YYYY')} — PRESENT</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">Asset Classification</span>
              <span class="meta-value">${selectedLoanType || 'ALL_LOAN_TYPES'}</span>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th style="width: 30px;">#</th>
                <th style="width: 100px;">Execution Date</th>
                <th>Member Node Details</th>
                <th>Asset Identity</th>
                <th class="text-right" style="width: 130px;">Capital Deployed</th>
                <th class="text-right" style="width: 130px;">Recovery EMI</th>
              </tr>
            </thead>
            <tbody>
              ${data.map((item, index) => `
                <tr>
                  <td class="text-center font-mono">${index + 1}</td>
                  <td class="font-mono">${dayjs(item.disbursementDate).format('DD-MMM-YYYY')}</td>
                  <td>
                    <div style="font-weight: 800; color: #1e293b;">${item.memberName}</div>
                    <div style="font-size: 8px; color: #94a3b8;">UUID: ${item.mbno}</div>
                  </td>
                  <td>
                    <div style="font-weight: 700; color: #059669;">${item.loanType}</div>
                    <div style="font-size: 8px; color: #94a3b8;">CASE: ${item.loanCaseNo}</div>
                  </td>
                  <td class="text-right font-mono" style="font-weight: 800; color: #059669;">₹ ${item.loanAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                  <td class="text-right font-mono">
                    ₹ ${item.installmentAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    <div style="font-size: 7px; color: #94a3b8; font-weight: 400;">CYCLES: ${item.numberOfInstallments}</div>
                  </td>
                </tr>
              `).join('')}
              <tr class="total-row">
                <td colspan="4" class="text-right" style="font-size: 10px; letter-spacing: 2px;">GLOBAL ASSET AGGREGATION</td>
                <td class="text-right font-mono" style="font-size: 16px;">₹ ${totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                <td class="text-right">—</td>
              </tr>
            </tbody>
          </table>

          <div class="footer">
            <div class="sig-box">Credit Manager</div>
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
      message.error('Manifest dispatch failed');
    }
  };

  const columns = [
    {
      title: <span className="text-[10px] font-black tracking-widest uppercase">Execution</span>,
      dataIndex: 'disbursementDate',
      key: 'disbursementDate',
      width: 140,
      render: (date: string) => (
        <div className="flex flex-col">
          <span className="text-[11px] font-black text-slate-800 tracking-tight">{dayjs(date).format('DD MMM YYYY')}</span>
          <span className="text-[9px] font-bold text-emerald-600 uppercase tracking-widest mt-0.5">{dayjs(date).format('dddd')}</span>
        </div>
      ),
    },
    {
      title: <span className="text-[10px] font-black tracking-widest uppercase">Member Node</span>,
      key: 'member',
      width: 250,
      render: (_: any, record: LoanRecord) => (
        <div className="flex items-center gap-4">
          <div className="bg-slate-100 w-10 h-10 rounded-xl flex items-center justify-center text-slate-400 font-black text-[10px]">
            {record.mbno.slice(-3)}
          </div>
          <div>
            <div className="text-[11px] font-black text-slate-800 uppercase tracking-tight leading-none">{record.memberName}</div>
            <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1.5 flex items-center gap-2">
              ID-{record.mbno}
            </div>
          </div>
        </div>
      ),
    },
    {
      title: <span className="text-[10px] font-black tracking-widest uppercase">Dept / Desig</span>,
      key: 'position',
      width: 200,
      render: (_: any, record: LoanRecord) => (
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <Briefcase size={12} className="text-slate-400" />
            <span className="text-[10px] font-black text-slate-600 uppercase tracking-tight truncate max-w-[150px]">{record.designation || 'UNSPECIFIED'}</span>
          </div>
          <div className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter truncate max-w-[150px] italic">{record.department || 'GLOBAL ARCHIVE'}</div>
        </div>
      ),
    },
    {
      title: <span className="text-[10px] font-black tracking-widest uppercase">Asset Identity</span>,
      key: 'asset',
      width: 160,
      render: (_: any, record: LoanRecord) => (
        <div>
          <div className="text-[11px] font-black text-emerald-600 uppercase tracking-tight">{record.loanType}</div>
          <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">CASE-{record.loanCaseNo}</div>
        </div>
      ),
    },
    {
      title: <span className="text-[10px] font-black tracking-widest uppercase text-right block">Capital Deployed</span>,
      dataIndex: 'loanAmount',
      key: 'loanAmount',
      width: 170,
      align: 'right' as const,
      render: (value: number) => (
        <div className="flex flex-col items-end">
          <span className="text-[14px] font-black font-mono tracking-tighter text-emerald-600">₹{value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
          <span className="text-[8px] font-black text-emerald-300 uppercase tracking-[0.2em] mt-0.5">Asset Formed</span>
        </div>
      ),
    },
    {
      title: <span className="text-[10px] font-black tracking-widest uppercase text-right block">Recovery Cycle</span>,
      dataIndex: 'installmentAmount',
      key: 'installmentAmount',
      width: 180,
      align: 'right' as const,
      render: (value: number, record: LoanRecord) => (
        <div className="flex flex-col items-end">
          <span className="text-[13px] font-black font-mono text-slate-700 tracking-tighter">₹{value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
          <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest mt-0.5">{record.numberOfInstallments} CYCLES</span>
        </div>
      ),
    },
    {
      title: <span className="text-[10px] font-black tracking-widest uppercase">Archival Purpose</span>,
      dataIndex: 'purpose',
      key: 'purpose',
      width: 200,
      render: (text: string) => (
        <span className="text-[10px] font-bold text-slate-400 italic block leading-relaxed max-w-[180px] truncate">
          {text || '— No purpose metadata recorded —'}
        </span>
      )
    },
  ];

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#10b981',
          borderRadius: 20,
        },
      }}
    >
      <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-emerald-100 overflow-hidden">

        {/* EMERALD Header */}
        <div className="bg-white border-b border-slate-200 px-10 py-6 flex items-center justify-between z-10 shadow-sm shrink-0">
          <div className="flex items-center gap-6">
            <div className="bg-emerald-600 p-4 rounded-[1.5rem] text-white shadow-xl shadow-emerald-100 ring-4 ring-emerald-50">
              <TrendingUp size={26} />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-800 tracking-tight leading-none uppercase">Asset Formation Analytics</h1>
              <div className="flex items-center gap-4 mt-2.5 text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em] leading-none">
                <FileCheck size={14} className="text-emerald-500" /> Capital Deployment Protocol
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden xl:flex items-center gap-8 mr-8">
              <div className="flex flex-col items-end">
                <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest text-right">Expansion Rate</span>
                <span className="text-[11px] font-black text-emerald-600 uppercase tracking-tighter italic">POSITIVE_VEKTOR_α</span>
              </div>
              <div className="w-px h-10 bg-slate-100" />
            </div>
            <Button
              icon={<Printer size={18} />}
              className="h-14 px-10 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] bg-white border-slate-200 text-slate-600 hover:text-emerald-600 hover:border-emerald-500 hover:shadow-2xl transition-all flex items-center gap-4 active:scale-95"
              onClick={handlePrint}
              disabled={data.length === 0}
            >
              Export Manifest
            </Button>
          </div>
        </div>

        {/* Workspace */}
        <div className="flex-1 overflow-auto p-10 flex flex-col items-center custom-scrollbar">
          <div className="max-w-[1600px] w-full space-y-10 pb-10">

            {/* High-Impact Metrics Strip */}
            <Row gutter={[30, 30]}>
              <Col xs={24} lg={16}>
                <div className="h-full bg-emerald-600 rounded-[3.5rem] p-12 text-white shadow-2xl shadow-emerald-100 relative overflow-hidden group">
                  <ArrowUpRight size={300} className="absolute -right-20 -bottom-20 opacity-10 group-hover:scale-110 transition-transform duration-1000" strokeWidth={1} />
                  <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-12">
                    <div className="flex-1">
                      <div className="flex items-center gap-4 mb-8">
                        <div className="bg-white/10 p-4 rounded-3xl backdrop-blur-md border border-white/20">
                          <Wallet size={28} className="text-white" />
                        </div>
                        <span className="text-[12px] font-black text-emerald-200 uppercase tracking-[0.5em]">Aggregated Disbursement Flux</span>
                      </div>
                      <div className="flex items-baseline gap-6">
                        <h2 className="text-7xl font-black font-mono tracking-tighter leading-none">₹ {totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 0 })}</h2>
                        <Tag className="bg-white/20 border-white/30 text-white font-black text-[11px] uppercase tracking-widest rounded-full px-5 py-1">Capitalized</Tag>
                      </div>
                      <p className="text-emerald-100/60 text-[11px] font-bold uppercase tracking-[0.2em] mt-10 max-w-[500px] leading-loose italic">Aggregating gross capital deployment for the current operational window across all asset classifications.</p>
                    </div>

                    <div className="bg-white/10 border border-white/10 backdrop-blur-3xl p-10 rounded-[2.5rem] min-w-[280px] shadow-2xl">
                      <div className="space-y-8">
                        <div className="flex justify-between items-center group/item hover:bg-white/5 p-3 rounded-2xl transition-all">
                          <span className="text-[11px] font-black text-emerald-200 uppercase tracking-[0.25em]">Loan Cluster</span>
                          <span className="text-3xl font-black font-mono text-white">{data.length}</span>
                        </div>
                        <Divider className="my-0 border-white/10" />
                        <div className="flex items-center gap-3">
                          <Activity size={16} className="text-emerald-300" />
                          <span className="text-[10px] font-black text-emerald-200 uppercase tracking-[0.2em]">Archival Velocity: High</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </Col>

              <Col xs={24} lg={8}>
                <Card className="h-full rounded-[3.5rem] border-slate-200/60 shadow-sm overflow-hidden flex flex-col justify-center text-center p-8 bg-white relative">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-emerald-500 to-transparent" />
                  <div className="bg-emerald-50 w-24 h-24 rounded-[2rem] flex items-center justify-center mx-auto mb-8 text-emerald-600 shadow-inner">
                    <Coins size={40} />
                  </div>
                  <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.5em] mb-4">Average Asset Size</h3>
                  <div className="text-4xl font-black text-slate-800 font-mono tracking-tighter mb-4">₹ {(data.length > 0 ? (totalAmount / data.length) : 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</div>
                  <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest italic opacity-60">Per Node Magnitude</p>
                </Card>
              </Col>
            </Row>

            {/* Control Panel Grid */}
            <Card className="border-slate-200/60 shadow-sm rounded-[3rem] overflow-hidden border-dashed relative bg-white">
              <div className="p-8 flex flex-col xl:flex-row items-center justify-between gap-12">
                <div className="flex flex-col md:flex-row items-center gap-14 flex-1 w-full">
                  <div className="flex items-center gap-6">
                    <div className="bg-slate-100 p-4 rounded-3xl text-slate-400 shadow-inner">
                      <Calendar size={24} />
                    </div>
                    <div>
                      <div className="text-[10px] font-black text-slate-800 uppercase tracking-[0.3em] mb-3 leading-none">Temporal Gateway</div>
                      <DatePicker
                        value={fromDate}
                        onChange={setFromDate}
                        className="h-16 w-[260px] premium-datepicker"
                        format="DD MMMM YYYY"
                        placeholder="Operational Start"
                      />
                    </div>
                  </div>

                  <div className="hidden md:block w-px h-20 bg-slate-100" />

                  <div className="flex items-center gap-6 flex-1">
                    <div className="bg-slate-100 p-4 rounded-3xl text-slate-400 shadow-inner">
                      <Briefcase size={24} />
                    </div>
                    <div className="flex-1 max-w-[400px]">
                      <div className="text-[10px] font-black text-slate-800 uppercase tracking-[0.3em] mb-3 leading-none">Asset Classification</div>
                      <Select
                        value={selectedLoanType}
                        onChange={setSelectedLoanType}
                        className="w-full h-16 premium-select"
                        placeholder="ALL ASSET TYPES"
                        allowClear
                        showSearch
                      >
                        {loanTypes.map(type => (
                          <Option key={type.code} value={type.code}>
                            <div className="flex items-center justify-between">
                              <span className="font-extrabold text-slate-700 tracking-tight">{type.name}</span>
                              <span className="text-[9px] font-black text-emerald-500 font-mono ml-4 tracking-tighter">NODE-{type.code}</span>
                            </div>
                          </Option>
                        ))}
                      </Select>
                    </div>
                  </div>
                </div>

                <Button
                  type="primary"
                  icon={<Activity size={22} />}
                  loading={loading}
                  className="h-20 px-16 rounded-[2rem] text-[13px] font-black uppercase tracking-[0.4em] shadow-xl shadow-emerald-100 transition-all flex items-center gap-5 active:scale-95 border-none bg-emerald-600 hover:bg-emerald-700 hover:shadow-emerald-200"
                  onClick={fetchLoanData}
                >
                  Synch Asset Archives
                </Button>
              </div>
            </Card>

            {/* Disbursement Grid */}
            <Card className="border-slate-200/60 shadow-2xl rounded-[4rem] overflow-hidden bg-white">
              <div className="px-16 py-14 border-b border-slate-50 flex items-center justify-between bg-white shrink-0">
                <div className="flex items-center gap-10">
                  <div className="bg-emerald-50 w-24 h-24 rounded-[2.5rem] flex items-center justify-center relative group cursor-help shadow-inner border border-emerald-100">
                    <LayoutDashboard size={40} className="text-emerald-700" />
                    <motion.div
                      animate={{ opacity: [0.3, 1, 0.3], scale: [1, 1.2, 1] }}
                      transition={{ duration: 3, repeat: Infinity }}
                      className="absolute -top-3 -right-3 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-lg border-2 border-emerald-500"
                    >
                      <ShieldCheck size={16} className="text-emerald-600" />
                    </motion.div>
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-slate-800 uppercase tracking-[0.1em] leading-none">Disbursement Manifest Matrix</h3>
                    <div className="flex items-center gap-5 mt-5">
                      <Badge status="processing" color="#10b981" />
                      <p className="text-[12px] font-bold text-slate-400 uppercase tracking-[0.1em] italic">Real-time traversal of capital deployment nodes and asset ignition metadata.</p>
                    </div>
                  </div>
                </div>

                <div className="hidden lg:flex items-center gap-10">
                  <div className="bg-slate-900 px-12 py-7 rounded-[2.5rem] border border-white/5 shadow-2xl relative overflow-hidden group">
                    <TrendingUp size={100} className="absolute -right-6 -bottom-6 opacity-10 group-hover:scale-125 transition-transform" />
                    <span className="text-[11px] font-black text-emerald-400 uppercase tracking-[0.5em] block mb-3 opacity-60 italic">Lifecycle Aggregate Value</span>
                    <span className="text-3xl font-black text-white font-mono leading-none tracking-tighter relative z-10">₹ {totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 0 })}</span>
                  </div>
                </div>
              </div>

              <div className="p-6 overflow-x-auto min-h-[600px]">
                <Table
                  columns={columns}
                  dataSource={data}
                  pagination={false}
                  bordered={false}
                  size="middle"
                  loading={loading}
                  className="premium-audit-table growth-grid"
                  summary={() => (
                    data.length > 0 && (
                      <Table.Summary fixed>
                        <Table.Summary.Row className="bg-emerald-50/50 backdrop-blur-xl border-t border-emerald-100">
                          <Table.Summary.Cell index={0} colSpan={4} align="right">
                            <div className="flex items-center justify-end gap-5 text-[12px] font-black text-emerald-700 tracking-[0.5em] uppercase pr-12 italic">
                              <ShieldCheck size={22} className="text-emerald-600" />
                              ASSET FORMATION SYNC COMPLETE
                            </div>
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={4} align="right">
                            <div className="flex flex-col items-end px-6">
                              <span className="text-[28px] text-emerald-700 font-black font-mono tracking-tighter leading-none">
                                ₹{totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                              </span>
                              <span className="text-[10px] font-black text-emerald-800 uppercase tracking-[0.4em] mt-3 bg-white px-5 py-2 rounded-full border border-emerald-200 shadow-sm">GLOBAL DEPLOYMENT</span>
                            </div>
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={5} colSpan={2} />
                        </Table.Summary.Row>
                      </Table.Summary>
                    )
                  )}
                  locale={{
                    emptyText: (
                      <div className="py-56 text-center grayscale opacity-[0.1] select-none scale-125">
                        <div className="relative inline-block mb-16">
                          <Search size={220} className="text-slate-300" strokeWidth={0.5} />
                          <motion.div
                            animate={{
                              y: [0, -20, 0],
                              rotate: [0, 5, -5, 0]
                            }}
                            transition={{ duration: 6, repeat: Infinity }}
                            className="absolute -top-12 -right-12 bg-emerald-600 p-10 rounded-[3rem] text-white shadow-[0_0_60px_rgba(16,185,129,0.3)]"
                          >
                            <TrendingUp size={60} />
                          </motion.div>
                        </div>
                        <h3 className="text-xl font-black text-slate-500 uppercase tracking-[1.5em] ml-[1.5em]">No Asset Growth</h3>
                        <p className="text-[14px] font-bold text-slate-400 uppercase mt-12 max-w-[650px] mx-auto tracking-[0.4em] leading-[2.6] italic opacity-80 decoration-emerald-200 underline underline-offset-[12px]">The asset lifecycle engine detected zero newly formed nodes in the current archival context. Adjust the temporal gateway to hydrate the workspace.</p>
                      </div>
                    )
                  }}
                />
              </div>
            </Card>

            {/* Asset Performance Bar */}
            <div className="px-16 py-12 bg-white border border-slate-200 rounded-[4rem] flex items-center justify-between shadow-sm hover:shadow-2xl transition-all duration-1000 group relative overflow-hidden">
              <div className="absolute top-0 left-0 w-3 h-full bg-emerald-500" />
              <div className="flex items-center gap-16 relative z-10">
                <div className="flex items-center gap-8">
                  <div className="bg-emerald-50 p-4 rounded-3xl">
                    <Activity size={28} className="text-emerald-600 animate-pulse" />
                  </div>
                  <span className="text-[13px] font-black text-slate-400 uppercase tracking-[0.8em] font-mono">ASSET_LIFECYCLE_CORE_v8.2.0</span>
                </div>
                <Divider type="vertical" className="h-14 bg-slate-100" />
                <div className="flex items-center gap-8">
                  <ShieldCheck size={26} className="text-emerald-500 group-hover:rotate-[360deg] transition-transform duration-1000" />
                  <span className="text-[13px] font-black text-slate-700 uppercase tracking-[0.4em] font-sans italic decoration-emerald-200 underline underline-offset-8">Manifest Integrity Cluster Validated</span>
                </div>
              </div>

              <div className="flex items-center gap-20 relative z-10">
                <div className="flex flex-col items-end">
                  <span className="text-[11px] font-black text-slate-300 uppercase tracking-[0.5em] text-right mb-2">Expansion Hash</span>
                  <span className="text-[16px] font-black text-emerald-600 uppercase tracking-tighter">GROWTH-XID-${Math.random().toString(36).substring(7).toUpperCase()}</span>
                </div>
                <div className="bg-emerald-950 px-12 py-6 rounded-[2.5rem] italic font-black text-[14px] text-emerald-400 uppercase tracking-[0.5em] shadow-2xl transform group-hover:scale-105 transition-transform border border-emerald-700/30">
                  INITIATE_DISPATCH
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 12px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #dcfce7; border-radius: 24px; border: 5px solid #f8fafc; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #bbf7d0; }

        .premium-select .ant-select-selector {
           border-radius: 28px !important;
           border-color: #f1f5f9 !important;
           background-color: #f8fafc !important;
           padding-left: 32px !important;
           box-shadow: inset 0 2px 6px 0 rgb(0 0 0 / 0.04) !important;
           display: flex !important;
           align-items: center !important;
           border: 2px solid #f1f5f9 !important;
           transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) !important;
        }
        .premium-select .ant-select-selector:hover {
           border-color: #10b981 !important;
           background-color: white !important;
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
           transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) !important;
        }
        .premium-datepicker:hover {
           border-color: #10b981 !important;
           background-color: white !important;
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
        .growth-grid .ant-table-tbody > tr:hover > td {
           background-color: #f0fdf4 !important;
        }
        .growth-grid .ant-table-tbody > tr {
           transition: all 0.6s cubic-bezier(0.23, 1, 0.32, 1);
        }
      `}</style>
    </ConfigProvider>
  );
};

export default NewLoanDisbursed;
