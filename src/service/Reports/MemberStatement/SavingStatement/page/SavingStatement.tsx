import React, { useState, useCallback, useMemo } from 'react';
import { ConfigProvider, Button, Spin, Input, DatePicker, Modal } from 'antd';
import {
  FileText,
  Printer,
  Search,
  RotateCcw,
  Wallet,
  User,
  Users,
  Calendar
} from 'lucide-react';
import { apiService } from '../../../../../services/api';
import dayjs from 'dayjs';

const showDialog = async (type: 'info' | 'warning' | 'error', title: string, detail: string): Promise<void> => {
  if ((window as any).electronAPI?.showMessageBox) {
    await (window as any).electronAPI.showMessageBox({ type, title: 'electron-react-ts', message: title, detail, buttons: ['OK'], defaultId: 0 });
  }
};
import MemberLookup from '../../../../../components/shared/MemberLookup/MemberLookup';

interface TransactionItem {
  key: string;
  date: string;
  voucherNo: string;
  particulars: string;
  withdrawal: number;
  deposit: number;
  balance: number;
}

const SavingStatement: React.FC = () => {
  const [memberNo, setMemberNo] = useState<string>('');
  const [fromDate, setFromDate] = useState<dayjs.Dayjs>(dayjs().startOf('year'));
  const [toDate, setToDate] = useState<dayjs.Dayjs>(dayjs());
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState<any>(null);
  const [showLookup, setShowLookup] = useState<boolean>(false);

  const [societyInfo] = useState({
    name: 'Espat Karmchari Co-Operative Credit Society Limited.',
    address: 'Avenue A, Sahakari Sadan, Sector-C, AT Post:Bhilai Nagar,Dist:DURG-490006',
    regNo: 'A.R/DRG/1796',
    tel: '0788-2298736'
  });

  const SAVINGS_HEAD_CODE = 'L1004'; // COMPULSORY DEPOSIT

  const handleMemberSelect = useCallback((member: any) => {
    const memberNumber = member.memberNo || member.mbno;
    setMemberNo(memberNumber);
    setShowLookup(false);
  }, []);

  const openLookup = useCallback(() => {
    setShowLookup(true);
  }, []);

  const handleGenerate = useCallback(async () => {
    if (!memberNo) {
      await showDialog('warning', 'Validation', 'Please enter Member Number');
      return;
    }

    setLoading(true);
    try {
      const response = await apiService.post('/saving/statement', {
        memberNo,
        fromDate: fromDate.format('YYYY-MM-DD'),
        toDate: toDate.format('YYYY-MM-DD'),
        headCode: SAVINGS_HEAD_CODE
      });

      if (response.success && response.data) {
        setReportData(response.data);
        const txCount = response.data.transactions?.length || 0;
        if (txCount > 0) {
          await showDialog('info', 'Success', `Found ${txCount} transactions`);
        } else {
          await showDialog('info', 'No Data', 'No transactions found for this period');
        }
      } else {
        setReportData(null);
        await showDialog('error', 'Error', response.error || 'Failed to generate report');
      }
    } catch (error) {
      console.error('Failed to generate saving statement', error);
      await showDialog('error', 'Error', 'Failed to generate saving statement');
      setReportData(null);
    } finally {
      setLoading(false);
    }
  }, [memberNo, fromDate, toDate]);

  const handleReset = useCallback(() => {
    setMemberNo('');
    setFromDate(dayjs().startOf('year'));
    setToDate(dayjs());
    setReportData(null);
  }, []);

  const formatCurrency = useCallback((amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  }, []);

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  const totals = useMemo(() => {
    if (!reportData || !reportData.transactions) {
      return { deposits: 0, withdrawals: 0, count: 0 };
    }

    return {
      deposits: reportData.transactions.reduce((sum: number, t: TransactionItem) => sum + (t.deposit || 0), 0),
      withdrawals: reportData.transactions.reduce((sum: number, t: TransactionItem) => sum + (t.withdrawal || 0), 0),
      count: reportData.transactions.length
    };
  }, [reportData]);

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#10b981',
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
        
        .legacy-saving-statement {
          font-family: 'Courier New', monospace;
          font-size: 11px;
          line-height: 1.5;
          background: white;
          padding: 16px;
        }
        .legacy-saving-statement .company-header {
          text-align: center;
          margin-bottom: 12px;
          background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
          padding: 8px;
          border-radius: 6px;
          border: 2px solid #10b981;
        }
        .legacy-saving-statement .company-name {
          font-weight: 900;
          font-size: 14px;
          color: #064e3b;
          text-shadow: 1px 1px 0px #d1fae5;
        }
        .legacy-saving-statement .company-address {
          font-size: 10px;
          color: #065f46;
          margin-top: 4px;
        }
        .legacy-saving-statement .company-contact {
          font-size: 10px;
          color: #065f46;
          display: flex;
          justify-content: space-between;
          margin-top: 4px;
          font-weight: 600;
        }
        .legacy-saving-statement .report-title {
          text-align: center;
          font-weight: 900;
          font-size: 16px;
          margin: 12px 0;
          letter-spacing: 3px;
          color: #10b981;
          text-shadow: 2px 2px 0px #d1fae5;
          background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%);
          padding: 8px;
          border-radius: 6px;
          border: 2px solid #10b981;
        }
        .legacy-saving-statement .report-info {
          margin: 12px 0;
          padding: 8px;
          background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
          border-radius: 6px;
          border: 2px solid #10b981;
        }
        .legacy-saving-statement .info-row {
          display: flex;
          justify-content: space-between;
          font-size: 10px;
          color: #065f46;
          padding: 3px 0;
          font-weight: 600;
        }
        .legacy-saving-statement .info-label {
          font-weight: 800;
          color: #064e3b;
        }
        .legacy-saving-statement .balance-row {
          display: flex;
          justify-content: space-between;
          font-size: 11px;
          color: #065f46;
          padding: 6px 8px;
          font-weight: 700;
          background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%);
          border-radius: 4px;
          margin: 4px 0;
        }
        .legacy-saving-statement .table-header {
          display: flex;
          justify-content: space-between;
          font-weight: 900;
          padding: 8px 4px;
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          color: white;
          margin: 12px 0 6px 0;
          font-size: 11px;
          border-radius: 6px;
          text-shadow: 1px 1px 2px rgba(0,0,0,0.3);
        }
        .legacy-saving-statement .table-row {
          display: flex;
          justify-content: space-between;
          padding: 6px 4px;
          border-bottom: 1px solid #a7f3d0;
          font-size: 10px;
          color: #065f46;
          font-weight: 600;
          transition: all 0.2s;
        }
        .legacy-saving-statement .table-row:nth-child(even) {
          background: #ecfdf5;
        }
        .legacy-saving-statement .table-row:hover {
          background: #d1fae5;
          transform: translateX(4px);
          border-left: 3px solid #10b981;
        }
        .legacy-saving-statement .col-date { width: 12%; color: #1e40af; font-weight: 700; }
        .legacy-saving-statement .col-voucher { width: 12%; color: #7c3aed; font-weight: 700; }
        .legacy-saving-statement .col-particulars { width: 30%; color: #1e293b; font-weight: 700; }
        .legacy-saving-statement .col-withdrawal { width: 15%; text-align: right; color: #dc2626; font-weight: 800; }
        .legacy-saving-statement .col-deposit { width: 15%; text-align: right; color: #059669; font-weight: 800; }
        .legacy-saving-statement .col-balance { width: 16%; text-align: right; font-weight: 800; }
        .legacy-saving-statement .col-balance.positive { color: #059669; }
        .legacy-saving-statement .col-balance.negative { color: #dc2626; }
        .legacy-saving-statement .total-row {
          display: flex;
          justify-content: space-between;
          font-weight: 900;
          padding: 10px 4px;
          margin-top: 8px;
          background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
          border: 2px solid #10b981;
          border-radius: 6px;
          font-size: 12px;
          color: #064e3b;
        }
        
        .custom-scrollbar-green::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        .custom-scrollbar-green::-webkit-scrollbar-track {
          background: #f8fafc;
          border-radius: 3px;
        }
        .custom-scrollbar-green::-webkit-scrollbar-thumb {
          background: #6ee7b7;
          border-radius: 3px;
        }
        .custom-scrollbar-green::-webkit-scrollbar-thumb:hover {
          background: #34d399;
        }
      `}</style>

      <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 via-emerald-50/20 to-slate-50 font-sans overflow-hidden">
        {/* Ultra-Compact Header */}
        <div className="bg-white/90 backdrop-blur-sm border-b border-slate-200/60 px-3 py-1.5 flex items-center justify-between z-10 shadow-sm shrink-0 no-print">
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-br from-emerald-600 to-emerald-700 p-1.5 rounded-lg text-white shadow-md">
              <Wallet size={14} />
            </div>
            <div>
              <h1 className="text-xs font-black text-slate-800 tracking-tight leading-none">Saving Statement</h1>
              <div className="flex items-center gap-1 mt-0.5 text-[8px] font-bold text-slate-400 uppercase tracking-wider leading-none">
                <User size={8} className="text-emerald-500" /> Passbook View
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              icon={<RotateCcw size={11} />}
              size="small"
              className="h-7 px-2 rounded-lg text-[9px] font-bold uppercase tracking-wide border-slate-200 hover:border-emerald-500 hover:text-emerald-600"
              onClick={handleReset}
            >
              Reset
            </Button>
            <Button
              icon={<Printer size={11} />}
              size="small"
              className="h-7 px-2 rounded-lg text-[9px] font-bold uppercase tracking-wide border-slate-200 hover:border-emerald-500 hover:text-emerald-600"
              onClick={handlePrint}
              disabled={!reportData}
            >
              Print
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-hidden p-2 flex gap-2">

          {/* LEFT SIDEBAR: Ultra-Compact Filters (260px) */}
          <div className="w-[260px] flex flex-col gap-2 shrink-0 no-print overflow-y-auto custom-scrollbar-green">

            {/* Member */}
            <div className="bg-white/95 backdrop-blur-sm border border-emerald-200/60 rounded-lg overflow-hidden shadow-sm">
              <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 px-2 py-1 flex items-center gap-1">
                <User size={10} className="text-white" />
                <h3 className="text-[9px] font-black text-white tracking-wide uppercase">Member</h3>
              </div>
              <div className="p-2">
                <div className="flex gap-1">
                  <Input
                    value={memberNo}
                    onChange={e => setMemberNo(e.target.value)}
                    placeholder="Member No"
                    size="small"
                    className="flex-1 h-7 text-[10px] font-semibold"
                  />
                  <Button
                    icon={<Users size={11} />}
                    size="small"
                    onClick={openLookup}
                    className="h-7 px-2 bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600"
                    title="Open Member Lookup"
                  />
                </div>
              </div>
            </div>

            {/* Date Range */}
            <div className="bg-white/95 backdrop-blur-sm border border-emerald-200/60 rounded-lg overflow-hidden shadow-sm">
              <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 px-2 py-1 flex items-center gap-1">
                <Calendar size={10} className="text-white" />
                <h3 className="text-[9px] font-black text-white tracking-wide uppercase">Date Range</h3>
              </div>
              <div className="p-2 space-y-2">
                <div>
                  <label className="text-[8px] font-bold text-slate-600 uppercase tracking-wide block mb-1">From Date</label>
                  <DatePicker
                    value={fromDate}
                    onChange={(date) => date && setFromDate(date)}
                    format="DD-MMM-YYYY"
                    size="small"
                    className="w-full h-7 text-[10px]"
                  />
                </div>
                <div>
                  <label className="text-[8px] font-bold text-slate-600 uppercase tracking-wide block mb-1">To Date</label>
                  <DatePicker
                    value={toDate}
                    onChange={(date) => date && setToDate(date)}
                    format="DD-MMM-YYYY"
                    size="small"
                    className="w-full h-7 text-[10px]"
                  />
                </div>
              </div>
            </div>

            {/* Generate Button */}
            <Button
              type="primary"
              block
              size="small"
              icon={<Search size={11} />}
              onClick={handleGenerate}
              loading={loading}
              className="h-8 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 font-black uppercase tracking-wider text-[9px] mt-1 shadow-lg"
            >
              Generate
            </Button>
          </div>

          {/* RIGHT PANEL: Report */}
          <div className="flex-1 bg-white/95 backdrop-blur-sm border border-emerald-200/60 rounded-lg shadow-sm flex flex-col overflow-hidden">
            <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 px-3 py-1.5 flex items-center justify-between shrink-0 no-print">
              <div className="flex items-center gap-1.5">
                <div className="bg-white/20 p-1 rounded-md shadow-sm">
                  <FileText size={12} className="text-white" />
                </div>
                <div>
                  <h3 className="text-[10px] font-black text-white uppercase tracking-wide leading-none">Saving Statement</h3>
                  <p className="text-[8px] font-bold text-emerald-200 uppercase mt-0.5 tracking-tight leading-none">
                    Member: {memberNo}
                  </p>
                </div>
              </div>
              <div className="text-[9px] font-black text-white bg-white/20 px-2 py-0.5 rounded">
                {totals.count} Transactions
              </div>
            </div>

            <div className="flex-1 overflow-auto p-2 custom-scrollbar-green bg-gradient-to-br from-white to-emerald-50/10">
              <Spin spinning={loading} tip="Loading..." size="small">
                {reportData && reportData.transactions && reportData.transactions.length > 0 ? (
                  <div className="legacy-saving-statement">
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
                    <div className="report-title">SAVING STATEMENT (PASSBOOK)</div>

                    {/* Report Info */}
                    <div className="report-info">
                      <div className="info-row">
                        <span className="info-label">Member No :-</span>
                        <span>{reportData.memberNo}</span>
                        <span className="info-label">Member Name :-</span>
                        <span>{reportData.memberName}</span>
                      </div>
                      <div className="info-row">
                        <span className="info-label">From Date :-</span>
                        <span>{fromDate.format('DD-MMM-YYYY')}</span>
                        <span className="info-label">To Date :-</span>
                        <span>{toDate.format('DD-MMM-YYYY')}</span>
                      </div>
                      <div className="info-row">
                        <span className="info-label">Generated :-</span>
                        <span>{dayjs().format('DD-MMM-YYYY HH:mm')}</span>
                        <span className="info-label">Transactions :-</span>
                        <span>{totals.count}</span>
                      </div>
                    </div>

                    {/* Balance Info */}
                    <div className="balance-row">
                      <span>Opening Balance: {formatCurrency(reportData.openingBalance || 0)}</span>
                      <span>Closing Balance: {formatCurrency(reportData.closingBalance || 0)}</span>
                    </div>

                    {/* Table Header */}
                    <div className="table-header">
                      <span className="col-date">Date</span>
                      <span className="col-voucher">Voucher</span>
                      <span className="col-particulars">Particulars</span>
                      <span className="col-withdrawal">Withdrawal</span>
                      <span className="col-deposit">Deposit</span>
                      <span className="col-balance">Balance</span>
                    </div>

                    {/* Table Rows */}
                    {reportData.transactions.map((item: TransactionItem, idx: number) => (
                      <div key={idx} className="table-row">
                        <span className="col-date">{dayjs(item.date).format('DD-MMM-YY')}</span>
                        <span className="col-voucher">{item.voucherNo || '-'}</span>
                        <span className="col-particulars">{item.particulars || '-'}</span>
                        <span className="col-withdrawal">{item.withdrawal > 0 ? formatCurrency(item.withdrawal) : '-'}</span>
                        <span className="col-deposit">{item.deposit > 0 ? formatCurrency(item.deposit) : '-'}</span>
                        <span className={`col-balance ${item.balance >= 0 ? 'positive' : 'negative'}`}>
                          {formatCurrency(item.balance)}
                        </span>
                      </div>
                    ))}

                    {/* Total Row */}
                    <div className="total-row">
                      <span className="col-date"></span>
                      <span className="col-voucher"></span>
                      <span className="col-particulars">Total : - ({totals.count} Transactions)</span>
                      <span className="col-withdrawal">{formatCurrency(totals.withdrawals)}</span>
                      <span className="col-deposit">{formatCurrency(totals.deposits)}</span>
                      <span className={`col-balance ${reportData.closingBalance >= 0 ? 'positive' : 'negative'}`}>
                        {formatCurrency(reportData.closingBalance)}
                      </span>
                    </div>

                    {/* Print Footer */}
                    <div className="print-show mt-3 text-[8px] text-center text-slate-500">
                      Generated: {dayjs().format('DD-MMM-YYYY HH:mm')}
                    </div>
                  </div>
                ) : (
                  <div className="py-32 text-center">
                    <div className="w-20 h-20 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-inner">
                      <FileText className="text-4xl text-emerald-200" />
                    </div>
                    <h4 className="text-slate-400 font-black text-xs uppercase tracking-wider">No Data</h4>
                    <p className="text-slate-300 text-[10px] mt-1 font-semibold">Enter member number and generate report</p>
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
            <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center shadow-md">
              <Users size={16} className="text-white" />
            </div>
            <div>
              <div className="text-sm font-black text-slate-800">Member Lookup</div>
              <div className="text-[9px] text-slate-400 font-bold uppercase tracking-wide">
                Select Member
              </div>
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

export default SavingStatement;
