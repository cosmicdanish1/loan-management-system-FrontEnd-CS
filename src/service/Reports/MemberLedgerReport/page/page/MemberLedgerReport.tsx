import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  FileText,
  Search,
  Printer,
  FileDown,
  User,
  RotateCcw,
  ShieldCheck,
  BookOpen,
  Calendar,
  List
} from 'lucide-react';
import { ConfigProvider, Button, DatePicker, Spin, Radio, Select } from 'antd';
import { apiService } from '../../../../../services/api';
import dayjs, { Dayjs } from 'dayjs';
import MemberLookupInput from '../../../../../components/shared/MemberLookup/MemberLookupInput';

const showDialog = async (type: 'info' | 'warning' | 'error', title: string, detail: string): Promise<void> => {
  if ((window as any).electronAPI?.showMessageBox) {
    await (window as any).electronAPI.showMessageBox({ type, title: 'electron-react-ts', message: title, detail, buttons: ['OK'], defaultId: 0 });
  }
};

interface MemberLedgerEntry {
  transDate: string;
  transType: 'DR' | 'CR';
  code: string;
  transAmt: string;
  narration: string;
  voucherNo: string;
  runningBalance: string;
}

interface HeadMaster {
  code: string;
  headName: string;
}

const MemberLedgerReport: React.FC = () => {
  const [headCode, setHeadCode] = useState<string>('');
  const [memberNumber, setMemberNumber] = useState<string>('');
  const [memberName, setMemberName] = useState<string>('');
  const [fromDate, setFromDate] = useState<Dayjs | null>(dayjs('2024-01-01'));
  const [toDate, setToDate] = useState<Dayjs | null>(dayjs('2024-01-31'));
  const [outputType, setOutputType] = useState<string>('screen');

  const [headMasters, setHeadMasters] = useState<HeadMaster[]>([]);
  const [ledgerData, setLedgerData] = useState<MemberLedgerEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingHeads, setIsLoadingHeads] = useState(false);

  useEffect(() => {
    loadHeadMasters();
  }, []);

  const loadHeadMasters = useCallback(async () => {
    setIsLoadingHeads(true);
    try {
      const response = await apiService.getHeadMasters();
      if (response.success && response.data) {
        let actualData = response.data;
        if (actualData.data) actualData = actualData.data;
        if (Array.isArray(actualData)) {
          setHeadMasters(actualData);
        }
      }
    } catch (error) {
      await showDialog('error', 'Load Failed', 'Failed to load account heads');
    } finally {
      setIsLoadingHeads(false);
    }
  }, []);

  const generateReport = useCallback(async () => {
    if (!headCode || !memberNumber.trim() || !fromDate || !toDate) {
      await showDialog('warning', 'Validation', 'Please fill all fields — Member No, Head Code, From Date, To Date');
      return;
    }

    setIsLoading(true);
    try {
      const response = await apiService.getMemberLedger(
        memberNumber.trim(),
        fromDate.format('YYYY-MM-DD'),
        toDate.format('YYYY-MM-DD'),
        headCode
      );

      if (response.success && response.data) {
        const rows = Array.isArray(response.data) ? response.data : [];
        setLedgerData(rows);
        if (rows.length === 0) await showDialog('info', 'No Data', 'No transactions found for the selected period');
      } else {
        setLedgerData([]);
        await showDialog('error', 'Load Failed', response.message || 'Failed to load ledger data');
      }
    } catch (error) {
      await showDialog('error', 'Error', 'An error occurred while fetching ledger');
      setLedgerData([]);
    } finally {
      setIsLoading(false);
    }
  }, [headCode, memberNumber, fromDate, toDate]);

  const handleReset = useCallback(() => {
    setHeadCode('');
    setMemberNumber('');
    setMemberName('');
    setFromDate(dayjs('2024-01-01'));
    setToDate(dayjs('2024-01-31'));
    setLedgerData([]);
    setOutputType('screen');
  }, []);

  const formatCurrency = useCallback((amount: number | string) => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(num);
  }, []);

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  const handleExportCSV = useCallback(async () => {
    if (!ledgerData || ledgerData.length === 0) {
      await showDialog('warning', 'No Data', 'No data to export');
      return;
    }

    const headers = ['Date', 'Voucher', 'Code', 'Narration', 'Debit', 'Credit', 'Balance'];
    const rows = ledgerData.map(entry => [
      dayjs(entry.transDate).format('DD-MMM-YYYY'),
      entry.voucherNo || '',
      entry.code || '',
      entry.narration || '',
      entry.transType === 'DR' ? entry.transAmt : '0.00',
      entry.transType === 'CR' ? entry.transAmt : '0.00',
      entry.runningBalance
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => String(cell).replace(/"/g, '""')).map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `MemberLedger_${memberNumber}_${dayjs().format('YYYYMMDD')}.csv`;
    link.click();
    await showDialog('info', 'Exported', 'CSV exported successfully');
  }, [ledgerData, memberNumber]);

  const summary = useMemo(() => {
    if (!ledgerData || ledgerData.length === 0) {
      return { totalDebit: 0, totalCredit: 0, openingBalance: 0, closingBalance: 0 };
    }

    let totalDebit = 0;
    let totalCredit = 0;

    ledgerData.forEach(entry => {
      const amt = parseFloat(entry.transAmt) || 0;
      if (entry.transType === 'DR') {
        totalDebit += amt;
      } else if (entry.transType === 'CR') {
        totalCredit += amt;
      }
    });

    const openingBalance = 0;
    const closingBalance = ledgerData.length > 0 ? parseFloat(ledgerData[ledgerData.length - 1].runningBalance) : 0;

    return { totalDebit, totalCredit, openingBalance, closingBalance };
  }, [ledgerData]);

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#0891b2',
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
        
        .legacy-table-cyan {
          width: 100%;
          border-collapse: collapse;
          font-family: 'Courier New', monospace;
          font-size: 9px;
        }
        .legacy-table-cyan th {
          background: linear-gradient(135deg, #0891b2 0%, #0e7490 100%);
          color: white;
          font-weight: 800;
          text-align: left;
          padding: 4px 6px;
          border: 1px solid #0e7490;
          text-transform: uppercase;
          font-size: 8px;
          letter-spacing: 0.8px;
        }
        .legacy-table-cyan td {
          padding: 3px 6px;
          border: 1px dashed #cffafe;
          background: white;
          font-size: 9px;
        }
        .legacy-table-cyan tbody tr:hover {
          background: #ecfeff !important;
        }
        .legacy-table-cyan .summary-row {
          background: linear-gradient(135deg, #67e8f9 0%, #22d3ee 100%) !important;
          font-weight: 800;
          color: #164e63;
          border: 2px solid #0891b2 !important;
        }
        .legacy-table-cyan .amount-debit {
          color: #dc2626;
          font-weight: 700;
        }
        .legacy-table-cyan .amount-credit {
          color: #059669;
          font-weight: 700;
        }
        .legacy-table-cyan .balance {
          color: #0891b2;
          font-weight: 800;
        }
        
        .custom-scrollbar-cyan::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        .custom-scrollbar-cyan::-webkit-scrollbar-track {
          background: #f8fafc;
          border-radius: 3px;
        }
        .custom-scrollbar-cyan::-webkit-scrollbar-thumb {
          background: #67e8f9;
          border-radius: 3px;
        }
        .custom-scrollbar-cyan::-webkit-scrollbar-thumb:hover {
          background: #22d3ee;
        }
      `}</style>

      <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 via-cyan-50/20 to-slate-50 font-sans overflow-hidden">
        {/* Ultra-Compact Header */}
        <div className="bg-white/90 backdrop-blur-sm border-b border-slate-200/60 px-3 py-1.5 flex items-center justify-between z-10 shadow-sm shrink-0 no-print">
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-br from-cyan-600 to-cyan-700 p-1.5 rounded-lg text-white shadow-md">
              <BookOpen size={14} />
            </div>
            <div>
              <h1 className="text-xs font-black text-slate-800 tracking-tight leading-none">Member Ledger</h1>
              <div className="flex items-center gap-1 mt-0.5 text-[8px] font-bold text-slate-400 uppercase tracking-wider leading-none">
                <ShieldCheck size={8} className="text-cyan-500" /> Transaction History
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              icon={<RotateCcw size={11} />}
              size="small"
              className="h-7 px-2 rounded-lg text-[9px] font-bold uppercase tracking-wide border-slate-200 hover:border-cyan-500 hover:text-cyan-600"
              onClick={handleReset}
            >
              Reset
            </Button>
            <Button
              icon={<Printer size={11} />}
              size="small"
              className="h-7 px-2 rounded-lg text-[9px] font-bold uppercase tracking-wide border-slate-200 hover:border-cyan-500 hover:text-cyan-600"
              onClick={handlePrint}
              disabled={ledgerData.length === 0}
            >
              Print
            </Button>
            <Button
              type="primary"
              icon={<FileDown size={11} />}
              size="small"
              className="h-7 px-3 bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800 rounded-lg text-[9px] font-bold uppercase tracking-wide shadow-md"
              onClick={handleExportCSV}
              disabled={ledgerData.length === 0}
            >
              CSV
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-hidden p-2 flex gap-2">

          {/* LEFT SIDEBAR: Ultra-Compact Filters (260px) */}
          <div className="w-[260px] flex flex-col gap-2 shrink-0 no-print overflow-y-auto custom-scrollbar-cyan">

            {/* Member */}
            <div className="bg-white/95 backdrop-blur-sm border border-cyan-200/60 rounded-lg overflow-hidden shadow-sm">
              <div className="bg-gradient-to-r from-cyan-600 to-cyan-700 px-2 py-1 flex items-center gap-1">
                <User size={10} className="text-white" />
                <h3 className="text-[9px] font-black text-white tracking-wide uppercase">Member</h3>
              </div>
              <div className="p-2 space-y-1.5">
                <div>
                  <label className="text-[8px] font-bold text-slate-600 uppercase tracking-tight block mb-0.5">Member No</label>
                  <MemberLookupInput
                    value={memberNumber}
                    onChange={setMemberNumber}
                    placeholder="Member"
                    showLookupButton={true}
                    autoSearch={true}
                    size="small"
                  />
                </div>
                {memberName && (
                  <div className="text-[9px] font-bold text-cyan-700 bg-cyan-50 px-2 py-1 rounded">
                    {memberName}
                  </div>
                )}
              </div>
            </div>

            {/* Account Head */}
            <div className="bg-white/95 backdrop-blur-sm border border-cyan-200/60 rounded-lg overflow-hidden shadow-sm">
              <div className="bg-gradient-to-r from-cyan-600 to-cyan-700 px-2 py-1 flex items-center gap-1">
                <List size={10} className="text-white" />
                <h3 className="text-[9px] font-black text-white tracking-wide uppercase">Account Head</h3>
              </div>
              <div className="p-2">
                <label className="text-[8px] font-bold text-slate-600 uppercase tracking-tight block mb-0.5">Head Code</label>
                <Select
                  className="w-full text-[10px]"
                  placeholder="Select Head"
                  value={headCode || undefined}
                  onChange={setHeadCode}
                  loading={isLoadingHeads}
                  showSearch
                  filterOption={(input, option) =>
                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  options={headMasters.map(h => ({
                    value: h.code,
                    label: `${h.code} - ${h.headName}`
                  }))}
                  size="small"
                />
              </div>
            </div>

            {/* Date Range */}
            <div className="bg-white/95 backdrop-blur-sm border border-cyan-200/60 rounded-lg overflow-hidden shadow-sm">
              <div className="bg-gradient-to-r from-cyan-600 to-cyan-700 px-2 py-1 flex items-center gap-1">
                <Calendar size={10} className="text-white" />
                <h3 className="text-[9px] font-black text-white tracking-wide uppercase">Date Range</h3>
              </div>
              <div className="p-2 space-y-1.5">
                <div>
                  <label className="text-[8px] font-bold text-slate-600 uppercase tracking-tight block mb-0.5">From</label>
                  <DatePicker
                    className="w-full h-7 text-[10px] font-semibold"
                    value={fromDate}
                    onChange={v => setFromDate(v)}
                    format="DD-MMM-YY"
                  />
                </div>
                <div>
                  <label className="text-[8px] font-bold text-slate-600 uppercase tracking-tight block mb-0.5">To</label>
                  <DatePicker
                    className="w-full h-7 text-[10px] font-semibold"
                    value={toDate}
                    onChange={v => setToDate(v)}
                    format="DD-MMM-YY"
                  />
                </div>
              </div>
            </div>

            {/* Options */}
            <div className="bg-white/95 backdrop-blur-sm border border-cyan-200/60 rounded-lg overflow-hidden shadow-sm">
              <div className="bg-gradient-to-r from-cyan-600 to-cyan-700 px-2 py-1 flex items-center gap-1">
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
                  onClick={generateReport}
                  loading={isLoading}
                  className="h-8 bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800 font-black uppercase tracking-wider text-[9px] mt-1 shadow-lg"
                >
                  Generate
                </Button>
              </div>
            </div>
          </div>

          {/* RIGHT PANEL: Report */}
          <div className="flex-1 bg-white/95 backdrop-blur-sm border border-cyan-200/60 rounded-lg shadow-sm flex flex-col overflow-hidden">
            <div className="bg-gradient-to-r from-cyan-600 to-cyan-700 px-3 py-1.5 flex items-center justify-between shrink-0 no-print">
              <div className="flex items-center gap-1.5">
                <div className="bg-white/20 p-1 rounded-md shadow-sm">
                  <FileText size={12} className="text-white" />
                </div>
                <div>
                  <h3 className="text-[10px] font-black text-white uppercase tracking-wide leading-none">Ledger Report</h3>
                  <p className="text-[8px] font-bold text-cyan-200 uppercase mt-0.5 tracking-tight leading-none">
                    {fromDate?.format('DD-MMM-YY')} - {toDate?.format('DD-MMM-YY')}
                  </p>
                </div>
              </div>
              <div className="text-[9px] font-black text-white bg-white/20 px-2 py-0.5 rounded">
                {ledgerData.length} Entries
              </div>
            </div>

            <div className="flex-1 overflow-auto p-2 custom-scrollbar-cyan bg-gradient-to-br from-white to-cyan-50/10">
              <Spin spinning={isLoading} tip="Loading..." size="small">
                {ledgerData && ledgerData.length > 0 ? (
                  <div className="legacy-report-cyan font-mono">
                    {/* Print Header */}
                    <div className="print-show text-center mb-2 border-b-2 border-cyan-600 pb-2">
                      <div className="text-[11px] font-black text-slate-900">MEMBER LEDGER REPORT</div>
                      <div className="text-[9px] text-slate-600">
                        Member: {memberNumber} | {fromDate?.format('DD-MMM-YYYY')} to {toDate?.format('DD-MMM-YYYY')}
                      </div>
                    </div>

                    {/* Ultra-Compact Legacy Table */}
                    <table className="legacy-table-cyan">
                      <thead>
                        <tr>
                          <th style={{ width: '10%' }}>DATE</th>
                          <th style={{ width: '10%' }}>VOUCHER</th>
                          <th style={{ width: '8%' }}>CODE</th>
                          <th style={{ width: '32%' }}>NARRATION</th>
                          <th style={{ width: '13%', textAlign: 'right' }}>DEBIT</th>
                          <th style={{ width: '13%', textAlign: 'right' }}>CREDIT</th>
                          <th style={{ width: '14%', textAlign: 'right' }}>BALANCE</th>
                        </tr>
                      </thead>
                      <tbody>
                        {ledgerData.map((entry, idx) => (
                          <tr key={idx}>
                            <td style={{ fontWeight: 600 }}>
                              {dayjs(entry.transDate).format('DD-MMM-YY')}
                            </td>
                            <td style={{ fontWeight: 600 }}>{entry.voucherNo || '-'}</td>
                            <td style={{ fontWeight: 700, color: '#0891b2' }}>{entry.code}</td>
                            <td>{entry.narration}</td>
                            <td style={{ textAlign: 'right' }} className={entry.transType === 'DR' ? 'amount-debit' : ''}>
                              {entry.transType === 'DR' ? `₹${formatCurrency(entry.transAmt)}` : '-'}
                            </td>
                            <td style={{ textAlign: 'right' }} className={entry.transType === 'CR' ? 'amount-credit' : ''}>
                              {entry.transType === 'CR' ? `₹${formatCurrency(entry.transAmt)}` : '-'}
                            </td>
                            <td style={{ textAlign: 'right' }} className="balance">
                              ₹{formatCurrency(entry.runningBalance)}
                            </td>
                          </tr>
                        ))}

                        {/* Summary Rows */}
                        <tr className="summary-row">
                          <td colSpan={4} style={{ textAlign: 'right', fontWeight: 900, letterSpacing: '1px' }}>
                            OPENING BALANCE:
                          </td>
                          <td colSpan={3} style={{ textAlign: 'right', fontWeight: 900 }}>
                            ₹{formatCurrency(summary.openingBalance)}
                          </td>
                        </tr>
                        <tr className="summary-row">
                          <td colSpan={4} style={{ textAlign: 'right', fontWeight: 900, letterSpacing: '1px' }}>
                            TOTAL DEBITS:
                          </td>
                          <td colSpan={3} style={{ textAlign: 'right', fontWeight: 900 }}>
                            ₹{formatCurrency(summary.totalDebit)}
                          </td>
                        </tr>
                        <tr className="summary-row">
                          <td colSpan={4} style={{ textAlign: 'right', fontWeight: 900, letterSpacing: '1px' }}>
                            TOTAL CREDITS:
                          </td>
                          <td colSpan={3} style={{ textAlign: 'right', fontWeight: 900 }}>
                            ₹{formatCurrency(summary.totalCredit)}
                          </td>
                        </tr>
                        <tr className="summary-row">
                          <td colSpan={4} style={{ textAlign: 'right', fontWeight: 900, letterSpacing: '1px' }}>
                            CLOSING BALANCE:
                          </td>
                          <td colSpan={3} style={{ textAlign: 'right', fontWeight: 900 }}>
                            ₹{formatCurrency(summary.closingBalance)}
                          </td>
                        </tr>
                      </tbody>
                    </table>

                    {/* Print Footer */}
                    <div className="print-show mt-3 text-[8px] text-slate-500 text-center border-t border-dashed border-slate-300 pt-1.5">
                      Generated: {dayjs().format('DD-MMM-YYYY HH:mm')} | System Report
                    </div>
                  </div>
                ) : (
                  <div className="py-32 text-center">
                    <div className="w-20 h-20 bg-cyan-50 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-inner">
                      <FileText className="text-4xl text-cyan-200" />
                    </div>
                    <h4 className="text-slate-400 font-black text-xs uppercase tracking-wider">No Data</h4>
                    <p className="text-slate-300 text-[10px] mt-1 font-semibold">Set filters and generate</p>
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

export default MemberLedgerReport;
