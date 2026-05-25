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

interface RDAccount {
  accountNo: string;
  memberNo: string;
  memberName: string;
  officeName: string;
  depositType: string;
  monthlyAmount: number;
  interestRate: number;
  depositDate: string;
  maturityDate: string;
  totalDeposited: number;
  status: string;
  installmentsPaid?: number;
  installmentsMissed?: number;
  tenureMonths?: number;
  maturityAmount?: number;
}

const RDStatement: React.FC = () => {
  const [memberNo, setMemberNo] = useState<string>('');
  const [fromDate, setFromDate] = useState<dayjs.Dayjs>(dayjs().startOf('year'));
  const [toDate, setToDate] = useState<dayjs.Dayjs>(dayjs());
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState<RDAccount[]>([]);
  const [showLookup, setShowLookup] = useState<boolean>(false);

  const [societyInfo] = useState({
    name: 'Espat Karmchari Co-Operative Credit Society Limited.',
    address: 'Avenue A, Sahakari Sadan, Sector-C, AT Post:Bhilai Nagar,Dist:DURG-490006',
    regNo: 'A.R/DRG/1796',
    tel: '0788-2298736'
  });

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
      const response = await apiService.post('/rd/statement', {
        memberNo,
        fromDate: fromDate.format('YYYY-MM-DD'),
        toDate: toDate.format('YYYY-MM-DD')
      });

      if (response.success && response.data) {
        const data = Array.isArray(response.data) ? response.data : [];
        setReportData(data);
        if (data.length > 0) {
          await showDialog('info', 'Success', `Found ${data.length} RD accounts`);
        } else {
          await showDialog('info', 'No Data', 'No RD accounts found for this member');
        }
      } else {
        setReportData([]);
        await showDialog('error', 'Error', response.error || 'Failed to generate report');
      }
    } catch (error) {
      console.error('Failed to generate RD statement', error);
      await showDialog('error', 'Error', 'Failed to generate RD statement');
      setReportData([]);
    } finally {
      setLoading(false);
    }
  }, [memberNo, fromDate, toDate]);

  const handleReset = useCallback(() => {
    setMemberNo('');
    setFromDate(dayjs().startOf('year'));
    setToDate(dayjs());
    setReportData([]);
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
    if (!reportData || reportData.length === 0) {
      return { accounts: 0, totalDeposited: 0, totalMaturity: 0 };
    }

    return {
      accounts: reportData.length,
      totalDeposited: reportData.reduce((sum, acc) => sum + (acc.totalDeposited || 0), 0),
      totalMaturity: reportData.reduce((sum, acc) => sum + (acc.maturityAmount || 0), 0)
    };
  }, [reportData]);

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
        
        .legacy-rd-statement {
          font-family: 'Courier New', monospace;
          font-size: 11px;
          line-height: 1.5;
          background: white;
          padding: 16px;
        }
        .legacy-rd-statement .company-header {
          text-align: center;
          margin-bottom: 12px;
          background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
          padding: 8px;
          border-radius: 6px;
          border: 2px solid #f59e0b;
        }
        .legacy-rd-statement .company-name {
          font-weight: 900;
          font-size: 14px;
          color: #78350f;
          text-shadow: 1px 1px 0px #fef3c7;
        }
        .legacy-rd-statement .company-address {
          font-size: 10px;
          color: #92400e;
          margin-top: 4px;
        }
        .legacy-rd-statement .company-contact {
          font-size: 10px;
          color: #92400e;
          display: flex;
          justify-content: space-between;
          margin-top: 4px;
          font-weight: 600;
        }
        .legacy-rd-statement .report-title {
          text-align: center;
          font-weight: 900;
          font-size: 16px;
          margin: 12px 0;
          letter-spacing: 3px;
          color: #f59e0b;
          text-shadow: 2px 2px 0px #fef3c7;
          background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
          padding: 8px;
          border-radius: 6px;
          border: 2px solid #f59e0b;
        }
        .legacy-rd-statement .report-info {
          margin: 12px 0;
          padding: 8px;
          background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
          border-radius: 6px;
          border: 2px solid #f59e0b;
        }
        .legacy-rd-statement .info-row {
          display: flex;
          justify-content: space-between;
          font-size: 10px;
          color: #92400e;
          padding: 3px 0;
          font-weight: 600;
        }
        .legacy-rd-statement .info-label {
          font-weight: 800;
          color: #78350f;
        }
        .legacy-rd-statement .account-card {
          margin: 12px 0;
          padding: 12px;
          background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
          border: 2px solid #f59e0b;
          border-radius: 6px;
        }
        .legacy-rd-statement .account-header {
          display: flex;
          justify-content: space-between;
          padding: 6px 8px;
          background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
          color: white;
          font-weight: 900;
          font-size: 11px;
          border-radius: 4px;
          margin-bottom: 8px;
          text-shadow: 1px 1px 2px rgba(0,0,0,0.3);
        }
        .legacy-rd-statement .account-details {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 6px;
          font-size: 10px;
          color: #92400e;
        }
        .legacy-rd-statement .detail-row {
          display: flex;
          justify-content: space-between;
          padding: 4px 6px;
          background: white;
          border-radius: 3px;
          font-weight: 600;
        }
        .legacy-rd-statement .detail-label {
          font-weight: 800;
          color: #78350f;
        }
        .legacy-rd-statement .status-badge {
          display: inline-block;
          padding: 2px 8px;
          border-radius: 3px;
          font-size: 9px;
          font-weight: 800;
          text-transform: uppercase;
        }
        .legacy-rd-statement .status-active {
          background: #d1fae5;
          color: #065f46;
        }
        .legacy-rd-statement .status-closed {
          background: #fee2e2;
          color: #991b1b;
        }
        .legacy-rd-statement .total-row {
          display: flex;
          justify-content: space-between;
          font-weight: 900;
          padding: 10px 8px;
          margin-top: 12px;
          background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
          border: 2px solid #f59e0b;
          border-radius: 6px;
          font-size: 12px;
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
          background: #fcd34d;
          border-radius: 3px;
        }
        .custom-scrollbar-amber::-webkit-scrollbar-thumb:hover {
          background: #fbbf24;
        }
      `}</style>

      <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 via-amber-50/20 to-slate-50 font-sans overflow-hidden">
        {/* Ultra-Compact Header */}
        <div className="bg-white/90 backdrop-blur-sm border-b border-slate-200/60 px-3 py-1.5 flex items-center justify-between z-10 shadow-sm shrink-0 no-print">
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-br from-amber-600 to-amber-700 p-1.5 rounded-lg text-white shadow-md">
              <Wallet size={14} />
            </div>
            <div>
              <h1 className="text-xs font-black text-slate-800 tracking-tight leading-none">RD Statement</h1>
              <div className="flex items-center gap-1 mt-0.5 text-[8px] font-bold text-slate-400 uppercase tracking-wider leading-none">
                <User size={8} className="text-amber-500" /> Recurring Deposit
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
              disabled={reportData.length === 0}
            >
              Print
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
                    className="h-7 px-2 bg-amber-600 hover:bg-amber-700 text-white border-amber-600"
                    title="Open Member Lookup"
                  />
                </div>
              </div>
            </div>

            {/* Date Range */}
            <div className="bg-white/95 backdrop-blur-sm border border-amber-200/60 rounded-lg overflow-hidden shadow-sm">
              <div className="bg-gradient-to-r from-amber-600 to-amber-700 px-2 py-1 flex items-center gap-1">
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
              className="h-8 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 font-black uppercase tracking-wider text-[9px] mt-1 shadow-lg"
            >
              Generate
            </Button>
          </div>

          {/* RIGHT PANEL: Report */}
          <div className="flex-1 bg-white/95 backdrop-blur-sm border border-amber-200/60 rounded-lg shadow-sm flex flex-col overflow-hidden">
            <div className="bg-gradient-to-r from-amber-600 to-amber-700 px-3 py-1.5 flex items-center justify-between shrink-0 no-print">
              <div className="flex items-center gap-1.5">
                <div className="bg-white/20 p-1 rounded-md shadow-sm">
                  <FileText size={12} className="text-white" />
                </div>
                <div>
                  <h3 className="text-[10px] font-black text-white uppercase tracking-wide leading-none">RD Statement</h3>
                  <p className="text-[8px] font-bold text-amber-200 uppercase mt-0.5 tracking-tight leading-none">
                    Member: {memberNo}
                  </p>
                </div>
              </div>
              <div className="text-[9px] font-black text-white bg-white/20 px-2 py-0.5 rounded">
                {totals.accounts} Accounts
              </div>
            </div>

            <div className="flex-1 overflow-auto p-2 custom-scrollbar-amber bg-gradient-to-br from-white to-amber-50/10">
              <Spin spinning={loading} tip="Loading..." size="small">
                {reportData && reportData.length > 0 ? (
                  <div className="legacy-rd-statement">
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
                    <div className="report-title">RECURRING DEPOSIT STATEMENT</div>

                    {/* Report Info */}
                    <div className="report-info">
                      <div className="info-row">
                        <span className="info-label">Member No :-</span>
                        <span>{memberNo}</span>
                        <span className="info-label">Generated :-</span>
                        <span>{dayjs().format('DD-MMM-YYYY HH:mm')}</span>
                      </div>
                      <div className="info-row">
                        <span className="info-label">From Date :-</span>
                        <span>{fromDate.format('DD-MMM-YYYY')}</span>
                        <span className="info-label">To Date :-</span>
                        <span>{toDate.format('DD-MMM-YYYY')}</span>
                      </div>
                      <div className="info-row">
                        <span className="info-label">Total Accounts :-</span>
                        <span>{totals.accounts}</span>
                        <span className="info-label">Total Deposited :-</span>
                        <span>{formatCurrency(totals.totalDeposited)}</span>
                      </div>
                    </div>

                    {/* Account Cards */}
                    {reportData.map((account, idx) => (
                      <div key={idx} className="account-card">
                        <div className="account-header">
                          <span>Account: {account.accountNo}</span>
                          <span className={`status-badge ${account.status === 'ACTIVE' ? 'status-active' : 'status-closed'}`}>
                            {account.status}
                          </span>
                        </div>
                        <div className="account-details">
                          <div className="detail-row">
                            <span className="detail-label">Member Name:</span>
                            <span>{account.memberName}</span>
                          </div>
                          <div className="detail-row">
                            <span className="detail-label">Office:</span>
                            <span>{account.officeName || 'N/A'}</span>
                          </div>
                          <div className="detail-row">
                            <span className="detail-label">Monthly Amount:</span>
                            <span>{formatCurrency(account.monthlyAmount)}</span>
                          </div>
                          <div className="detail-row">
                            <span className="detail-label">Interest Rate:</span>
                            <span>{account.interestRate}%</span>
                          </div>
                          <div className="detail-row">
                            <span className="detail-label">Start Date:</span>
                            <span>{dayjs(account.depositDate).format('DD-MMM-YYYY')}</span>
                          </div>
                          <div className="detail-row">
                            <span className="detail-label">Maturity Date:</span>
                            <span>{dayjs(account.maturityDate).format('DD-MMM-YYYY')}</span>
                          </div>
                          <div className="detail-row">
                            <span className="detail-label">Tenure:</span>
                            <span>{account.tenureMonths || 'N/A'} Months</span>
                          </div>
                          <div className="detail-row">
                            <span className="detail-label">Installments Paid:</span>
                            <span>{account.installmentsPaid || 0}</span>
                          </div>
                          <div className="detail-row">
                            <span className="detail-label">Total Deposited:</span>
                            <span style={{ color: '#059669', fontWeight: 800 }}>{formatCurrency(account.totalDeposited)}</span>
                          </div>
                          <div className="detail-row">
                            <span className="detail-label">Maturity Amount:</span>
                            <span style={{ color: '#dc2626', fontWeight: 800 }}>{formatCurrency(account.maturityAmount || 0)}</span>
                          </div>
                        </div>
                      </div>
                    ))}

                    {/* Total Row */}
                    <div className="total-row">
                      <span>Total Accounts: {totals.accounts}</span>
                      <span>Total Deposited: {formatCurrency(totals.totalDeposited)}</span>
                      <span>Total Maturity: {formatCurrency(totals.totalMaturity)}</span>
                    </div>

                    {/* Print Footer */}
                    <div className="print-show mt-3 text-[8px] text-center text-slate-500">
                      Generated: {dayjs().format('DD-MMM-YYYY HH:mm')}
                    </div>
                  </div>
                ) : (
                  <div className="py-32 text-center">
                    <div className="w-20 h-20 bg-amber-50 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-inner">
                      <FileText className="text-4xl text-amber-200" />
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
            <div className="w-8 h-8 bg-amber-600 rounded-lg flex items-center justify-center shadow-md">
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

export default RDStatement;
