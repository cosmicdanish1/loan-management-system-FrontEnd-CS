import React, { useState, useCallback, useMemo } from 'react';
import {
  FileText,
  Printer,
  Search,
  RotateCcw,
  Wallet,
  Users,
  User
} from 'lucide-react';
import { ConfigProvider, Button, Spin, Input, Modal } from 'antd';
import { apiService } from '../../../../services/api';
import dayjs from 'dayjs';

const showDialog = async (type: 'info' | 'warning' | 'error', title: string, detail: string): Promise<void> => {
  if ((window as any).electronAPI?.showMessageBox) {
    await (window as any).electronAPI.showMessageBox({ type, title: 'electron-react-ts', message: title, detail, buttons: ['OK'], defaultId: 0 });
  }
};
import MemberLookup from '../../../../components/shared/MemberLookup/MemberLookup';

interface BalanceItem {
  memberNo: string;
  memberName: string;
  currentBalance: number;
}

const AccountBalance: React.FC = () => {
  const [accountNoFrom, setAccountNoFrom] = useState<string>('');
  const [accountNoTo, setAccountNoTo] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState<BalanceItem[]>([]);
  const [showLookup, setShowLookup] = useState<boolean>(false);
  const [lookupField, setLookupField] = useState<'from' | 'to'>('from');

  const [societyInfo] = useState({
    name: 'Espat Karmchari Co-Operative Credit Society Limited.',
    address: 'Avenue A, Sahakari Sadan, Sector-C, AT Post:Bhilai Nagar,Dist:DURG-490006',
    regNo: 'A.R/DRG/1796',
    tel: '0788-2298736'
  });

  const handleMemberSelect = useCallback((member: any) => {
    const memberNo = member.memberNo || member.mbno;
    if (lookupField === 'from') {
      setAccountNoFrom(memberNo);
    } else {
      setAccountNoTo(memberNo);
    }
    setShowLookup(false);
  }, [lookupField]);

  const openLookup = useCallback((field: 'from' | 'to') => {
    setLookupField(field);
    setShowLookup(true);
  }, []);

  const handleGenerate = useCallback(async () => {
    if (!accountNoFrom || !accountNoTo) {
      await showDialog('warning', 'Validation', 'Please enter From and To Account Numbers');
      return;
    }

    setLoading(true);
    try {
      const response = await apiService.get('/reports/member-balance-range', {
        params: {
          fromAccountNo: accountNoFrom,
          toAccountNo: accountNoTo
        }
      });

      if (response.success && response.data) {
        const data = Array.isArray(response.data) ? response.data : [];
        setReportData(data);
        if (data.length > 0) {
          await showDialog('info', 'Success', `Found ${data.length} members`);
        } else {
          await showDialog('info', 'No Data', 'No members found in this range');
        }
      } else {
        setReportData([]);
        await showDialog('error', 'Error', response.error || 'Failed to generate report');
      }
    } catch (error) {
      console.error('Failed to generate report', error);
      await showDialog('error', 'Error', 'Failed to generate report');
      setReportData([]);
    } finally {
      setLoading(false);
    }
  }, [accountNoFrom, accountNoTo]);

  const handleReset = useCallback(() => {
    setAccountNoFrom('');
    setAccountNoTo('');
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

  const handleExportCSV = useCallback(async () => {
    if (!reportData || reportData.length === 0) {
      await showDialog('warning', 'No Data', 'No data to export');
      return;
    }

    const headers = ['Member No', 'Member Name', 'Current Balance'];
    const rows = reportData.map(item => [
      item.memberNo,
      item.memberName,
      item.currentBalance.toFixed(2)
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `AccountBalance_${accountNoFrom}_${accountNoTo}_${dayjs().format('YYYYMMDD')}.csv`;
    link.click();
    await showDialog('info', 'Success', 'CSV exported');
  }, [reportData, accountNoFrom, accountNoTo]);

  const totals = useMemo(() => {
    if (!reportData || reportData.length === 0) {
      return { count: 0, balance: 0 };
    }

    return {
      count: reportData.length,
      balance: reportData.reduce((sum, item) => sum + (item.currentBalance || 0), 0)
    };
  }, [reportData]);

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#0ea5e9',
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
        
        .legacy-account-balance {
          font-family: 'Courier New', monospace;
          font-size: 11px;
          line-height: 1.5;
          background: white;
          padding: 16px;
        }
        .legacy-account-balance .company-header {
          text-align: center;
          margin-bottom: 12px;
          background: linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%);
          padding: 8px;
          border-radius: 6px;
          border: 2px solid #0ea5e9;
        }
        .legacy-account-balance .company-name {
          font-weight: 900;
          font-size: 14px;
          color: #0c4a6e;
          text-shadow: 1px 1px 0px #e0f2fe;
        }
        .legacy-account-balance .company-address {
          font-size: 10px;
          color: #075985;
          margin-top: 4px;
        }
        .legacy-account-balance .company-contact {
          font-size: 10px;
          color: #075985;
          display: flex;
          justify-content: space-between;
          margin-top: 4px;
          font-weight: 600;
        }
        .legacy-account-balance .report-title {
          text-align: center;
          font-weight: 900;
          font-size: 16px;
          margin: 12px 0;
          letter-spacing: 3px;
          color: #0ea5e9;
          text-shadow: 2px 2px 0px #e0f2fe;
          background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
          padding: 8px;
          border-radius: 6px;
          border: 2px solid #0ea5e9;
        }
        .legacy-account-balance .report-info {
          margin: 12px 0;
          padding: 8px;
          background: linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%);
          border-radius: 6px;
          border: 2px solid #0ea5e9;
        }
        .legacy-account-balance .info-row {
          display: flex;
          justify-content: space-between;
          font-size: 10px;
          color: #075985;
          padding: 3px 0;
          font-weight: 600;
        }
        .legacy-account-balance .info-label {
          font-weight: 800;
          color: #0c4a6e;
        }
        .legacy-account-balance .table-header {
          display: flex;
          justify-content: space-between;
          font-weight: 900;
          padding: 8px 4px;
          background: linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%);
          color: white;
          margin: 12px 0 6px 0;
          font-size: 11px;
          border-radius: 6px;
          text-shadow: 1px 1px 2px rgba(0,0,0,0.3);
        }
        .legacy-account-balance .table-row {
          display: flex;
          justify-content: space-between;
          padding: 6px 4px;
          border-bottom: 1px solid #bae6fd;
          font-size: 10px;
          color: #075985;
          font-weight: 600;
          transition: all 0.2s;
        }
        .legacy-account-balance .table-row:nth-child(even) {
          background: #f0f9ff;
        }
        .legacy-account-balance .table-row:hover {
          background: #e0f2fe;
          transform: translateX(4px);
          border-left: 3px solid #0ea5e9;
        }
        .legacy-account-balance .col-mbno { width: 20%; color: #1e40af; font-weight: 700; }
        .legacy-account-balance .col-name { width: 50%; color: #1e293b; font-weight: 700; }
        .legacy-account-balance .col-balance { width: 25%; text-align: right; font-weight: 800; }
        .legacy-account-balance .col-balance.positive { color: #059669; }
        .legacy-account-balance .col-balance.negative { color: #dc2626; }
        .legacy-account-balance .total-row {
          display: flex;
          justify-content: space-between;
          font-weight: 900;
          padding: 10px 4px;
          margin-top: 8px;
          background: linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%);
          border: 2px solid #0ea5e9;
          border-radius: 6px;
          font-size: 12px;
          color: #0c4a6e;
        }
        .legacy-account-balance .total-row .col-balance {
          font-size: 14px;
        }
        
        .custom-scrollbar-sky::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        .custom-scrollbar-sky::-webkit-scrollbar-track {
          background: #f8fafc;
          border-radius: 3px;
        }
        .custom-scrollbar-sky::-webkit-scrollbar-thumb {
          background: #7dd3fc;
          border-radius: 3px;
        }
        .custom-scrollbar-sky::-webkit-scrollbar-thumb:hover {
          background: #38bdf8;
        }
      `}</style>

      <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 via-sky-50/20 to-slate-50 font-sans overflow-hidden">
        {/* Ultra-Compact Header */}
        <div className="bg-white/90 backdrop-blur-sm border-b border-slate-200/60 px-3 py-1.5 flex items-center justify-between z-10 shadow-sm shrink-0 no-print">
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-br from-sky-600 to-sky-700 p-1.5 rounded-lg text-white shadow-md">
              <Wallet size={14} />
            </div>
            <div>
              <h1 className="text-xs font-black text-slate-800 tracking-tight leading-none">Account Balance</h1>
              <div className="flex items-center gap-1 mt-0.5 text-[8px] font-bold text-slate-400 uppercase tracking-wider leading-none">
                <Users size={8} className="text-sky-500" /> Member Balance Report
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              icon={<RotateCcw size={11} />}
              size="small"
              className="h-7 px-2 rounded-lg text-[9px] font-bold uppercase tracking-wide border-slate-200 hover:border-sky-500 hover:text-sky-600"
              onClick={handleReset}
            >
              Reset
            </Button>
            <Button
              icon={<Printer size={11} />}
              size="small"
              className="h-7 px-2 rounded-lg text-[9px] font-bold uppercase tracking-wide border-slate-200 hover:border-sky-500 hover:text-sky-600"
              onClick={handlePrint}
              disabled={reportData.length === 0}
            >
              Print
            </Button>
            <Button
              type="primary"
              icon={<FileText size={11} />}
              size="small"
              className="h-7 px-3 bg-gradient-to-r from-sky-600 to-sky-700 hover:from-sky-700 hover:to-sky-800 rounded-lg text-[9px] font-bold uppercase tracking-wide shadow-md"
              onClick={handleExportCSV}
              disabled={reportData.length === 0}
            >
              CSV
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-hidden p-2 flex gap-2">

          {/* LEFT SIDEBAR: Ultra-Compact Filters (260px) */}
          <div className="w-[260px] flex flex-col gap-2 shrink-0 no-print overflow-y-auto custom-scrollbar-sky">

            {/* From Member */}
            <div className="bg-white/95 backdrop-blur-sm border border-sky-200/60 rounded-lg overflow-hidden shadow-sm">
              <div className="bg-gradient-to-r from-sky-600 to-sky-700 px-2 py-1 flex items-center gap-1">
                <User size={10} className="text-white" />
                <h3 className="text-[9px] font-black text-white tracking-wide uppercase">From Member</h3>
              </div>
              <div className="p-2">
                <div className="flex gap-1">
                  <Input
                    value={accountNoFrom}
                    onChange={e => setAccountNoFrom(e.target.value)}
                    placeholder="Member No"
                    size="small"
                    className="flex-1 h-7 text-[10px] font-semibold"
                  />
                  <Button
                    icon={<Users size={11} />}
                    size="small"
                    onClick={() => openLookup('from')}
                    className="h-7 px-2 bg-sky-600 hover:bg-sky-700 text-white border-sky-600"
                    title="Open Member Lookup"
                  />
                </div>
              </div>
            </div>

            {/* To Member */}
            <div className="bg-white/95 backdrop-blur-sm border border-sky-200/60 rounded-lg overflow-hidden shadow-sm">
              <div className="bg-gradient-to-r from-sky-600 to-sky-700 px-2 py-1 flex items-center gap-1">
                <User size={10} className="text-white" />
                <h3 className="text-[9px] font-black text-white tracking-wide uppercase">To Member</h3>
              </div>
              <div className="p-2">
                <div className="flex gap-1">
                  <Input
                    value={accountNoTo}
                    onChange={e => setAccountNoTo(e.target.value)}
                    placeholder="Member No"
                    size="small"
                    className="flex-1 h-7 text-[10px] font-semibold"
                  />
                  <Button
                    icon={<Users size={11} />}
                    size="small"
                    onClick={() => openLookup('to')}
                    className="h-7 px-2 bg-sky-600 hover:bg-sky-700 text-white border-sky-600"
                    title="Open Member Lookup"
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
              className="h-8 bg-gradient-to-r from-sky-600 to-sky-700 hover:from-sky-700 hover:to-sky-800 font-black uppercase tracking-wider text-[9px] mt-1 shadow-lg"
            >
              Generate
            </Button>
          </div>

          {/* RIGHT PANEL: Report */}
          <div className="flex-1 bg-white/95 backdrop-blur-sm border border-sky-200/60 rounded-lg shadow-sm flex flex-col overflow-hidden">
            <div className="bg-gradient-to-r from-sky-600 to-sky-700 px-3 py-1.5 flex items-center justify-between shrink-0 no-print">
              <div className="flex items-center gap-1.5">
                <div className="bg-white/20 p-1 rounded-md shadow-sm">
                  <FileText size={12} className="text-white" />
                </div>
                <div>
                  <h3 className="text-[10px] font-black text-white uppercase tracking-wide leading-none">Account Balance</h3>
                  <p className="text-[8px] font-bold text-sky-200 uppercase mt-0.5 tracking-tight leading-none">
                    {accountNoFrom} - {accountNoTo}
                  </p>
                </div>
              </div>
              <div className="text-[9px] font-black text-white bg-white/20 px-2 py-0.5 rounded">
                {totals.count} Members
              </div>
            </div>

            <div className="flex-1 overflow-auto p-2 custom-scrollbar-sky bg-gradient-to-br from-white to-sky-50/10">
              <Spin spinning={loading} tip="Loading..." size="small">
                {reportData && reportData.length > 0 ? (
                  <div className="legacy-account-balance">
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
                    <div className="report-title">ACCOUNT BALANCE REPORT</div>

                    {/* Report Info */}
                    <div className="report-info">
                      <div className="info-row">
                        <span className="info-label">From Member :-</span>
                        <span>{accountNoFrom}</span>
                        <span className="info-label">To Member :-</span>
                        <span>{accountNoTo}</span>
                      </div>
                      <div className="info-row">
                        <span className="info-label">Generated :-</span>
                        <span>{dayjs().format('DD-MMM-YYYY HH:mm')}</span>
                        <span className="info-label">Total Members :-</span>
                        <span>{totals.count}</span>
                      </div>
                    </div>

                    {/* Table Header */}
                    <div className="table-header">
                      <span className="col-mbno">Member No</span>
                      <span className="col-name">Member Name</span>
                      <span className="col-balance">Current Balance</span>
                    </div>

                    {/* Table Rows */}
                    {reportData.map((item, idx) => (
                      <div key={idx} className="table-row">
                        <span className="col-mbno">{item.memberNo}</span>
                        <span className="col-name">{item.memberName}</span>
                        <span className={`col-balance ${item.currentBalance >= 0 ? 'positive' : 'negative'}`}>
                          {formatCurrency(item.currentBalance)}
                        </span>
                      </div>
                    ))}

                    {/* Total Row */}
                    <div className="total-row">
                      <span className="col-mbno"></span>
                      <span className="col-name">Total : - ({totals.count} Members)</span>
                      <span className={`col-balance ${totals.balance >= 0 ? 'positive' : 'negative'}`}>
                        {formatCurrency(totals.balance)}
                      </span>
                    </div>

                    {/* Print Footer */}
                    <div className="print-show mt-3 text-[8px] text-center text-slate-500">
                      Generated: {dayjs().format('DD-MMM-YYYY HH:mm')}
                    </div>
                  </div>
                ) : (
                  <div className="py-32 text-center">
                    <div className="w-20 h-20 bg-sky-50 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-inner">
                      <FileText className="text-4xl text-sky-200" />
                    </div>
                    <h4 className="text-slate-400 font-black text-xs uppercase tracking-wider">No Data</h4>
                    <p className="text-slate-300 text-[10px] mt-1 font-semibold">Enter member range and generate report</p>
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
            <div className="w-8 h-8 bg-sky-600 rounded-lg flex items-center justify-center shadow-md">
              <Users size={16} className="text-white" />
            </div>
            <div>
              <div className="text-sm font-black text-slate-800">Member Lookup</div>
              <div className="text-[9px] text-slate-400 font-bold uppercase tracking-wide">
                Select {lookupField === 'from' ? 'From' : 'To'} Member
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

export default AccountBalance;
