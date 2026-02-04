/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Table, message, Button, InputNumber, Space, Tag, Statistic, ConfigProvider, Typography, Badge, Divider } from 'antd';
import {
  Printer,
  RefreshCw,
  AlertTriangle,
  Users,
  TrendingDown,
  ShieldAlert,
  Search,
  LayoutDashboard,
  Filter,
  DollarSign,
  Briefcase
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { apiService } from '../../../../../services/api';

const { Title, Text } = Typography;

interface DefaulterRecord {
  key: string;
  mbno: string;
  memberName: string;
  designation: string;
  department: string;
  loanType: string;
  loanCaseNo: string;
  loanAmount: number;
  balance: number;
  installmentAmount: number;
  numberOfInstallments: number;
  purpose: string;
  paymentDate: string;
}

const DefaulterList: React.FC = () => {
  const [data, setData] = useState<DefaulterRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [minBalance, setMinBalance] = useState<number>(1000);

  useEffect(() => {
    fetchDefaulterList();
  }, []);

  const fetchDefaulterList = async () => {
    setLoading(true);
    try {
      const response = await apiService.getDefaulterList(minBalance);

      if (response.success && Array.isArray(response.data)) {
        setData(response.data);
      } else {
        setData([]);
        message.warning('Recovery Node Warning: No exposure data detected');
      }
    } catch (error) {
      console.error('Error fetching defaulter list:', error);
      message.error('Critical failure in recovery audit engine');
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const calculateTotals = () => {
    const totalLoanAmount = data.reduce((sum, item) => sum + (Number(item.loanAmount) || 0), 0);
    const totalOutstanding = data.reduce((sum, item) => sum + (Number(item.balance) || 0), 0);
    return { totalLoanAmount, totalOutstanding };
  };

  const { totalLoanAmount, totalOutstanding } = calculateTotals();

  const handlePrint = () => {
    if (data.length === 0) {
      message.warning('No exposure data available for dispatch');
      return;
    }

    const { totalLoanAmount, totalOutstanding } = calculateTotals();

    const batchedRows = data.map((item, index) => `
      <tr style="break-inside: avoid;">
        <td class="text-center font-mono">${index + 1}</td>
        <td>
          <div style="font-weight: 800; color: #1e293b;">${item.memberName}</div>
          <div style="font-size: 8px; color: #94a3b8; font-family: monospace;">UUID: ${item.mbno}</div>
        </td>
        <td style="font-size: 8px;">
         <div style="font-weight: 700;">${item.designation || '-'}</div>
         <div style="color: #64748b;">${item.department || '-'}</div>
        </td>
        <td>
          <div style="font-weight: 700; color: #be123c;">${item.loanType}</div>
          <div style="font-size: 8px; color: #94a3b8;">CASE: ${item.loanCaseNo}</div>
        </td>
        <td class="text-right font-mono">${item.loanAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
        <td class="text-right font-mono" style="font-weight: 800; color: #be123c;">${item.balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
        <td class="text-right font-mono">${item.installmentAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
      </tr>
    `).join('');

    const printContent = `
      <html>
        <head>
          <title>Risk Compliance Dispatch - DEFAULTER_MANIFEST</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap');
            body { font-family: 'Plus Jakarta Sans', sans-serif; margin: 40px; color: #1e293b; line-height: 1.5; background: white; }
            .header { border-bottom: 4px solid #be123c; padding-bottom: 25px; margin-bottom: 35px; display: flex; justify-content: space-between; align-items: end; }
            .org-name { font-size: 22px; font-weight: 800; text-transform: uppercase; letter-spacing: -1px; }
            .report-title { font-size: 13px; font-weight: 700; color: #be123c; letter-spacing: 4px; margin-top: 5px; }
            .risk-strip { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin: 30px 0; background: #fff1f2; padding: 25px; border-radius: 16px; border: 1px solid #fecdd3; }
            .risk-item { display: flex; flex-direction: column; gap: 4px; }
            .risk-label { font-size: 8px; font-weight: 800; color: #9f1239; text-transform: uppercase; letter-spacing: 1px; }
            .risk-value { font-size: 16px; font-weight: 800; color: #1e293b; }
            table { width: 100%; border-collapse: collapse; margin-top: 30px; }
            th { border-bottom: 2px solid #1e293b; padding: 12px 10px; text-align: left; font-size: 9px; font-weight: 800; color: #64748b; text-transform: uppercase; }
            td { padding: 12px 10px; border-bottom: 1px solid #f1f5f9; font-size: 10px; font-weight: 600; }
            .text-right { text-align: right; }
            .text-center { text-align: center; }
            .font-mono { font-family: 'JetBrains Mono', monospace; }
            .total-row td { background: #be123c !important; color: white !important; font-weight: 800; font-size: 12px; }
            .footer { margin-top: 80px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 40px; }
            .sig-box { border-top: 1px solid #cbd5e1; padding-top: 10px; text-align: center; font-size: 9px; font-weight: 800; color: #94a3b8; text-transform: uppercase; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <div class="org-name">Employee Cooperative Credit Society</div>
              <div class="report-title">RISK COMPLIANCE & RECOVERY MANIFEST</div>
            </div>
            <div style="text-align: right; font-size: 9px; color: #94a3b8; font-weight: 800;">
              MANIFEST-ID: REC-${Math.random().toString(36).substring(7).toUpperCase()}
            </div>
          </div>

          <div class="risk-strip">
            <div class="risk-item">
              <span class="risk-label">High-Risk Exposure Node Count</span>
              <span class="risk-value" style="color: #be123c;">${data.length} Members</span>
            </div>
            <div class="risk-item">
              <span class="risk-label">Total Capital Outflow</span>
              <span class="risk-value">₹ ${totalLoanAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
            </div>
            <div class="risk-item">
              <span class="risk-label">Critical Recoverable Delta</span>
              <span class="risk-value" style="color: #be123c; font-size: 20px;">₹ ${totalOutstanding.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th style="width: 30px;">#</th>
                <th>Member Node Details</th>
                <th>Occupational Metadata</th>
                <th>Asset Type</th>
                <th class="text-right" style="width: 110px;">Loan Magnitude</th>
                <th class="text-right" style="width: 110px;">Outstanding Expo</th>
                <th class="text-right" style="width: 100px;">Recovery EMI</th>
              </tr>
            </thead>
            <tbody>
              ${batchedRows}
              <tr class="total-row">
                <td colspan="4" class="text-right" style="letter-spacing: 2px;">GLOBAL RISK AGGREGATION</td>
                <td class="text-right font-mono">${totalLoanAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                <td class="text-right font-mono">${totalOutstanding.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                <td class="text-right font-mono">—</td>
              </tr>
            </tbody>
          </table>

          <div class="footer">
            <div class="sig-box">Recovery Officer</div>
            <div class="sig-box">Chief Accountant</div>
            <div class="sig-box">General Secretary</div>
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

  const getRiskTag = (balance: number) => {
    if (balance >= 100000) return <Tag className="bg-rose-600 border-none text-white font-black text-[9px] uppercase tracking-widest px-3 rounded-full shadow-lg shadow-rose-200">Critical</Tag>;
    if (balance >= 50000) return <Tag className="bg-orange-500 border-none text-white font-black text-[9px] uppercase tracking-widest px-3 rounded-full shadow-lg shadow-orange-100">High Risk</Tag>;
    if (balance >= 20000) return <Tag className="bg-amber-500 border-none text-white font-black text-[9px] uppercase tracking-widest px-3 rounded-full shadow-lg shadow-amber-100">Moderate</Tag>;
    return <Tag className="bg-emerald-500 border-none text-white font-black text-[9px] uppercase tracking-widest px-3 rounded-full shadow-lg shadow-emerald-100">Stabilized</Tag>;
  };

  const columns = [
    {
      title: <span className="text-[10px] font-black tracking-widest uppercase">Magnitude</span>,
      key: 'risk',
      width: 120,
      align: 'center' as const,
      render: (_: any, record: DefaulterRecord) => (
        <div className="flex flex-col items-center gap-1.5 py-1">
          {getRiskTag(record.balance)}
          <div className="w-16 h-1 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full ${record.balance > 100000 ? 'bg-rose-500' : 'bg-orange-400'}`}
              style={{ width: `${Math.min(100, (record.balance / 200000) * 100)}%` }}
            />
          </div>
        </div>
      ),
    },
    {
      title: <span className="text-[10px] font-black tracking-widest uppercase">Member Identity</span>,
      key: 'member',
      width: 300,
      render: (_: any, record: DefaulterRecord) => (
        <div className="flex items-center gap-4">
          <div className="bg-slate-100 w-10 h-10 rounded-xl flex items-center justify-center text-slate-400 font-black text-[10px]">
            {record.mbno.slice(-3)}
          </div>
          <div>
            <div className="text-[11px] font-black text-slate-800 uppercase tracking-tight leading-none">{record.memberName}</div>
            <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1.5 flex items-center gap-2">
              <Users size={12} className="text-rose-400" /> ID-{record.mbno}
            </div>
          </div>
        </div>
      ),
    },
    {
      title: <span className="text-[10px] font-black tracking-widest uppercase">Professional Node</span>,
      key: 'dept',
      width: 220,
      render: (_: any, record: DefaulterRecord) => (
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
      title: <span className="text-[10px] font-black tracking-widest uppercase">Asset Exposure</span>,
      key: 'loan',
      width: 180,
      render: (_: any, record: DefaulterRecord) => (
        <div>
          <div className="text-[10px] font-black text-rose-600 uppercase tracking-tight">{record.loanType}</div>
          <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1 leading-none">CASE/ID: {record.loanCaseNo}</div>
        </div>
      ),
    },
    {
      title: <span className="text-[10px] font-black tracking-widest uppercase text-right block">Loan Principal</span>,
      dataIndex: 'loanAmount',
      key: 'loanAmount',
      width: 150,
      align: 'right' as const,
      render: (val: number) => <span className="text-[13px] font-black font-mono tracking-tighter text-slate-400">₹{val.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>,
    },
    {
      title: <span className="text-[10px] font-black tracking-widest uppercase text-right block">Critical Exposure</span>,
      dataIndex: 'balance',
      key: 'balance',
      width: 160,
      align: 'right' as const,
      render: (val: number) => (
        <div className="flex flex-col items-end">
          <span className="text-[14px] font-black font-mono tracking-tighter text-rose-600">₹{val.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
          <span className="text-[8px] font-black text-rose-300 uppercase tracking-[0.2em] mt-0.5 animate-pulse">Action Required</span>
        </div>
      ),
    },
    {
      title: <span className="text-[10px] font-black tracking-widest uppercase text-right block">Recovery EMI</span>,
      dataIndex: 'installmentAmount',
      key: 'installmentAmount',
      width: 130,
      align: 'right' as const,
      render: (val: number) => <span className="text-[12px] font-black font-mono text-slate-700 tracking-tighter">₹{val.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>,
    },
  ];

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#be123c',
          borderRadius: 16,
        },
      }}
    >
      <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-rose-100 overflow-hidden">

        {/* ALERT Header */}
        <div className="bg-white border-b border-rose-100 px-10 py-6 flex items-center justify-between z-10 shadow-sm shrink-0">
          <div className="flex items-center gap-6">
            <div className="bg-rose-600 p-4 rounded-2xl text-white shadow-xl shadow-rose-100 ring-4 ring-rose-50 animate-pulse">
              <ShieldAlert size={26} />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-800 tracking-tight leading-none uppercase">Risk Compliance Audit</h1>
              <div className="flex items-center gap-4 mt-2.5 text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em] leading-none">
                <AlertTriangle size={14} className="text-rose-500" /> Recovery Monitoring Protocol
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden xl:flex items-center gap-8 mr-8">
              <div className="flex flex-col items-end">
                <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest text-right">Cluster Integrity</span>
                <span className="text-[11px] font-black text-rose-600 uppercase tracking-tighter italic">ACTIVE_THREAT_SCAN</span>
              </div>
              <div className="w-px h-10 bg-slate-100" />
            </div>
            <Button
              icon={<Printer size={18} />}
              className="h-14 px-10 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] bg-white border-slate-200 text-rose-600 hover:text-rose-700 hover:border-rose-300 hover:shadow-2xl transition-all flex items-center gap-4 active:scale-95"
              onClick={handlePrint}
              disabled={data.length === 0}
            >
              Dispatch Manifest
            </Button>
          </div>
        </div>

        {/* Workspace */}
        <div className="flex-1 overflow-auto p-10 flex flex-col items-center custom-scrollbar">
          <div className="max-w-[1500px] w-full space-y-10 pb-10">

            {/* Risk Cluster Statistics */}
            <Row gutter={[24, 24]}>
              <Col xs={24} md={8}>
                <Card className="rounded-[2.5rem] border-none shadow-xl shadow-rose-100/30 overflow-hidden group">
                  <div className="p-8 flex items-center gap-6 bg-white">
                    <div className="bg-rose-50 p-5 rounded-[1.75rem] text-rose-600 group-hover:scale-110 transition-transform">
                      <Users size={32} />
                    </div>
                    <div className="flex-1">
                      <div className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em] mb-2 leading-none">Identified Nodes</div>
                      <div className="text-4xl font-black text-slate-800 tracking-tighter leading-none">{data.length}</div>
                      <Tag className="mt-4 bg-rose-50 border-rose-100 text-rose-600 font-black text-[9px] uppercase tracking-widest rounded-full px-3">High Risk Cluster</Tag>
                    </div>
                  </div>
                </Card>
              </Col>

              <Col xs={24} md={8}>
                <Card className="rounded-[2.5rem] border-none shadow-xl shadow-slate-100/30 overflow-hidden group">
                  <div className="p-8 flex items-center gap-6 bg-white">
                    <div className="bg-slate-50 p-5 rounded-[1.75rem] text-slate-600 group-hover:scale-110 transition-transform">
                      <DollarSign size={32} />
                    </div>
                    <div className="flex-1">
                      <div className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em] mb-2 leading-none">Gross Principal Exposure</div>
                      <div className="text-3xl font-black text-slate-800 tracking-tighter leading-none font-mono truncate">₹ {totalLoanAmount.toLocaleString('en-IN', { minimumFractionDigits: 0 })}</div>
                      <Tag className="mt-4 bg-slate-50 border-slate-200 text-slate-400 font-black text-[9px] uppercase tracking-widest rounded-full px-3">Aggregated Asset Capital</Tag>
                    </div>
                  </div>
                </Card>
              </Col>

              <Col xs={24} md={8}>
                <Card className="rounded-[2.5rem] border-none shadow-2xl shadow-rose-200/40 overflow-hidden group relative">
                  <div className="absolute top-0 right-0 p-4">
                    <div className="w-3 h-3 bg-white rounded-full animate-ping opacity-60" />
                  </div>
                  <div className="p-8 flex items-center gap-6 bg-rose-600 text-white">
                    <div className="bg-rose-500 p-5 rounded-[1.75rem] text-rose-100 group-hover:rotate-12 transition-transform shadow-inner">
                      <TrendingDown size={32} />
                    </div>
                    <div className="flex-1">
                      <div className="text-[10px] font-black text-rose-300 uppercase tracking-[0.3em] mb-2 leading-none italic">Total Recoverable Magnitude</div>
                      <div className="text-3xl font-black tracking-tighter leading-none font-mono truncate">₹ {totalOutstanding.toLocaleString('en-IN', { minimumFractionDigits: 0 })}</div>
                      <Tag className="mt-4 bg-rose-700/50 border-rose-500 text-rose-100 font-black text-[9px] uppercase tracking-widest rounded-full px-3">Critical Delta Magnitude</Tag>
                    </div>
                  </div>
                </Card>
              </Col>
            </Row>

            {/* Filter & Action Panel */}
            <Card className="border-slate-200/60 shadow-sm rounded-[2.5rem] overflow-hidden border-dashed relative bg-white">
              <div className="p-6 flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="flex flex-col md:flex-row items-center gap-10 flex-1 w-full">
                  <div className="flex items-center gap-5">
                    <div className="bg-rose-50 p-3 rounded-2xl text-rose-500">
                      <Filter size={20} />
                    </div>
                    <div>
                      <div className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em] mb-2">Exposure Threshold</div>
                      <InputNumber
                        value={minBalance}
                        onChange={(val) => setMinBalance(val || 0)}
                        min={0}
                        className="h-14 w-[240px] premium-inputnumber"
                        placeholder="Minimum Outstanding"
                        formatter={value => `₹ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                        parser={value => Number(value!.replace(/\₹\s?|(,*)/g, ''))}
                      />
                    </div>
                  </div>

                  <div className="hidden lg:block w-px h-16 bg-slate-100" />

                  <div className="flex-1 opacity-50 space-y-1 hidden xl:block">
                    <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest italic">Compliance Rules Engine</div>
                    <p className="text-[10px] font-bold text-slate-500 leading-relaxed uppercase tracking-tighter">Filtering nodes with exposure magnitude exceeding the specified archival threshold. Precision: High Integrity Scan.</p>
                  </div>
                </div>

                <Button
                  type="primary"
                  icon={<RefreshCw size={20} />}
                  loading={loading}
                  className="h-16 px-16 rounded-2xl text-[12px] font-black uppercase tracking-[0.4em] shadow-xl shadow-rose-100 transition-all flex items-center gap-4 active:scale-95 border-none bg-rose-600 hover:bg-rose-700"
                  onClick={fetchDefaulterList}
                >
                  Rescan Exposure Clusters
                </Button>
              </div>
            </Card>

            {/* Exposure Grid */}
            <Card className="border-slate-200/60 shadow-2xl rounded-[3.5rem] overflow-hidden bg-white">
              <div className="px-14 py-11 border-b border-slate-50 flex items-center justify-between bg-white shrink-0">
                <div className="flex items-center gap-8">
                  <div className="bg-rose-600 p-5 rounded-[1.75rem] text-white shadow-xl shadow-rose-100 relative group cursor-help">
                    <LayoutDashboard size={28} />
                    <div className="absolute -top-2 -right-2 w-5 h-5 bg-white rounded-full flex items-center justify-center border-2 border-rose-500">
                      <div className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-ping" />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-800 uppercase tracking-[0.1em] leading-none">Exposure Traversal Matrix</h3>
                    <div className="flex items-center gap-4 mt-4">
                      <Badge status="error" count="LIVE" className="scale-75" />
                      <p className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em] italic">Real-time recovery monitoring and collateral exposure analysis engine.</p>
                    </div>
                  </div>
                </div>

                <div className="hidden md:flex items-center gap-8">
                  <div className="bg-rose-50 px-8 py-5 rounded-[2rem] border border-rose-100 text-right">
                    <span className="text-[10px] font-black text-rose-400 uppercase tracking-[0.4em] block mb-2 italic">Aggregated Recovery Value</span>
                    <span className="text-2xl font-black text-rose-600 font-mono leading-none tracking-tighter">₹ {totalOutstanding.toLocaleString('en-IN', { minimumFractionDigits: 0 })}</span>
                  </div>
                </div>
              </div>

              <div className="p-4 overflow-x-auto min-h-[500px]">
                <Table
                  columns={columns}
                  dataSource={data}
                  pagination={{
                    pageSize: 15,
                    showSizeChanger: true,
                    className: "premium-pagination p-8",
                    position: ['bottomCenter']
                  }}
                  bordered={false}
                  size="middle"
                  loading={loading}
                  className="premium-audit-table deficit-grid"
                  summary={() => (
                    data.length > 0 && (
                      <Table.Summary fixed>
                        <Table.Summary.Row className="bg-slate-900 border-none">
                          <Table.Summary.Cell index={0} colSpan={4} align="right">
                            <div className="flex items-center justify-end gap-5 text-[11px] font-black text-rose-400 tracking-[0.6em] uppercase italic pr-10">
                              <ShieldAlert size={20} className="text-rose-500" />
                              GLOBAL EXPOSURE SUMMARY
                            </div>
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={4} align="right">
                            <span className="text-[16px] text-slate-400 font-extrabold font-mono tracking-tighter">
                              ₹{totalLoanAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                            </span>
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={5} align="right">
                            <div className="flex flex-col items-end px-4">
                              <span className="text-[24px] text-rose-500 font-black font-mono tracking-tighter leading-none">
                                ₹{totalOutstanding.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                              </span>
                              <span className="text-[9px] font-black text-rose-700 uppercase tracking-[0.4em] mt-3 bg-rose-950 px-4 py-1.5 rounded-full border border-rose-700/30 shadow-inner">AGGREGATE DEFICIT</span>
                            </div>
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={6} />
                        </Table.Summary.Row>
                      </Table.Summary>
                    )
                  )}
                  locale={{
                    emptyText: (
                      <div className="py-48 text-center grayscale opacity-[0.15] select-none scale-110">
                        <div className="relative inline-block mb-12">
                          <Search size={180} className="text-slate-300" strokeWidth={1} />
                          <motion.div
                            animate={{
                              scale: [1, 1.3, 1],
                              scaleY: [1, 1.1, 1],
                              rotate: [0, 5, -5, 0]
                            }}
                            transition={{ duration: 4, repeat: Infinity }}
                            className="absolute -top-10 -right-10 bg-rose-600 p-8 rounded-[2.5rem] text-white shadow-[0_0_50px_rgba(225,29,72,0.4)]"
                          >
                            <ShieldAlert size={50} />
                          </motion.div>
                        </div>
                        <h3 className="text-lg font-black text-slate-500 uppercase tracking-[1.2em] ml-[1.2em]">Zero Exposure</h3>
                        <p className="text-[13px] font-bold text-slate-400 uppercase mt-10 max-w-[550px] mx-auto tracking-[0.4em] leading-[2.4] italic opacity-80 underline underline-offset-8 decoration-rose-200">The risk compliance engine has scanned the entire archival dataset. No nodes meet the identified threat threshold signature.</p>
                      </div>
                    )
                  }}
                />
              </div>
            </Card>

            {/* Recovery Audit Status Bar */}
            <div className="px-14 py-11 bg-white border border-slate-200 rounded-[3.5rem] flex items-center justify-between shadow-sm hover:shadow-2xl transition-all duration-700 group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-[400px] h-full bg-rose-50 -skew-x-[30deg] translate-x-[200px] opacity-30 pointer-events-none" />
              <div className="flex items-center gap-14 relative z-10">
                <div className="flex items-center gap-6">
                  <div className="flex gap-1.5">
                    <div className="w-2.5 h-10 bg-rose-100 rounded-full" />
                    <div className="w-2.5 h-10 bg-rose-300 rounded-full animate-pulse" />
                    <div className="w-2.5 h-10 bg-rose-600 rounded-full" />
                  </div>
                  <span className="text-[12px] font-black text-slate-400 uppercase tracking-[0.6em] font-mono">RECOVERY_SCAN_v6.4.2</span>
                </div>
                <Divider type="vertical" className="h-12 bg-slate-100" />
                <div className="flex items-center gap-6">
                  <AlertTriangle size={24} className="text-rose-500 animate-bounce" />
                  <span className="text-[12px] font-black text-slate-700 uppercase tracking-[0.3em] font-sans italic decoration-rose-200 underline underline-offset-4">Critical Recovery Manifest Hydrated</span>
                </div>
              </div>

              <div className="flex items-center gap-16 relative z-10">
                <div className="flex flex-col items-end">
                  <span className="text-[10px] font-black text-slate-300 uppercase tracking-[0.5em] text-right mb-1">Threat ID Hash</span>
                  <span className="text-[14px] font-black text-rose-600 uppercase tracking-tighter">RISK-XID-${Math.random().toString(36).substring(7).toUpperCase()}</span>
                </div>
                <div className="bg-slate-900 px-10 py-5 rounded-[2rem] italic font-black text-[12px] text-rose-500 uppercase tracking-[0.4em] shadow-2xl transform group-hover:-translate-x-4 transition-transform border border-rose-900/30">
                  INITIATE_RECOVERY
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 10px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #fee2e2; border-radius: 20px; border: 4px solid #f8fafc; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #fecaca; }

        .premium-inputnumber {
           border-radius: 20px !important;
           border-color: #f1f5f9 !important;
           background-color: #f8fafc !important;
           padding: 8px 16px !important;
           box-shadow: inset 0 2px 4px 0 rgb(0 0 0 / 0.05) !important;
           border: 2px solid #f1f5f9 !important;
           transition: all 0.3s ease !important;
        }
        .premium-inputnumber:focus-within {
           border-color: #be123c !important;
           background-color: white !important;
        }
        .premium-inputnumber input {
           font-weight: 800 !important;
           font-size: 15px !important;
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
          padding: 35px 40px !important;
          white-space: nowrap !important;
        }
        .premium-audit-table .ant-table-tbody > tr > td {
          padding: 30px 40px !important;
          border-bottom: 1px solid #f1f5f9 !important;
        }
        .deficit-grid .ant-table-tbody > tr:hover > td {
           background-color: #fff1f2 !important;
        }
        .deficit-grid .ant-table-tbody > tr {
           transition: all 0.5s cubic-bezier(0.165, 0.84, 0.44, 1);
        }

        .premium-pagination .ant-pagination-item-active {
            border-color: #be123c !important;
            background: #be123c !important;
        }
        .premium-pagination .ant-pagination-item-active a {
            color: white !important;
        }
        .premium-pagination .ant-pagination-item {
            border-radius: 12px !important;
            font-weight: 800 !important;
        }
      `}</style>
    </ConfigProvider>
  );
};

export default DefaulterList;
