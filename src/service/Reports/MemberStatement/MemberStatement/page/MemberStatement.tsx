import React, { useState, useCallback, useMemo } from 'react';
import {
  FileText,
  Search,
  Printer,
  FileDown,
  User,
  RotateCcw,
  ShieldCheck,
  BookOpen,
  Calendar
} from 'lucide-react';
import { ConfigProvider, Button, DatePicker, Spin, Radio } from 'antd';
import { apiService } from '../../../../../services/api';
import dayjs, { Dayjs } from 'dayjs';
import MemberLookupInput from '../../../../../components/shared/MemberLookup/MemberLookupInput';

const showDialog = async (type: 'info' | 'warning' | 'error', title: string, detail: string): Promise<void> => {
  if ((window as any).electronAPI?.showMessageBox) {
    await (window as any).electronAPI.showMessageBox({ type, title: 'electron-react-ts', message: title, detail, buttons: ['OK'], defaultId: 0 });
  }
};

interface TransactionItem {
  key: string;
  date: string;
  headCode: string;
  headName: string;
  voucherNo: string;
  narration: string;
  withdrawal: number;
  deposit: number;
}

interface SummaryItem {
  headCode: string;
  headName: string;
  balance: number;
}

interface MemberStatementData {
  transactions: TransactionItem[];
  summary: SummaryItem[];
  memberName?: string;
}

const MemberStatement: React.FC = () => {
  const [accountNumber, setAccountNumber] = useState<string>('');
  const [memberName, setMemberName] = useState<string>('');
  const [asOnDate, setAsOnDate] = useState<Dayjs>(dayjs('2020-03-31'));
  const [outputType, setOutputType] = useState<string>('screen');
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState<TransactionItem[]>([]);
  const [summaryData, setSummaryData] = useState<SummaryItem[]>([]);

  const [societyInfo] = useState({
    name: 'EMP ESPAT EMPLOYEES CO-OP CREDIT SOCIETY LTD.',
    address: 'Sector 27A, Nigdi, Pradhikaran, Pune - 411044'
  });

  const handleReset = useCallback(() => {
    setAccountNumber('');
    setMemberName('');
    setAsOnDate(dayjs('2020-03-31'));
    setReportData([]);
    setSummaryData([]);
    setOutputType('screen');
  }, []);

  const handleGenerate = useCallback(async () => {
    if (!accountNumber) {
      await showDialog('error', 'Error', 'Please enter Member Number');
      return;
    }

    setLoading(true);
    try {
      const response = await apiService.getMemberStatement({
        memberNo: accountNumber,
        fromDate: dayjs('2000-01-01').toISOString(),
        toDate: asOnDate.toISOString()
      });

      const data = response.success ? response.data : (response.data || response);

      if (data) {
        setReportData(data.transactions || []);
        setSummaryData(data.summary || []);
        if (data.memberName) setMemberName(data.memberName);

        if ((data.transactions?.length || 0) > 0 || (data.summary?.length || 0) > 0) {
          await showDialog('info', 'Success', 'Statement generated');
        } else {
          await showDialog('info', 'Info', 'No records found');
        }
      }
    } catch (error) {
      console.error('Error:', error);
      await showDialog('error', 'Error', 'Failed to generate statement');
    } finally {
      setLoading(false);
    }
  }, [accountNumber, asOnDate]);

  const formatCurrency = useCallback((amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  }, []);

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  const handleExportCSV = useCallback(async () => {
    if (!summaryData || summaryData.length === 0) {
      await showDialog('warning', 'Warning', 'No data to export');
      return;
    }

    const headers = ['Account Type', 'Balance'];
    const rows = summaryData.map(item => [
      item.headName,
      item.balance.toFixed(2)
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `MemberStatement_${accountNumber}_${dayjs().format('YYYYMMDD')}.csv`;
    link.click();
    await showDialog('info', 'Success', 'CSV exported');
  }, [summaryData, accountNumber]);

  const totals = useMemo(() => {
    const receipts = summaryData.filter(s => s.balance > 0).reduce((acc, s) => acc + s.balance, 0);
    const payments = summaryData.filter(s => s.balance < 0).reduce((acc, s) => acc + Math.abs(s.balance), 0);
    return { receipts, payments };
  }, [summaryData]);

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#f59e0b',
          borderRadius: 6,
          fontSize: 12,
        },
      }}
    >
      <style>{`
        @media print {
          @page { size: portrait; margin: 10mm; }
          body { background: white !important; }
          .no-print { display: none !important; }
          .print-show { display: block !important; }
        }
        .print-show { display: none; }
        
        .legacy-statement {
          font-family: 'Courier New', monospace;
          font-size: 10px;
          line-height: 1.4;
          background: #fffbeb;
          padding: 16px;
          border: 2px solid #f59e0b;
        }
        .legacy-statement .header {
          text-align: center;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 2px;
          margin-bottom: 12px;
          color: #78350f;
        }
        .legacy-statement .member-info {
          margin-bottom: 12px;
          font-weight: 700;
          color: #92400e;
        }
        .legacy-statement .notice {
          margin: 12px 0;
          padding: 8px;
          background: white;
          border: 1px dashed #fbbf24;
          font-size: 9px;
          color: #78350f;
        }
        .legacy-statement .divider {
          border-top: 1px dashed #d97706;
          margin: 8px 0;
        }
        .legacy-statement .section-header {
          display: flex;
          justify-content: space-between;
          font-weight: 800;
          padding: 4px 0;
          border-bottom: 1px solid #d97706;
          margin-bottom: 4px;
          color: #78350f;
        }
        .legacy-statement .item-row {
          display: flex;
          justify-content: space-between;
          padding: 2px 0;
          color: #92400e;
        }
        .legacy-statement .item-row:hover {
          background: white;
        }
        .legacy-statement .item-name {
          flex: 1;
          font-weight: 600;
        }
        .legacy-statement .item-value {
          width: 120px;
          text-align: right;
          font-weight: 700;
        }
        .legacy-statement .total-row {
          display: flex;
          justify-content: space-between;
          padding: 6px 0;
          margin-top: 4px;
          border-top: 2px solid #d97706;
          font-weight: 900;
          font-size: 11px;
          color: #78350f;
        }
        
        .custom-scrollbar-amber::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        .custom-scrollbar-amber::-webkit-scrollbar-track {
          background: #f8fafc;
          border-radius: 3px;
        }
        .custom-scrollbar-amber::-webkit-scrollbar-thumb {
          background: #fbbf24;
          border-radius: 3px;
        }
        .custom-scrollbar-amber::-webkit-scrollbar-thumb:hover {
          background: #f59e0b;
        }
      `}</style>

      <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 via-amber-50/20 to-slate-50 font-sans overflow-hidden">
        {/* Ultra-Compact Header */}
        <div className="bg-white/90 backdrop-blur-sm border-b border-slate-200/60 px-3 py-1.5 flex items-center justify-between z-10 shadow-sm shrink-0 no-print">
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-br from-amber-600 to-amber-700 p-1.5 rounded-lg text-white shadow-md">
              <BookOpen size={14} />
            </div>
            <div>
              <h1 className="text-xs font-black text-slate-800 tracking-tight leading-none">Member Statement</h1>
              <div className="flex items-center gap-1 mt-0.5 text-[8px] font-bold text-slate-400 uppercase tracking-wider leading-none">
                <ShieldCheck size={8} className="text-amber-500" /> Account Summary
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              icon={<RotateCcw size={11} />}
              size="small"
              className="h-7 px-2 rounded-lg text-[9px] font-bold uppercase tracking-wide border-slate-200 hover:border-amber-500 hover:text-amber-600"
              onClick={handleReset}
            >
              Reset
            </Button>
            <Button
              icon={<Printer size={11} />}
              size="small"
              className="h-7 px-2 rounded-lg text-[9px] font-bold uppercase tracking-wide border-slate-200 hover:border-amber-500 hover:text-amber-600"
              onClick={handlePrint}
              disabled={summaryData.length === 0}
            >
              Print
            </Button>
            <Button
              type="primary"
              icon={<FileDown size={11} />}
              size="small"
              className="h-7 px-3 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 rounded-lg text-[9px] font-bold uppercase tracking-wide shadow-md"
              onClick={handleExportCSV}
              disabled={summaryData.length === 0}
            >
              CSV
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-hidden p-2 flex gap-2">

          {/* LEFT SIDEBAR: Ultra-Compact Filters (260px) */}
          <div className="w-[260px] flex flex-col gap-2 shrink-0 no-print overflow-y-auto custom-scrollbar-amber">

            {/* Member */}
            <div className="bg-white/95 backdrop-blur-sm border border-amber-200/60 rounded-lg overflow-hidden shadow-sm">
              <div className="bg-gradient-to-r from-amber-600 to-amber-700 px-2 py-1 flex items-center gap-1">
                <User size={10} className="text-white" />
                <h3 className="text-[9px] font-black text-white tracking-wide uppercase">Member</h3>
              </div>
              <div className="p-2 space-y-1.5">
                <div>
                  <label className="text-[8px] font-bold text-slate-600 uppercase tracking-tight block mb-0.5">Member No</label>
                  <MemberLookupInput
                    value={accountNumber}
                    onChange={setAccountNumber}
                    placeholder="Member"
                    showLookupButton={true}
                    autoSearch={true}
                    size="small"
                  />
                </div>
                {memberName && (
                  <div className="text-[9px] font-bold text-amber-700 bg-amber-50 px-2 py-1 rounded">
                    {memberName}
                  </div>
                )}
              </div>
            </div>

            {/* As On Date */}
            <div className="bg-white/95 backdrop-blur-sm border border-amber-200/60 rounded-lg overflow-hidden shadow-sm">
              <div className="bg-gradient-to-r from-amber-600 to-amber-700 px-2 py-1 flex items-center gap-1">
                <Calendar size={10} className="text-white" />
                <h3 className="text-[9px] font-black text-white tracking-wide uppercase">As On Date</h3>
              </div>
              <div className="p-2">
                <label className="text-[8px] font-bold text-slate-600 uppercase tracking-tight block mb-0.5">Date</label>
                <DatePicker
                  className="w-full h-7 text-[10px] font-semibold"
                  value={asOnDate}
                  onChange={v => v && setAsOnDate(v)}
                  format="DD-MMM-YY"
                />
              </div>
            </div>

            {/* Options */}
            <div className="bg-white/95 backdrop-blur-sm border border-amber-200/60 rounded-lg overflow-hidden shadow-sm">
              <div className="bg-gradient-to-r from-amber-600 to-amber-700 px-2 py-1 flex items-center gap-1">
                <FileText size={10} className="text-white" />
                <h3 className="text-[9px] font-black text-white tracking-wide uppercase">Output</h3>
              </div>
              <div className="p-2 space-y-1.5">
                <div>
                  <label className="text-[8px] font-bold text-slate-600 uppercase tracking-tight block mb-0.5">Type</label>
                  <Radio.Group
                    size="small"
                    value={outputType}
                    onChange={e => setOutputType(e.target.value)}
                    className="w-full"
                  >
                    <Radio.Button value="screen" className="w-1/2 text-center text-[9px] font-bold">SCR</Radio.Button>
                    <Radio.Button value="printer" className="w-1/2 text-center text-[9px] font-bold">PTR</Radio.Button>
                  </Radio.Group>
                </div>
                <Button
                  type="primary"
                  block
                  size="small"
                  icon={<Search size={11} />}
                  onClick={handleGenerate}
                  loading={loading}
                  className="h-8 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 font-black uppercase tracking-wider text-[9px] mt-1 shadow-lg"
                >
                  Generate
                </Button>
              </div>
            </div>
          </div>

          {/* RIGHT PANEL: Report */}
          <div className="flex-1 bg-white/95 backdrop-blur-sm border border-amber-200/60 rounded-lg shadow-sm flex flex-col overflow-hidden">
            <div className="bg-gradient-to-r from-amber-600 to-amber-700 px-3 py-1.5 flex items-center justify-between shrink-0 no-print">
              <div className="flex items-center gap-1.5">
                <div className="bg-white/20 p-1 rounded-md shadow-sm">
                  <FileText size={12} className="text-white" />
                </div>
                <div>
                  <h3 className="text-[10px] font-black text-white uppercase tracking-wide leading-none">Member Statement</h3>
                  <p className="text-[8px] font-bold text-amber-200 uppercase mt-0.5 tracking-tight leading-none">
                    As On {asOnDate.format('DD-MMM-YY')}
                  </p>
                </div>
              </div>
              <div className="text-[9px] font-black text-white bg-white/20 px-2 py-0.5 rounded">
                Total Pages: 1
              </div>
            </div>

            <div className="flex-1 overflow-auto p-2 custom-scrollbar-amber bg-gradient-to-br from-white to-amber-50/10">
              <Spin spinning={loading} tip="Loading..." size="small">
                {summaryData && summaryData.length > 0 ? (
                  <div className="legacy-statement">
                    {/* Header */}
                    <div className="header">
                      MEMBER STATEMENT
                    </div>

                    {/* Member Info */}
                    <div className="member-info">
                      Mr./Smt. {memberName || accountNumber}
                    </div>

                    {/* Notice */}
                    <div className="notice">
                      This is to Inform You that Your Account Details As On Date {asOnDate.format('DD-MMM-YYYY')}
                      <br />
                      are as Under. Please return receipt copy after signing it.
                    </div>

                    <div className="divider"></div>

                    {/* Receipt Section */}
                    <div className="section-header">
                      <span>Receipt</span>
                      <span>Payment</span>
                    </div>

                    <div className="divider"></div>

                    {/* Items */}
                    {summaryData.map((item, idx) => (
                      <div key={idx} className="item-row">
                        <span className="item-name">{item.headName}</span>
                        <span className="item-value">{formatCurrency(Math.abs(item.balance))}</span>
                      </div>
                    ))}

                    <div className="divider"></div>

                    {/* Totals */}
                    <div className="total-row">
                      <span>Total</span>
                      <span>{formatCurrency(totals.receipts)}</span>
                    </div>

                    <div className="divider"></div>

                    {/* Print Footer */}
                    <div className="print-show mt-3 text-[8px] text-center">
                      Generated: {dayjs().format('DD-MMM-YYYY HH:mm')}
                    </div>
                  </div>
                ) : (
                  <div className="py-32 text-center">
                    <div className="w-20 h-20 bg-amber-50 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-inner">
                      <FileText className="text-4xl text-amber-200" />
                    </div>
                    <h4 className="text-slate-400 font-black text-xs uppercase tracking-wider">No Data</h4>
                    <p className="text-slate-300 text-[10px] mt-1 font-semibold">Enter member and generate</p>
                  </div>
                )}
              </Spin>
            </div>
          </div>
        </div>
      </div>
    </ConfigProvider>
  );
};

export default MemberStatement;
