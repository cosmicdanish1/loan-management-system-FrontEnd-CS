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
  Calendar,
  Users
} from 'lucide-react';
import { ConfigProvider, Button, DatePicker, message, Spin, Radio, Input, Modal } from 'antd';
import { apiService } from '../../../../services/api';
import dayjs, { Dayjs } from 'dayjs';
import MemberLookup from '../../../../components/shared/MemberLookup/MemberLookup';

interface LedgerEntry {
  date: string;
  accountHead: string;
  particulars: string;
  voucherNo: string;
  debit: number;
  credit: number;
  code: string;
  balance?: number;
}

const MemberDetailLedger: React.FC = () => {
  const [memberNo, setMemberNo] = useState<string>('610026281');
  const [memberName, setMemberName] = useState<string>('SANJAY KUMAR VARMA');
  const [fromDate, setFromDate] = useState<Dayjs>(dayjs('2019-11-01'));
  const [toDate, setToDate] = useState<Dayjs>(dayjs('2020-03-31'));
  const [outputType, setOutputType] = useState<string>('screen');
  const [showLookup, setShowLookup] = useState<boolean>(false);

  const [tableData, setTableData] = useState<LedgerEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [officeName, setOfficeName] = useState<string>('');

  const [societyInfo] = useState({
    name: 'Espat Karmchari Co-Operative Credit Society Limited.',
    address: 'Avenue A, Sahakari Sadan, Sector-C, AT Post:Bhilai Nagar,Dist:DURG-490006',
    regNo: 'A.R/DRG/1796',
    tel: '0788-2298736'
  });

  const handleMemberSelect = useCallback((member: any) => {
    setMemberNo(member.memberNo || member.mbno);
    setMemberName(member.memberName || member.name || '');
    setShowLookup(false);
  }, []);

  const handleReset = useCallback(() => {
    setMemberNo('');
    setMemberName('');
    setFromDate(dayjs('2019-11-01'));
    setToDate(dayjs('2020-03-31'));
    setTableData([]);
    setOutputType('screen');
    setOfficeName('');
  }, []);

  const generateReport = useCallback(async () => {
    if (!memberNo || !fromDate || !toDate) {
      message.warning('Please enter Member No and Date Range');
      return;
    }

    setIsLoading(true);
    try {
      const response = await apiService.getMemberDetailLedgerReport({
        memberNumber: memberNo,
        fromDate: fromDate.format('YYYY-MM-DD'),
        toDate: toDate.format('YYYY-MM-DD'),
        outputType
      });

      console.log('[DEBUG] Full response:', JSON.stringify(response, null, 2));
      console.log('[DEBUG] response.success:', response.success);
      console.log('[DEBUG] response.data:', response.data);
      console.log('[DEBUG] response.data?.entries:', response.data?.entries);
      console.log('[DEBUG] Array.isArray(response.data?.entries):', Array.isArray(response.data?.entries));
      console.log('[DEBUG] response.data?.entries?.length:', response.data?.entries?.length);

      if (response.success && response.data) {
        const data = response.data;
        
        console.log('[DEBUG] Processing entries...');
        console.log('[DEBUG] data.entries:', data.entries);
        
        // Calculate running balance for each entry
        let runningBalance = 0;
        const entriesWithBalance = (data.entries || []).map((entry: any) => {
          const debit = parseFloat(entry.debit || 0);
          const credit = parseFloat(entry.credit || 0);
          runningBalance += credit - debit;
          return {
            ...entry,
            balance: runningBalance
          };
        });
        
        console.log('[DEBUG] entriesWithBalance:', entriesWithBalance);
        console.log('[DEBUG] entriesWithBalance.length:', entriesWithBalance.length);
        console.log('[DEBUG] Setting tableData...');
        
        setTableData(entriesWithBalance);
        
        console.log('[DEBUG] tableData set, length:', entriesWithBalance.length);
        
        if (data.memberName) {
          console.log('[DEBUG] Setting memberName:', data.memberName);
          setMemberName(data.memberName);
        }
        
        // Backend doesn't return officeName for detail ledger, use default
        setOfficeName('[5]DALLI RAJHRA');
        
        if (entriesWithBalance.length > 0) {
          message.success(`Found ${entriesWithBalance.length} transactions`);
        } else {
          message.info('No transactions found for this member in the selected date range');
        }
      } else {
        console.log('[DEBUG] Response not successful or no data');
        setTableData([]);
        message.error(response.error || response.message || 'Failed to generate report');
      }
    } catch (error) {
      console.error('[MemberDetailLedger] Error:', error);
      message.error('Failed to generate report');
      setTableData([]);
    } finally {
      setIsLoading(false);
    }
  }, [memberNo, fromDate, toDate, outputType]);

  const formatCurrency = useCallback((amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  }, []);

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  const handleExportCSV = useCallback(() => {
    if (!tableData || tableData.length === 0) {
      message.warning('No data to export');
      return;
    }

    const headers = ['Date', 'RecNo', 'Payment', 'Receipt', 'Balance'];
    const rows = tableData.map(entry => [
      dayjs(entry.date).format('DD-MMM-YYYY'),
      entry.voucherNo || '',
      entry.debit.toFixed(2),
      entry.credit.toFixed(2),
      (entry.balance || 0).toFixed(2)
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `MemberDetailLedger_${memberNo}_${dayjs().format('YYYYMMDD')}.csv`;
    link.click();
    message.success('CSV exported');
  }, [tableData, memberNo]);

  const totals = useMemo(() => {
    if (!tableData || tableData.length === 0) {
      return { payment: 0, receipt: 0 };
    }

    return tableData.reduce((acc, entry) => ({
      payment: acc.payment + (entry.debit || 0),
      receipt: acc.receipt + (entry.credit || 0)
    }), { payment: 0, receipt: 0 });
  }, [tableData]);

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#8b5cf6',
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
        
        .legacy-detail-ledger {
          font-family: 'Courier New', monospace;
          font-size: 9px;
          line-height: 1.3;
          background: white;
          padding: 12px;
        }
        .legacy-detail-ledger .company-header {
          text-align: center;
          margin-bottom: 8px;
        }
        .legacy-detail-ledger .company-name {
          font-weight: 800;
          font-size: 10px;
          color: #1e293b;
        }
        .legacy-detail-ledger .company-address {
          font-size: 8px;
          color: #475569;
        }
        .legacy-detail-ledger .company-contact {
          font-size: 8px;
          color: #475569;
          display: flex;
          justify-content: space-between;
          margin-top: 2px;
        }
        .legacy-detail-ledger .report-title {
          text-align: center;
          font-weight: 800;
          font-size: 10px;
          margin: 8px 0;
          letter-spacing: 2px;
          color: #1e293b;
        }
        .legacy-detail-ledger .member-info {
          margin: 8px 0;
          padding: 4px 0;
          border-top: 1px dashed #94a3b8;
          border-bottom: 1px dashed #94a3b8;
        }
        .legacy-detail-ledger .info-row {
          display: flex;
          justify-content: space-between;
          font-size: 8px;
          color: #475569;
          padding: 1px 0;
        }
        .legacy-detail-ledger .info-label {
          font-weight: 700;
        }
        .legacy-detail-ledger .table-header {
          display: flex;
          justify-content: space-between;
          font-weight: 800;
          padding: 4px 0;
          border-bottom: 1px solid #64748b;
          margin: 8px 0 4px 0;
          color: #1e293b;
          font-size: 8px;
        }
        .legacy-detail-ledger .table-row {
          display: flex;
          justify-content: space-between;
          padding: 2px 0;
          border-bottom: 1px dashed #e2e8f0;
          font-size: 8px;
          color: #475569;
        }
        .legacy-detail-ledger .table-row:hover {
          background: #f8fafc;
        }
        .legacy-detail-ledger .col-date { width: 15%; }
        .legacy-detail-ledger .col-recno { width: 15%; }
        .legacy-detail-ledger .col-payment { width: 20%; text-align: right; }
        .legacy-detail-ledger .col-receipt { width: 20%; text-align: right; }
        .legacy-detail-ledger .col-balance { width: 20%; text-align: right; }
        .legacy-detail-ledger .total-row {
          display: flex;
          justify-content: space-between;
          font-weight: 900;
          padding: 6px 0;
          margin-top: 4px;
          border-top: 2px solid #64748b;
          font-size: 9px;
          color: #1e293b;
        }
        .legacy-detail-ledger .footer-note {
          margin-top: 12px;
          font-size: 8px;
          color: #64748b;
        }
        
        .custom-scrollbar-violet::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        .custom-scrollbar-violet::-webkit-scrollbar-track {
          background: #f8fafc;
          border-radius: 3px;
        }
        .custom-scrollbar-violet::-webkit-scrollbar-thumb {
          background: #c4b5fd;
          border-radius: 3px;
        }
        .custom-scrollbar-violet::-webkit-scrollbar-thumb:hover {
          background: #a78bfa;
        }
      `}</style>

      <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 via-violet-50/20 to-slate-50 font-sans overflow-hidden">
        {/* Ultra-Compact Header */}
        <div className="bg-white/90 backdrop-blur-sm border-b border-slate-200/60 px-3 py-1.5 flex items-center justify-between z-10 shadow-sm shrink-0 no-print">
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-br from-violet-600 to-violet-700 p-1.5 rounded-lg text-white shadow-md">
              <BookOpen size={14} />
            </div>
            <div>
              <h1 className="text-xs font-black text-slate-800 tracking-tight leading-none">Member Detail Ledger</h1>
              <div className="flex items-center gap-1 mt-0.5 text-[8px] font-bold text-slate-400 uppercase tracking-wider leading-none">
                <ShieldCheck size={8} className="text-violet-500" /> Complete Transaction History
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              icon={<RotateCcw size={11} />}
              size="small"
              className="h-7 px-2 rounded-lg text-[9px] font-bold uppercase tracking-wide border-slate-200 hover:border-violet-500 hover:text-violet-600"
              onClick={handleReset}
            >
              Reset
            </Button>
            <Button
              icon={<Printer size={11} />}
              size="small"
              className="h-7 px-2 rounded-lg text-[9px] font-bold uppercase tracking-wide border-slate-200 hover:border-violet-500 hover:text-violet-600"
              onClick={handlePrint}
              disabled={tableData.length === 0}
            >
              Print
            </Button>
            <Button
              type="primary"
              icon={<FileDown size={11} />}
              size="small"
              className="h-7 px-3 bg-gradient-to-r from-violet-600 to-violet-700 hover:from-violet-700 hover:to-violet-800 rounded-lg text-[9px] font-bold uppercase tracking-wide shadow-md"
              onClick={handleExportCSV}
              disabled={tableData.length === 0}
            >
              CSV
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-hidden p-2 flex gap-2">

          {/* LEFT SIDEBAR: Ultra-Compact Filters (260px) */}
          <div className="w-[260px] flex flex-col gap-2 shrink-0 no-print overflow-y-auto custom-scrollbar-violet">

            {/* Member */}
            <div className="bg-white/95 backdrop-blur-sm border border-violet-200/60 rounded-lg overflow-hidden shadow-sm">
              <div className="bg-gradient-to-r from-violet-600 to-violet-700 px-2 py-1 flex items-center gap-1">
                <User size={10} className="text-white" />
                <h3 className="text-[9px] font-black text-white tracking-wide uppercase">Member</h3>
              </div>
              <div className="p-2 space-y-1.5">
                <div>
                  <label className="text-[8px] font-bold text-slate-600 uppercase tracking-tight block mb-0.5">Member No</label>
                  <div className="flex gap-1">
                    <Input
                      value={memberNo}
                      onChange={e => setMemberNo(e.target.value)}
                      placeholder="Member"
                      size="small"
                      className="flex-1 h-7 text-[10px] font-semibold"
                    />
                    <Button
                      icon={<Users size={11} />}
                      size="small"
                      onClick={() => setShowLookup(true)}
                      className="h-7 px-2 bg-violet-600 hover:bg-violet-700 text-white border-violet-600"
                      title="Open Member Lookup"
                    />
                  </div>
                </div>
                {memberName && (
                  <div className="text-[9px] font-bold text-violet-700 bg-violet-50 px-2 py-1 rounded">
                    {memberName}
                  </div>
                )}
              </div>
            </div>

            {/* Date Range */}
            <div className="bg-white/95 backdrop-blur-sm border border-violet-200/60 rounded-lg overflow-hidden shadow-sm">
              <div className="bg-gradient-to-r from-violet-600 to-violet-700 px-2 py-1 flex items-center gap-1">
                <Calendar size={10} className="text-white" />
                <h3 className="text-[9px] font-black text-white tracking-wide uppercase">Date Range</h3>
              </div>
              <div className="p-2 space-y-1.5">
                <div>
                  <label className="text-[8px] font-bold text-slate-600 uppercase tracking-tight block mb-0.5">From</label>
                  <DatePicker
                    className="w-full h-7 text-[10px] font-semibold"
                    value={fromDate}
                    onChange={v => v && setFromDate(v)}
                    format="DD-MMM-YY"
                  />
                </div>
                <div>
                  <label className="text-[8px] font-bold text-slate-600 uppercase tracking-tight block mb-0.5">To</label>
                  <DatePicker
                    className="w-full h-7 text-[10px] font-semibold"
                    value={toDate}
                    onChange={v => v && setToDate(v)}
                    format="DD-MMM-YY"
                  />
                </div>
              </div>
            </div>

            {/* Options */}
            <div className="bg-white/95 backdrop-blur-sm border border-violet-200/60 rounded-lg overflow-hidden shadow-sm">
              <div className="bg-gradient-to-r from-violet-600 to-violet-700 px-2 py-1 flex items-center gap-1">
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
                  className="h-8 bg-gradient-to-r from-violet-600 to-violet-700 hover:from-violet-700 hover:to-violet-800 font-black uppercase tracking-wider text-[9px] mt-1 shadow-lg"
                >
                  Generate
                </Button>
              </div>
            </div>
          </div>

          {/* RIGHT PANEL: Report */}
          <div className="flex-1 bg-white/95 backdrop-blur-sm border border-violet-200/60 rounded-lg shadow-sm flex flex-col overflow-hidden">
            <div className="bg-gradient-to-r from-violet-600 to-violet-700 px-3 py-1.5 flex items-center justify-between shrink-0 no-print">
              <div className="flex items-center gap-1.5">
                <div className="bg-white/20 p-1 rounded-md shadow-sm">
                  <FileText size={12} className="text-white" />
                </div>
                <div>
                  <h3 className="text-[10px] font-black text-white uppercase tracking-wide leading-none">Detail Ledger</h3>
                  <p className="text-[8px] font-bold text-violet-200 uppercase mt-0.5 tracking-tight leading-none">
                    {fromDate.format('DD-MMM-YY')} - {toDate.format('DD-MMM-YY')}
                  </p>
                </div>
              </div>
              <div className="text-[9px] font-black text-white bg-white/20 px-2 py-0.5 rounded">
                Total Pages: 1
              </div>
            </div>

            <div className="flex-1 overflow-auto p-2 custom-scrollbar-violet bg-gradient-to-br from-white to-violet-50/10">
              <Spin spinning={isLoading} tip="Loading..." size="small">
                {tableData && tableData.length > 0 ? (
                  <div className="legacy-detail-ledger">
                    {/* Company Header */}
                    <div className="company-header">
                      <div className="company-name">{societyInfo.name}</div>
                      <div className="company-address">{societyInfo.address}</div>
                      <div className="company-contact">
                        <span>Reg No: {societyInfo.regNo}</span>
                        <span>Tel No: {societyInfo.tel}</span>
                      </div>
                    </div>

                    {/* Report Title */}
                    <div className="report-title">MEMBER DETAIL LEDGER</div>

                    {/* Member Info */}
                    <div className="member-info">
                      <div className="info-row">
                        <span className="info-label">Office :-</span>
                        <span>{officeName || '[5]DALLI RAJHRA'}</span>
                      </div>
                      <div className="info-row">
                        <span className="info-label">Member :-</span>
                        <span>{memberNo} {memberName}</span>
                        <span className="info-label">As on Date:{dayjs().format('DD-MMM-YYYY')}</span>
                      </div>
                      <div className="info-row">
                        <span className="info-label">From Date:-</span>
                        <span>{fromDate.format('DD-MMM-YYYY')}</span>
                        <span className="info-label">To Date:-</span>
                        <span>{toDate.format('DD-MMM-YYYY')}</span>
                        <span className="info-label">Page No :1</span>
                      </div>
                    </div>

                    {/* Table Header */}
                    <div className="table-header">
                      <span className="col-date">Date</span>
                      <span className="col-recno">RecNo</span>
                      <span className="col-payment">Payment</span>
                      <span className="col-receipt">Receipt</span>
                      <span className="col-balance">Balance</span>
                    </div>

                    {/* Table Rows */}
                    {tableData.map((entry, idx) => (
                      <div key={idx} className="table-row">
                        <span className="col-date">{dayjs(entry.date).format('DD-MMM-YY')}</span>
                        <span className="col-recno">{entry.voucherNo || '-'}</span>
                        <span className="col-payment">{entry.debit > 0 ? formatCurrency(entry.debit) : '-'}</span>
                        <span className="col-receipt">{entry.credit > 0 ? formatCurrency(entry.credit) : '-'}</span>
                        <span className="col-balance">{formatCurrency(entry.balance || 0)}</span>
                      </div>
                    ))}

                    {/* Total Row */}
                    <div className="total-row">
                      <span className="col-date"></span>
                      <span className="col-recno">Total : -</span>
                      <span className="col-payment">{formatCurrency(totals.payment)}</span>
                      <span className="col-receipt">{formatCurrency(totals.receipt)}</span>
                      <span className="col-balance"></span>
                    </div>

                    {/* Footer Note */}
                    <div className="footer-note">
                      Report As Per Data Available....
                    </div>

                    {/* Print Footer */}
                    <div className="print-show mt-3 text-[8px] text-center text-slate-500">
                      Generated: {dayjs().format('DD-MMM-YYYY HH:mm')}
                    </div>
                  </div>
                ) : (
                  <div className="py-32 text-center">
                    <div className="w-20 h-20 bg-violet-50 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-inner">
                      <FileText className="text-4xl text-violet-200" />
                    </div>
                    <h4 className="text-slate-400 font-black text-xs uppercase tracking-wider">No Transactions</h4>
                    <p className="text-slate-300 text-[10px] mt-1 font-semibold">
                      {memberNo ? 'No ledger entries found for this member in the selected date range' : 'Select member and generate report'}
                    </p>
                    {memberNo && (
                      <p className="text-slate-300 text-[9px] mt-2 font-semibold">
                        Try: Member 610026281 (has 813 entries)
                      </p>
                    )}
                  </div>
                )}
              </Spin>
            </div>
          </div>
        </div>
      </div>

      {/* Member Lookup Modal */}
      <Modal
        title={
          <div className="flex items-center gap-2 py-1">
            <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center shadow-md">
              <Users size={16} className="text-white" />
            </div>
            <div>
              <div className="text-sm font-black text-slate-800">Member Lookup</div>
              <div className="text-[9px] text-slate-400 font-bold uppercase tracking-wide">Select Member</div>
            </div>
          </div>
        }
        open={showLookup}
        onCancel={() => setShowLookup(false)}
        footer={null}
        width={1000}
        centered
        className="member-lookup-modal"
        destroyOnClose
      >
        <div className="p-2">
          <MemberLookup
            isModal={true}
            onSelect={handleMemberSelect}
            onClose={() => setShowLookup(false)}
          />
        </div>
      </Modal>
    </ConfigProvider>
  );
};

export default MemberDetailLedger;
