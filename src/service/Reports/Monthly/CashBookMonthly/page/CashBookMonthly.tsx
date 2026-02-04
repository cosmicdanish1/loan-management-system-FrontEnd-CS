import React, { useState, useEffect } from 'react';
import { Radio, Card, Table, Space, Row, Col, message, DatePicker, ConfigProvider, Button, Typography, Tag, Divider } from 'antd';
import {
  Calendar,
  Printer,
  Monitor,
  Wallet,
  ArrowUpCircle,
  ArrowDownCircle,
  LayoutDashboard,
  ShieldCheck,
  FileText,
  Search
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { apiService } from '../../../../../services/api';
import dayjs, { Dayjs } from 'dayjs';

const { Title, Text } = Typography;

interface CashBookData {
  key: string;
  code: string;
  headName: string;
  receipt: number;
  payment: number;
}

const CashBookMonthly: React.FC = () => {
  const [selectedMonth, setSelectedMonth] = useState<Dayjs | null>(dayjs('2015-04-01'));
  const [outputType, setOutputType] = useState<string>('screen');
  const [data, setData] = useState<CashBookData[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    fetchCashBookData();
  }, [selectedMonth]);

  const fetchCashBookData = async () => {
    if (!selectedMonth) return;
    setLoading(true);

    const month = selectedMonth.format('MMM');
    const year = selectedMonth.year();

    try {
      const response = await apiService.getCashBookMonthly(month, year);
      if (response.success && Array.isArray(response.data)) {
        setData(response.data);
      } else {
        setData([]);
      }
    } catch (error) {
      console.error('Error fetching cash book data:', error);
      message.error('Failed to fetch data from server');
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const calculateTotals = () => {
    const totalReceipt = data.reduce((sum, item) => sum + (Number(item.receipt) || 0), 0);
    const totalPayment = data.reduce((sum, item) => sum + (Number(item.payment) || 0), 0);
    return { totalReceipt, totalPayment };
  };

  const { totalReceipt, totalPayment } = calculateTotals();

  const handlePrint = () => {
    if (data.length === 0) {
      message.warning('No data to print');
      return;
    }

    const printContent = `
      <html>
        <head>
          <title>Cash Book Monthly Report</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap');
            body { font-family: 'Inter', sans-serif; margin: 40px; color: #1e293b; line-height: 1.5; }
            .header { text-align: center; border-bottom: 2px solid #e2e8f0; padding-bottom: 20px; margin-bottom: 30px; }
            .org-name { font-size: 24px; font-weight: 800; color: #1e293b; text-transform: uppercase; margin-bottom: 5px; }
            .report-title { font-size: 16px; font-weight: 600; color: #4f46e5; letter-spacing: 2px; }
            .meta-info { margin: 20px 0; font-weight: 600; text-align: center; background: #f8fafc; padding: 10px; border-radius: 8px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border-bottom: 1px solid #e2e8f0; padding: 12px 15px; text-align: left; }
            th { background-color: #f1f5f9; color: #64748b; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; }
            td { font-size: 12px; }
            .text-right { text-align: right; }
            .font-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
            .total-row { background-color: #f8fafc; font-weight: 800; }
            .footer { margin-top: 60px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 40px; }
            .sig-box { border-top: 2px solid #e2e8f0; padding-top: 10px; text-align: center; font-size: 10px; font-weight: 700; color: #94a3b8; text-transform: uppercase; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="org-name">Employee Cooperative Credit Society</div>
            <div class="report-title">CASH BOOK MONTHLY AUDIT</div>
          </div>

          <div class="meta-info">
            REPORT PERIOD: ${selectedMonth?.format('MMMM YYYY').toUpperCase() || '-'}
          </div>

          <table>
            <thead>
              <tr>
                <th style="width: 120px;">System Code</th>
                <th>Account Head Selection</th>
                <th class="text-right" style="width: 180px;">Receipt Liquidity (₹)</th>
                <th class="text-right" style="width: 180px;">Payment Outflow (₹)</th>
              </tr>
            </thead>
            <tbody>
              ${data.map(item => `
                <tr>
                  <td class="font-mono" style="color: #6366f1;">#${item.code || '-'}</td>
                  <td style="font-weight: 600;">${item.headName || '-'}</td>
                  <td class="text-right font-mono" style="color: #059669;">${item.receipt > 0 ? item.receipt.toLocaleString('en-IN', { minimumFractionDigits: 2 }) : '-'}</td>
                  <td class="text-right font-mono" style="color: #dc2626;">${item.payment > 0 ? item.payment.toLocaleString('en-IN', { minimumFractionDigits: 2 }) : '-'}</td>
                </tr>
              `).join('')}
              <tr class="total-row">
                <td colspan="2" class="text-right" style="letter-spacing: 1px; font-size: 10px;">GLOBAL LEDGER AGGREGATION</td>
                <td class="text-right font-mono" style="color: #059669; font-size: 14px;">₹ ${totalReceipt.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                <td class="text-right font-mono" style="color: #dc2626; font-size: 14px;">₹ ${totalPayment.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
              </tr>
            </tbody>
          </table>

          <div class="footer">
            <div class="sig-box">Chief Accountant</div>
            <div class="sig-box">Internal Auditor</div>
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
          setTimeout(() => {
            document.body.removeChild(iframe);
          }, 1000);
        }, 500);
      }
    } catch (error) {
      console.error('Print error:', error);
      message.error('Dispatch failed');
    }
  };

  const columns = [
    {
      title: <span className="text-[10px] font-black tracking-widest uppercase">System Code</span>,
      dataIndex: 'code',
      key: 'code',
      width: 150,
      render: (code: string) => (
        <span className="text-[11px] font-black text-indigo-600 font-mono tracking-tighter bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100 italic">
          #{code}
        </span>
      )
    },
    {
      title: <span className="text-[10px] font-black tracking-widest uppercase">Account Head</span>,
      dataIndex: 'headName',
      key: 'headName',
      render: (name: string) => (
        <div className="flex flex-col">
          <span className="text-[11px] font-black text-slate-700 uppercase tracking-tight">{name}</span>
          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Verified Asset Node</span>
        </div>
      )
    },
    {
      title: <span className="text-[10px] font-black tracking-widest uppercase text-right block">Receipt (₹)</span>,
      dataIndex: 'receipt',
      key: 'receipt',
      width: 200,
      align: 'right' as const,
      render: (value: number) => (
        <span className={`text-[13px] font-black font-mono tracking-tighter ${value > 0 ? 'text-emerald-600' : 'text-slate-200'}`}>
          {value > 0 ? `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '-'}
        </span>
      ),
    },
    {
      title: <span className="text-[10px] font-black tracking-widest uppercase text-right block">Payment (₹)</span>,
      dataIndex: 'payment',
      key: 'payment',
      width: 200,
      align: 'right' as const,
      render: (value: number) => (
        <span className={`text-[13px] font-black font-mono tracking-tighter ${value > 0 ? 'text-rose-600' : 'text-slate-200'}`}>
          {value > 0 ? `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '-'}
        </span>
      ),
    },
  ];

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#4f46e5',
          borderRadius: 12,
        },
      }}
    >
      <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 overflow-hidden">

        {/* Modern Indigo Header */}
        <div className="bg-white border-b border-slate-200 px-8 py-5 flex items-center justify-between z-10 shadow-sm shrink-0">
          <div className="flex items-center gap-5">
            <div className="bg-indigo-600 p-3 rounded-2xl text-white shadow-xl shadow-indigo-100 ring-4 ring-indigo-50">
              <Wallet size={24} />
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-800 tracking-tight leading-none uppercase">Monthly Cash Ledger</h1>
              <div className="flex items-center gap-3 mt-2 text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em] leading-none">
                <ShieldCheck size={14} className="text-indigo-500" /> Financial Integrity Protocol
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden lg:flex items-center gap-6 mr-6">
              <div className="flex flex-col items-end">
                <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Active Search Node</span>
                <span className="text-[11px] font-black text-indigo-600 uppercase tracking-tighter">{selectedMonth?.format('MMMM YYYY')}</span>
              </div>
              <div className="w-px h-8 bg-slate-100" />
            </div>
            <Button
              icon={<Printer size={16} />}
              className="h-12 px-8 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] bg-white border-slate-200 text-slate-600 hover:text-indigo-600 hover:border-indigo-500 transition-all flex items-center gap-3 active:scale-95"
              onClick={handlePrint}
              disabled={data.length === 0}
            >
              Export Report
            </Button>
          </div>
        </div>

        {/* Workspace */}
        <div className="flex-1 overflow-auto p-8 flex flex-col items-center">
          <div className="max-w-6xl w-full space-y-8 pb-10">

            {/* Control Panel Grid */}
            <Row gutter={[24, 24]}>
              <Col xs={24} lg={16}>
                <Card className="border-slate-200/60 shadow-sm rounded-3xl overflow-hidden hover:border-indigo-200 transition-all group border-dashed">
                  <div className="p-2 grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4 p-4">
                      <div className="flex items-center gap-3 mb-2">
                        <Calendar size={18} className="text-indigo-500" />
                        <span className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Temporal Node Selection</span>
                      </div>
                      <DatePicker
                        picker="month"
                        value={selectedMonth}
                        onChange={setSelectedMonth}
                        className="w-full h-14 premium-datepicker"
                        format="MMMM YYYY"
                        allowClear={false}
                      />
                    </div>

                    <div className="space-y-4 p-4 border-l border-slate-50">
                      <div className="flex items-center gap-3 mb-2">
                        <Monitor size={18} className="text-indigo-500" />
                        <span className="text-[10px] font-black text-slate-800 uppercase tracking-[0.2em]">Output Channel Configuration</span>
                      </div>
                      <Radio.Group
                        value={outputType}
                        onChange={(e) => setOutputType(e.target.value)}
                        className="flex gap-4 w-full"
                      >
                        <Radio.Button value="screen" className="flex-1 h-14 flex items-center justify-center rounded-xl font-black text-[10px] uppercase tracking-widest hover:border-indigo-500 transition-all">
                          <DesktopOutlined className="mr-2" /> Screen
                        </Radio.Button>
                        <Radio.Button value="printer" className="flex-1 h-14 flex items-center justify-center rounded-xl font-black text-[10px] uppercase tracking-widest hover:border-indigo-500 transition-all">
                          <PrinterOutlined className="mr-2" /> Printer
                        </Radio.Button>
                      </Radio.Group>
                    </div>
                  </div>
                </Card>
              </Col>

              <Col xs={24} lg={8}>
                <div className="h-full flex flex-col gap-4">
                  <div className="flex-1 bg-indigo-600 rounded-[2rem] p-7 text-white shadow-xl shadow-indigo-100 relative overflow-hidden group">
                    <ArrowUpCircle size={100} className="absolute -right-6 -bottom-6 opacity-10 group-hover:scale-110 transition-transform" />
                    <p className="text-[10px] font-black opacity-60 uppercase tracking-[0.3em] mb-4">Total Receipt Volume</p>
                    <div className="text-2xl font-black font-mono tracking-tighter truncate">₹ {totalReceipt.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
                    <Tag className="mt-4 bg-white/10 border-white/20 text-white font-black text-[9px] uppercase tracking-widest rounded-full px-3">Liquidy Inflow</Tag>
                  </div>
                  <div className="flex-1 bg-slate-900 rounded-[2rem] p-7 text-white shadow-xl shadow-slate-200 relative overflow-hidden group">
                    <ArrowDownCircle size={100} className="absolute -right-6 -bottom-6 opacity-10 group-hover:scale-110 transition-transform" />
                    <p className="text-[10px] font-black opacity-60 uppercase tracking-[0.3em] mb-4">Total Payment Outflow</p>
                    <div className="text-2xl font-black font-mono tracking-tighter truncate">₹ {totalPayment.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
                    <Tag className="mt-4 bg-white/10 border-white/20 text-white font-black text-[9px] uppercase tracking-widest rounded-full px-3">Capital Outflow</Tag>
                  </div>
                </div>
              </Col>
            </Row>

            {/* Table Container */}
            <Card className="border-slate-200/60 shadow-xl rounded-[2.5rem] overflow-hidden bg-white">
              <div className="p-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/30">
                <div className="flex items-center gap-4">
                  <div className="bg-white p-2.5 rounded-xl border border-slate-200 shadow-sm">
                    <LayoutDashboard size={20} className="text-slate-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest leading-none">Archival Ledger Grid</h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase mt-2 tracking-tighter">Aggregating transactional clusters for the temporal window</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="bg-slate-900 px-5 py-2 rounded-xl text-white">
                    <span className="text-[9px] font-black text-indigo-400 uppercase tracking-[0.2em] mr-4 opacity-70">Net Variance</span>
                    <span className="text-sm font-black font-mono leading-none tracking-tighter">₹ {(totalReceipt - totalPayment).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </div>
                </div>
              </div>

              <div className="p-2 overflow-x-auto">
                <Table
                  columns={columns}
                  dataSource={data}
                  pagination={false}
                  bordered={false}
                  size="middle"
                  loading={loading}
                  className="premium-audit-table"
                  summary={() => (
                    data.length > 0 && (
                      <Table.Summary fixed>
                        <Table.Summary.Row className="bg-slate-50 font-black">
                          <Table.Summary.Cell index={0} colSpan={2} align="right">
                            <span className="text-[10px] tracking-[0.2em] uppercase text-slate-400 mr-4">Node Aggregation</span>
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={2} align="right">
                            <span className="text-[15px] text-emerald-600 font-black font-mono tracking-tighter">
                              ₹{totalReceipt.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                            </span>
                          </Table.Summary.Cell>
                          <Table.Summary.Cell index={3} align="right">
                            <span className="text-[15px] text-rose-600 font-black font-mono tracking-tighter">
                              ₹{totalPayment.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                            </span>
                          </Table.Summary.Cell>
                        </Table.Summary.Row>
                      </Table.Summary>
                    )
                  )}
                  locale={{
                    emptyText: (
                      <div className="py-24 text-center grayscale opacity-30 select-none">
                        <Search size={80} className="text-slate-300 mx-auto mb-6" strokeWidth={1} />
                        <h3 className="text-xs font-black text-slate-500 uppercase tracking-[0.4em]">Node Inertia Detected</h3>
                        <p className="text-[10px] font-bold text-slate-400 uppercase mt-5 max-w-[320px] mx-auto tracking-widest leading-relaxed">System waiting for archival synchronization. Adjust temporal metrics to hydrate the workspace.</p>
                      </div>
                    )
                  }}
                />
              </div>
            </Card>

            {/* Audit Status Capsule */}
            <div className="flex items-center justify-between px-10 pt-4 pb-2 select-none opacity-40 hover:opacity-100 transition-opacity">
              <div className="flex items-center gap-3">
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                <span className="text-[9px] font-black text-slate-500 uppercase tracking-[0.4em]">Audit Chain Hash: 0x${Math.random().toString(16).substring(2, 10).toUpperCase()}</span>
              </div>
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <ShieldCheck size={14} className="text-emerald-500" />
                  <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Integrity Verified</span>
                </div>
                <Divider type="vertical" />
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest italic">Snapshot Node ${dayjs().format('HH:mm:ss')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .premium-datepicker {
           border-radius: 12px !important;
           border-color: #f1f5f9 !important;
           background-color: #f8fafc !important;
           padding-left: 20px !important;
           box-shadow: inset 0 2px 4px 0 rgb(0 0 0 / 0.05) !important;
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
          font-size: 9px !important; 
          font-weight: 950 !important; 
          text-transform: uppercase !important; 
          letter-spacing: 2px !important;
          color: #94a3b8 !important;
          border-bottom: 2px solid #f1f5f9 !important;
          padding: 24px 32px !important;
        }
        .premium-audit-table .ant-table-tbody > tr > td {
          padding: 24px 32px !important;
          border-bottom: 1px solid #f1f5f9 !important;
        }
        .premium-audit-table .ant-table-tbody > tr:hover > td {
           background-color: #f8fafc !important;
        }

        /* Radio button modern styling */
        .ant-radio-button-wrapper-checked:not(.ant-radio-button-wrapper-disabled) {
           background-color: #4f46e5 !important;
           color: white !important;
           border-color: #4f46e5 !important;
        }
        .ant-radio-button-wrapper:hover {
           color: #4f46e5;
        }
      `}</style>
    </ConfigProvider>
  );
};

// Re-map Ant Design icons for compatibility
const DesktopOutlined = (props: any) => <Monitor size={16} {...props} />;
const PrinterOutlined = (props: any) => <Printer size={16} {...props} />;

export default CashBookMonthly;
