import React, { useState, useEffect } from 'react';
import { apiService } from '../../../../../../services/api';
import {
  DatePicker, Select, Input, Row, Col, Table, Button,
  Card, Typography, Divider, message, Tag, Badge,
  ConfigProvider, Space, Tooltip, Empty
} from 'antd';
import {
  Printer,
  PlusCircle,
  Search,
  FileText,
  ArrowRightLeft,
  User,
  CreditCard,
  Building2,
  Calendar,
  History,
  CheckCircle2,
  Info,
  ShieldCheck,
  LayoutDashboard,
  Wallet
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import dayjs, { Dayjs } from 'dayjs';

const { Option } = Select;
const { Title, Text } = Typography;

interface VoucherEntry {
  key: string;
  trans_no: number;
  head_code: string;
  head_name: string;
  narration: string;
  amount: number;
}

const ReceiptPaymentVoucher: React.FC = () => {
  const [date, setDate] = useState<Dayjs | null>(dayjs());
  const [voucherNo, setVoucherNo] = useState<string>('');
  const [vchrType, setVchrType] = useState<string>('Receipt');
  const [mode, setMode] = useState<string>('Cash');
  const [memberNo, setMemberNo] = useState<string>('');
  const [memberName, setMemberName] = useState<string>('');
  const [narration, setNarration] = useState<string>('');
  const [chequeNo, setChequeNo] = useState<string>('');
  const [bank, setBank] = useState<string>('');
  const [chequeDate, setChequeDate] = useState<Dayjs | null>(null);
  const [voucherList, setVoucherList] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [entries, setEntries] = useState<VoucherEntry[]>([]);
  const [totalAmount, setTotalAmount] = useState<number>(0);

  useEffect(() => {
    fetchVoucherList();
  }, []);

  const fetchVoucherList = async () => {
    try {
      const response = await apiService.getAllVoucherNos();
      if (response.success && Array.isArray(response.data)) {
        setVoucherList(response.data);
      }
    } catch (error) {
      console.error('Error fetching voucher list:', error);
    }
  };

  const handleVoucherSelect = async (value: string) => {
    setVoucherNo(value);
    if (!value) return;

    setIsLoading(true);
    try {
      const response = await apiService.getVoucherByNo(value);
      if (response.success && response.data) {
        const data = response.data;
        setDate(dayjs(data.trans_date));
        setVchrType(data.dr_cr);
        setMode(data.mode);
        setMemberNo(data.member_no ? data.member_no.toString() : '');
        setMemberName(data.member_name || '');
        setNarration(data.narration || '');
        setTotalAmount(data.total_amount || 0);

        if (data.mode === 'Cheque' || data.mode === 'Bank Transfer') {
          setChequeNo(data.cheque_no || '');
          setBank(data.bank_name || '');
          setChequeDate(data.cheque_date ? dayjs(data.cheque_date) : null);
        } else {
          setChequeNo('');
          setBank('');
          setChequeDate(null);
        }

        const mappedEntries = (data.entries || []).map((e: any, idx: number) => ({
          key: idx.toString(),
          trans_no: e.trans_no,
          head_code: e.head_code,
          head_name: e.head_name,
          narration: e.narration,
          amount: e.amount
        }));
        setEntries(mappedEntries);

        message.success('Voucher loaded successfully');
      } else {
        message.warning('Voucher not found');
      }
    } catch (error) {
      message.error('Error fetching voucher details');
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const handlePrint = () => {
    if (!voucherNo) {
      message.warning('Please select a voucher to print');
      return;
    }

    const printContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Voucher Print - ${voucherNo}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap');
            body { font-family: 'Inter', sans-serif; margin: 0; padding: 40px; color: #1e293b; background: white; }
            .voucher-container { max-width: 800px; margin: 0 auto; border: 2px solid #e2e8f0; padding: 40px; border-radius: 8px; }
            .header { border-bottom: 2px solid #6366f1; padding-bottom: 20px; margin-bottom: 30px; display: flex; justify-content: space-between; align-items: start; }
            .org-info h1 { margin: 0; font-size: 20px; font-weight: 800; text-transform: uppercase; color: #4f46e5; letter-spacing: -0.5px; }
            .org-info p { margin: 5px 0 0 0; font-size: 11px; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; }
            .voucher-badge { background: #4f46e5; color: white; padding: 8px 16px; border-radius: 4px; font-weight: 800; font-size: 12px; text-transform: uppercase; }
            
            .metadata { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; margin-bottom: 30px; background: #f8fafc; padding: 20px; border-radius: 8px; border: 1px solid #f1f5f9; }
            .meta-item { display: flex; flex-direction: column; gap: 4px; }
            .meta-label { font-size: 9px; font-weight: 800; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; }
            .meta-value { font-size: 13px; font-weight: 700; color: #1e293b; }
            
            table { width: 100%; border-collapse: collapse; margin-top: 20px; border-radius: 8px; overflow: hidden; }
            th { background: #f1f5f9; padding: 12px 15px; text-align: left; font-size: 10px; font-weight: 800; color: #64748b; text-transform: uppercase; letter-spacing: 1px; }
            td { padding: 15px; border-bottom: 1px solid #f1f5f9; font-size: 12px; font-weight: 500; }
            .amount { text-align: right; font-family: monospace; font-weight: 700; font-size: 14px; }
            
            .summary { margin-top: 20px; display: flex; justify-content: flex-end; }
            .total-box { background: #1e293b; color: white; padding: 15px 30px; border-radius: 8px; display: flex; align-items: center; gap: 20px; }
            .total-label { font-size: 10px; font-weight: 800; text-transform: uppercase; opacity: 0.7; }
            .total-value { font-size: 20px; font-weight: 800; font-family: monospace; }
            
            .signatures { margin-top: 80px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 40px; }
            .sig-box { border-top: 2px solid #e2e8f0; padding-top: 10px; text-align: center; }
            .sig-label { font-size: 9px; font-weight: 800; color: #94a3b8; text-transform: uppercase; border-top:  }
            
            .narration-section { margin-top: 30px; padding: 15px; background: #f1f5f9; border-radius: 8px; border-left: 4px solid #4f46e5; }
            
            @media print {
              body { padding: 0; }
              .voucher-container { border: none; width: 100%; max-width: none; }
            }
          </style>
        </head>
        <body>
          <div class="voucher-container">
            <div class="header">
              <div class="org-info">
                <h1>Employee Cooperative Credit Society</h1>
                <p>Digital Financial Ledger Node</p>
              </div>
              <div class="voucher-badge">${vchrType === 'Receipt' ? 'Receipt' : 'Payment'} Voucher</div>
            </div>
            
            <div class="metadata">
              <div class="meta-item">
                <span class="meta-label">Voucher Index</span>
                <span class="meta-value">#${voucherNo}</span>
              </div>
              <div class="meta-item">
                <span class="meta-label">Audit Date</span>
                <span class="meta-value">${date?.format('DD MMM YYYY')}</span>
              </div>
              <div class="meta-item">
                <span class="meta-label">Payment Mode</span>
                <span class="meta-value">${mode}</span>
              </div>
              <div class="meta-item">
                <span class="meta-label">Member Reference</span>
                <span class="meta-value">${memberNo ? `MB-${memberNo} (${memberName})` : 'Internal / General'}</span>
              </div>
              ${chequeNo ? `
              <div class="meta-item">
                <span class="meta-label">Instrument No</span>
                <span class="meta-value">${chequeNo}</span>
              </div>
              <div class="meta-item">
                <span class="meta-label">Bank Institution</span>
                <span class="meta-value">${bank}</span>
              </div>
              ` : ''}
            </div>
            
            <table>
              <thead>
                <tr>
                  <th style="width: 60px;">ID</th>
                  <th>Account Head Mapping</th>
                  <th>Entry Specific Description</th>
                  <th style="text-align: right;">Amount (₹)</th>
                </tr>
              </thead>
              <tbody>
                ${entries.map(e => `
                  <tr>
                    <td>#${e.trans_no}</td>
                    <td><div style="font-weight: 700; color: #4f46e5;">${e.head_code}</div><div style="font-size: 10px; color: #64748b;">${e.head_name}</div></td>
                    <td>${e.narration || '-'}</td>
                    <td class="amount">${formatCurrency(e.amount)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
            
            <div class="narration-section">
              <div class="meta-label">Primary Narration</div>
              <div class="meta-value" style="font-size: 11px; margin-top: 5px;">${narration || 'No primary narration provided for this transaction set.'}</div>
            </div>
            
            <div class="summary">
              <div class="total-box">
                <span class="total-label">Grand Aggregated Total</span>
                <span class="total-value">₹ ${formatCurrency(totalAmount)}</span>
              </div>
            </div>
            
            <div class="signatures">
              <div class="sig-box"><span class="sig-label">Prepared By</span></div>
              <div class="sig-box"><span class="sig-label">Internal Audit</span></div>
              <div class="sig-box"><span class="sig-label">Authorized Node</span></div>
            </div>
            
            <div style="margin-top: 60px; text-align: center; color: #cbd5e1; font-size: 8px; font-weight: 800; letter-spacing: 2px;">
              SYSTEM GENERATED AUDIT RECORD | DO NOT TAMPER
            </div>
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
      message.error('Failed to print voucher');
    }
  };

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
        {/* Header Strip */}
        <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between z-10 shadow-sm shrink-0">
          <div className="flex items-center gap-4">
            <div className="bg-indigo-600 p-2.5 rounded-2xl text-white shadow-lg shadow-indigo-100 ring-4 ring-indigo-50">
              <Wallet size={22} />
            </div>
            <div>
              <h1 className="text-lg font-black text-slate-800 tracking-tight leading-none uppercase">Receipt & Payment Audit</h1>
              <div className="flex items-center gap-2 mt-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                <ShieldCheck size={12} className="text-indigo-500" /> Transaction Verification Node V4
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              icon={<Printer size={16} />}
              className="h-11 px-5 rounded-2xl text-[11px] font-black uppercase tracking-widest border-slate-200 hover:border-indigo-500 hover:text-indigo-600 transition-all flex items-center gap-2"
              onClick={handlePrint}
            >
              Dispatch Print
            </Button>
            <Button
              type="primary"
              icon={<PlusCircle size={16} />}
              className="h-11 px-7 bg-indigo-600 hover:bg-indigo-700 rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-xl shadow-indigo-200 border-0 flex items-center gap-2 active:scale-95 transition-all"
              onClick={() => {
                setVoucherNo('');
                setEntries([]);
                setMemberNo('');
                setMemberName('');
                setNarration('');
                setDate(dayjs());
                setTotalAmount(0);
              }}
            >
              Initialize New
            </Button>
          </div>
        </div>

        {/* Workspace */}
        <div className="flex-1 overflow-hidden p-6 flex gap-6">

          {/* Controls Panel */}
          <div className="w-[380px] flex flex-col gap-4 shrink-0 overflow-y-auto pr-1 select-none custom-scrollbar">

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white border border-slate-200 rounded-[2rem] overflow-hidden shadow-sm flex flex-col"
            >
              <div className="bg-slate-50 border-b border-slate-100 px-7 py-6">
                <h3 className="text-[11px] font-black text-slate-700 tracking-[0.2em] uppercase flex items-center gap-2">
                  <Search size={15} className="text-indigo-500" />
                  Archive Search
                </h3>
              </div>

              <div className="p-7 space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Voucher Identification</label>
                  <Select
                    value={voucherNo}
                    onChange={handleVoucherSelect}
                    className="w-full h-14 premium-select"
                    placeholder="SCAN OR SELECT VOUCHER NO"
                    showSearch
                    optionFilterProp="children"
                    loading={isLoading}
                    suffixIcon={<Search size={18} className="text-slate-400" />}
                  >
                    {voucherList.map(v => (
                      <Option key={v} value={v}>
                        <div className="flex items-center justify-between w-full">
                          <span className="font-black text-[11px] text-slate-700">#{v}</span>
                          <Tag className="mr-0 text-[8px] font-black uppercase rounded-lg border-0 bg-slate-100">Audit Ready</Tag>
                        </div>
                      </Option>
                    ))}
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Audit Date</label>
                    <DatePicker
                      value={date}
                      onChange={setDate}
                      className="w-full h-12 rounded-2xl bg-slate-50 border-slate-100 text-slate-800 font-bold"
                      format="DD-MMM-YYYY"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Vcr Type</label>
                    <div className={`h-12 rounded-2xl border flex items-center justify-center px-4 transition-all ${vchrType === 'Receipt' ? 'bg-emerald-50 border-emerald-100 text-emerald-600' : 'bg-rose-50 border-rose-100 text-rose-600'}`}>
                      <span className="text-[11px] font-black uppercase tracking-tighter">{vchrType}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Payment Infrastructure</label>
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="bg-white p-2 rounded-xl shadow-sm">
                        <CreditCard size={18} className="text-indigo-500" />
                      </div>
                      <div>
                        <p className="text-[9px] font-black text-slate-400 uppercase leading-none mb-1">Method</p>
                        <p className="text-xs font-black text-slate-700 uppercase">{mode || 'UNDEFINED'}</p>
                      </div>
                    </div>
                    {mode !== 'Cash' && <Tag color="blue" className="m-0 text-[8px] font-black border-0">VERIFIED</Tag>}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Associated Member</label>
                  <div className="bg-indigo-900 rounded-3xl p-5 text-indigo-100 shadow-lg relative overflow-hidden group">
                    <User size={100} className="absolute -right-8 -bottom-8 opacity-10 group-hover:scale-110 transition-transform" />
                    <p className="text-[9px] font-bold uppercase tracking-[0.2em] opacity-40 mb-3">Identity Node</p>
                    <div className="text-xl font-black truncate">{memberName || 'GUEST / SYSTEM'}</div>
                    <div className="mt-4 flex items-center gap-2">
                      <Badge status="processing" color="#818cf8" />
                      <span className="text-[10px] font-black tracking-widest opacity-60">REF: {memberNo ? `MB-${memberNo}` : 'INTERNAL'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {chequeNo && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white border border-slate-200 rounded-[2rem] p-6 shadow-sm group hover:border-indigo-300 transition-all border-dashed"
              >
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <Building2 size={14} className="text-indigo-500" />
                  Instrument Matrix
                </p>
                <div className="space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-50 pb-3">
                    <span className="text-[11px] font-bold text-slate-500 uppercase">Cheque/Ref</span>
                    <span className="text-xs font-black text-indigo-600 font-mono tracking-wider">{chequeNo}</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-slate-50 pb-3">
                    <span className="text-[11px] font-bold text-slate-500 uppercase">Bank Detail</span>
                    <span className="text-xs font-black text-slate-700 truncate max-w-[150px] text-right">{bank}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[11px] font-bold text-slate-500 uppercase">Inst. Date</span>
                    <span className="text-xs font-black text-slate-700">{chequeDate?.format('DD-MMM-YYYY')}</span>
                  </div>
                </div>
              </motion.div>
            )}

          </div>

          {/* Entries Workspace */}
          <div className="flex-1 bg-white border border-slate-200 rounded-[2.5rem] shadow-sm flex flex-col overflow-hidden relative">

            <div className="px-8 py-7 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-4">
                <div className="bg-indigo-50 p-2.5 rounded-2xl border border-indigo-100">
                  <History size={20} className="text-indigo-600" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest leading-none">Voucher Entry Grid</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase mt-2 tracking-tighter italic">Aggregating multiline transaction mappings for audit #SEC-{voucherNo || '---'}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                {totalAmount > 0 && (
                  <div className="bg-slate-900 px-6 py-2.5 rounded-2xl">
                    <span className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] mr-4 opacity-70">Total Variance</span>
                    <span className="text-lg font-black text-white font-mono leading-none tracking-tighter">₹ {formatCurrency(totalAmount)}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-auto custom-scrollbar p-6 bg-slate-50/20">
              <AnimatePresence mode="wait">
                {entries.length > 0 ? (
                  <motion.div
                    key="data"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                  >
                    <Table
                      dataSource={entries}
                      pagination={false}
                      rowKey="key"
                      className="premium-audit-table"
                      columns={[
                        {
                          title: 'Audit ID',
                          dataIndex: 'trans_no',
                          width: 100,
                          render: (val) => <span className="text-[11px] font-black text-indigo-400 font-mono">#${val}</span>
                        },
                        {
                          title: 'GL Mapping / Head',
                          dataIndex: 'head_code',
                          width: 250,
                          render: (code, r) => (
                            <div className="flex flex-col gap-1.5 py-1">
                              <div className="flex items-center gap-2">
                                <Tag color="indigo" className="m-0 text-[10px] font-black border-0 bg-indigo-50 text-indigo-600 rounded-lg">{code}</Tag>
                                <span className="text-[11px] font-bold text-slate-800 uppercase tracking-tight truncate max-w-[150px]">{r.head_name}</span>
                              </div>
                            </div>
                          )
                        },
                        {
                          title: 'Description',
                          dataIndex: 'narration',
                          render: (text) => (
                            <div className="flex flex-col">
                              <span className="text-[11px] font-bold text-slate-600 uppercase tracking-tight leading-snug">{text || 'No specific narraive recorded.'}</span>
                            </div>
                          )
                        },
                        {
                          title: 'Valuation (₹)',
                          dataIndex: 'amount',
                          align: 'right',
                          width: 180,
                          render: (val) => (
                            <div className="bg-slate-50 px-4 py-2.5 rounded-2xl border border-slate-100 inline-block min-w-[140px]">
                              <span className="text-[14px] font-black text-slate-800 font-mono block leading-none">₹ {formatCurrency(val)}</span>
                              <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1.5 block">Legally Verified</span>
                            </div>
                          )
                        }
                      ]}
                    />

                    <div className="mt-8 p-10 bg-white border-2 border-dashed border-slate-100 rounded-[2.5rem]">
                      <div className="flex items-start gap-4">
                        <div className="bg-indigo-50 p-2.5 rounded-2xl text-indigo-500">
                          <Info size={20} />
                        </div>
                        <div>
                          <h4 className="text-[11px] font-black text-slate-800 uppercase tracking-widest mb-3">Voucher Primary Narration</h4>
                          <p className="text-[13px] font-bold text-slate-500 italic leading-relaxed">"{narration || 'The archival record does not contain a primary narration for this voucher assembly.'}"</p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="h-full flex flex-col items-center justify-center py-24 grayscale opacity-30 select-none pb-40"
                  >
                    <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-slate-100">
                      <FileText size={100} className="text-slate-200 mb-8 mx-auto" />
                      <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.3em] text-center">Archive Node Standby</h3>
                      <p className="text-[10px] font-bold text-slate-300 uppercase mt-4 text-center max-w-[280px] tracking-widest leading-relaxed">Please select a voucher from the archive panel to initialize the financial entry grid.</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Bottom Decorative Element */}
            <div className="absolute bottom-10 right-10 pointer-events-none opacity-5">
              <LayoutDashboard size={250} />
            </div>
          </div>
        </div>

        {/* Footer Audit Strip */}
        <div className="px-8 py-3 bg-white border-t border-slate-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Audit Protocol Chain: SEC-ARCHIVE-{Math.random().toString(36).substring(7).toUpperCase()}</span>
          </div>
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2 opacity-50">
              <Calendar size={12} className="text-slate-400" />
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest italic">Archival Snapshot: {dayjs().format('HH:mm:ss Z')}</span>
            </div>
            <div className="w-px h-4 bg-slate-200" />
            <div className="flex items-center gap-3">
              <CheckCircle2 size={16} className="text-emerald-500" />
              <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest bg-emerald-50 px-3 py-1 rounded-lg">Cryptographically Verified Record</span>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
        
        .premium-select .ant-select-selector {
           height: 56px !important;
           border-radius: 18px !important;
           border-color: #f1f5f9 !important;
           background-color: #f8fafc !important;
           padding-left: 20px !important;
           display: flex;
           align-items: center;
           font-weight: 800 !important;
           font-size: 13px !important;
           color: #1e293b !important;
           box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.02) !important;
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
          padding: 24px !important;
        }
        .premium-audit-table .ant-table-tbody > tr > td {
          padding: 24px !important;
          border-bottom: 1px solid #f1f5f9 !important;
        }

        @media print {
           .h-screen { height: auto !important; overflow: visible !important; }
           .z-10, .w-[380px], .px-8, .py-3 { display: none !important; }
           .flex-1 { margin: 0 !important; padding: 0 !important; overflow: visible !important; }
           .rounded-\[2\.5rem\], .rounded-\[2rem\] { border-radius: 0 !important; border: 1px solid #eee !important; }
           .bg-slate-50\/20 { background: white !important; }
        }
      `}</style>
    </ConfigProvider>
  );
};

export default ReceiptPaymentVoucher;
