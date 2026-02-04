import React, { useState, useEffect, useMemo } from 'react';
import { Select, Card, Row, Col, Button, Table, message, ConfigProvider, Spin, Checkbox } from 'antd';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users, UserCheck, UserMinus, Search, Printer, RefreshCcw,
  Filter, MapPin, Building2, LayoutGrid, ListFilter,
  ArrowRight, ShieldCheck, Download, Calendar, Info, Settings2
} from 'lucide-react';
import dayjs from 'dayjs';
import { apiService } from '../../../../../../services/api';

const { Option } = Select;

interface MemberData {
  key: string;
  memberNo: string;
  memberName: string;
  designation: string;
  officeName: string;
  officeNo: string;
  basicPay: number;
  membershipDate: string;
  isActive: boolean;
  shareBalance: number;
}

const VotersWithdrawalList: React.FC = () => {
  const [selectedDivision, setSelectedDivision] = useState<string>('');
  const [selectedBranch, setSelectedBranch] = useState<string>('');
  const [selectedMemberList, setSelectedMemberList] = useState<string>('ACTIVE');
  const [sortBy, setSortBy] = useState<string>('MBNO');
  const [loading, setLoading] = useState<boolean>(false);
  const [data, setData] = useState<MemberData[]>([]);
  const [divisions, setDivisions] = useState<string[]>([]);
  const [branches, setBranches] = useState<string[]>([]);

  // Fetch unique divisions and branches on mount
  useEffect(() => {
    fetchFilters();
  }, []);

  const fetchFilters = async () => {
    try {
      const response = await apiService.getVotersList();
      if (response.success && Array.isArray(response.data)) {
        const uniqueDivisions = [...new Set(response.data.map((m: any) => m.officeName).filter(Boolean))];
        const uniqueBranches = [...new Set(response.data.map((m: any) => String(m.officeNo)).filter(Boolean))];
        setDivisions(uniqueDivisions.sort());
        setBranches(uniqueBranches.sort());
      }
    } catch (error) {
      console.error('Error fetching filters:', error);
    }
  };

  const handleSearch = async () => {
    setLoading(true);
    try {
      const response = await apiService.getVotersList(
        selectedDivision,
        selectedBranch,
        selectedMemberList,
        sortBy
      );

      if (response.success && Array.isArray(response.data)) {
        setData(response.data);
        message.success({
          content: `Voters Ledger Synchronized: ${response.data.length} Records`,
          icon: <ShieldCheck className="text-emerald-500" size={16} />,
          className: "font-bold text-[11px] uppercase"
        });
      } else {
        setData([]);
        message.error('Data pull failed. Verify gateway connection.');
      }
    } catch (error) {
      console.error('Search error:', error);
      message.error('System synchronization timeout.');
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const totals = useMemo(() => ({
    total: data.length,
    active: data.filter(d => d.isActive).length,
    inactive: data.filter(d => !d.isActive).length,
    totalShares: data.reduce((acc, curr) => acc + (curr.shareBalance || 0), 0)
  }), [data]);

  const handlePrint = () => {
    if (data.length === 0) {
      message.warning('No operational data to export.');
      return;
    }

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Official Voter & Membership Register</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;800&family=JetBrains+Mono:wght@500&display=swap');
          
          body { font-family: 'Outfit', sans-serif; padding: 40px; color: #1e293b; background: white; }
          .header { border-bottom: 3px double #0f172a; padding-bottom: 25px; margin-bottom: 35px; text-align: center; }
          .logo-text { font-size: 28px; font-weight: 800; color: #0f172a; letter-spacing: -1px; text-transform: uppercase; margin: 0; }
          .subtitle { font-size: 14px; font-weight: 600; color: #64748b; margin-top: 5px; text-transform: uppercase; letter-spacing: 2px; }
          
          .meta-grid { display: grid; grid-template-cols: repeat(4, 1fr); gap: 20px; margin-bottom: 30px; }
          .meta-box { border: 1px solid #e2e8f0; padding: 15px; border-radius: 12px; }
          .meta-label { font-size: 9px; font-weight: 800; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; }
          .meta-value { font-size: 16px; font-weight: 700; color: #0f172a; margin-top: 4px; }
          
          table { width: 100%; border-collapse: collapse; margin-top: 10px; }
          th { background: #0f172a; color: white; text-align: left; padding: 12px 15px; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; }
          td { padding: 12px 15px; border-bottom: 1px solid #f1f5f9; font-size: 12px; font-weight: 500; }
          tr:nth-child(even) { background: #f8fafc; }
          
          .mono { font-family: 'JetBrains Mono', monospace; font-weight: 600; font-size: 11px; }
          .status { padding: 4px 8px; border-radius: 6px; font-size: 9px; font-weight: 800; text-transform: uppercase; }
          .status-active { background: #dcfce7; color: #166534; }
          .status-inactive { background: #fee2e2; color: #991b1b; }
          
          footer { position: fixed; bottom: 40px; left: 40px; right: 40px; border-top: 1px solid #e2e8f0; padding-top: 20px; display: flex; justify-content: space-between; font-size: 10px; font-weight: 600; color: #94a3b8; text-transform: uppercase; }
          @page { size: A4 landscape; margin: 15mm; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="logo-text">Espat Society Member Register</div>
          <div class="subtitle">Voters & Withdrawal Ledger • ${selectedMemberList} Records</div>
        </div>

        <div class="meta-grid">
          <div class="meta-box"><div class="meta-label">Total Records</div><div class="meta-value">${totals.total}</div></div>
          <div class="meta-box"><div class="meta-label">Active Voters</div><div class="meta-value">${totals.active}</div></div>
          <div class="meta-box"><div class="meta-label">Resigned/Withdrawn</div><div class="meta-value">${totals.inactive}</div></div>
          <div class="meta-box"><div class="meta-label">Total Share Value</div><div class="meta-value">₹${totals.totalShares.toLocaleString('en-IN')}</div></div>
        </div>

        <table>
          <thead>
            <tr>
              <th width="5%">SNo</th>
              <th width="8%">Member No</th>
              <th width="22%">Full Name</th>
              <th width="20%">Designation</th>
              <th width="15%">Office/Division</th>
              <th width="10%">Join Date</th>
              <th width="10%">Shares</th>
              <th width="10%">Status</th>
            </tr>
          </thead>
          <tbody>
            ${data.map((m, i) => `
              <tr>
                <td class="mono">${i + 1}</td>
                <td class="mono">${m.memberNo}</td>
                <td style="font-weight: 700;">${m.memberName}</td>
                <td>${m.designation}</td>
                <td>${m.officeName}</td>
                <td class="mono">${m.membershipDate ? dayjs(m.membershipDate).format('DD-MM-YYYY') : '-'}</td>
                <td class="mono">₹${m.shareBalance.toLocaleString('en-IN')}</td>
                <td><span class="status ${m.isActive ? 'status-active' : 'status-inactive'}">${m.isActive ? 'ACTIVE' : 'INACTIVE'}</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <footer>
          <div>Generated by Audit Sentinel System • ${dayjs().format('DD MMM YYYY HH:mm')}</div>
          <div>Page 1 of 1</div>
        </footer>
        
        <script>window.onload = () => { window.print(); window.close(); }</script>
      </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
  };

  const columns = [
    {
      title: 'Member Ident',
      key: 'ident',
      width: 140,
      render: (m: MemberData) => (
        <div className="flex flex-col">
          <span className="font-mono text-[11px] font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full w-fit">
            #{m.memberNo}
          </span>
          <span className="text-[9px] font-black text-slate-400 mt-1 uppercase tracking-tight">System Object ID</span>
        </div>
      )
    },
    {
      title: 'Full Legal Name',
      dataIndex: 'memberName',
      key: 'memberName',
      render: (val: string, m: MemberData) => (
        <div className="flex flex-col">
          <span className="font-black text-slate-800 text-[13px] tracking-tight">{val || 'Unnamed Member'}</span>
          <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
            <ShieldCheck size={10} className="text-indigo-400" /> {m.designation || 'General Member'}
          </span>
        </div>
      )
    },
    {
      title: 'Allocation Hub',
      key: 'allocation',
      width: 200,
      render: (m: MemberData) => (
        <div className="flex flex-col">
          <span className="text-[11px] font-black text-slate-700 uppercase tracking-tighter">{m.officeName || 'Central Hub'}</span>
          <div className="flex items-center gap-1.5 mt-0.5">
            <MapPin size={10} className="text-slate-300" />
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Office: {m.officeNo || 'SEC-01'}</span>
          </div>
        </div>
      )
    },
    {
      title: 'Seniority Date',
      dataIndex: 'membershipDate',
      key: 'membershipDate',
      width: 140,
      render: (val: string) => (
        <div className="flex flex-col">
          <span className="font-mono text-[11px] font-bold text-slate-600 italic">
            {val ? dayjs(val).format('DD MMM, YYYY') : 'Not Recorded'}
          </span>
          <span className="text-[9px] font-black text-slate-400 flex items-center gap-1 uppercase">
            <Calendar size={10} /> Date of Entry
          </span>
        </div>
      )
    },
    {
      title: 'Equity Stance',
      dataIndex: 'shareBalance',
      key: 'shareBalance',
      align: 'right' as const,
      width: 150,
      render: (v: number) => (
        <div className="flex flex-col items-end">
          <span className="text-[14px] font-black text-indigo-700 tracking-tighter">
            ₹{v.toLocaleString('en-IN')}
          </span>
          <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Share Capital</span>
        </div>
      )
    },
    {
      title: 'Operational Status',
      dataIndex: 'isActive',
      key: 'isActive',
      width: 120,
      align: 'center' as const,
      render: (val: boolean) => (
        <div className={`px-3 py-1.5 rounded-xl border flex items-center gap-2 justify-center transition-all ${val
            ? 'bg-emerald-50 border-emerald-100 text-emerald-700 shadow-sm shadow-emerald-50'
            : 'bg-rose-50 border-rose-100 text-rose-700 grayscale italic'
          }`}>
          {val ? <UserCheck size={12} strokeWidth={3} /> : <UserMinus size={12} strokeWidth={3} />}
          <span className="text-[9px] font-black uppercase tracking-widest">{val ? 'Active / Voter' : 'Withdrawn'}</span>
        </div>
      )
    }
  ];

  const MetricCard = ({ title, value, sub, icon: Icon, color, trend }: any) => (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white border border-slate-200 p-5 rounded-[2rem] shadow-sm relative overflow-hidden group hover:shadow-xl hover:border-indigo-200 transition-all flex-1 min-w-[240px]"
    >
      <div className={`absolute top-0 right-0 p-6 opacity-5 group-hover:scale-110 transition-transform ${color}`}>
        <Icon size={80} />
      </div>
      <div className="flex items-start justify-between relative z-10">
        <div className={`p-3 rounded-2xl ${color} bg-opacity-10 mb-4`}>
          <Icon size={20} className={color} />
        </div>
        {trend && (
          <div className="bg-emerald-50 text-emerald-600 px-2.5 py-1 rounded-full text-[9px] font-black flex items-center gap-1">
            LIVE DATA
          </div>
        )}
      </div>
      <div className="space-y-1 relative z-10">
        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">{title}</h3>
        <div className="flex items-baseline gap-1.5">
          <span className="text-3xl font-black text-slate-800 tracking-tight leading-none italic">{value}</span>
          <span className="text-[10px] font-bold text-slate-400 uppercase">{sub}</span>
        </div>
      </div>
    </motion.div>
  );

  return (
    <ConfigProvider theme={{ token: { colorPrimary: '#4f46e5', borderRadius: 12 } }}>
      <div className="min-h-screen bg-[#f8fbff] flex flex-col font-sans selection:bg-indigo-100 selection:text-indigo-600">
        {/* Flat Professional Header */}
        <div className="bg-white/80 backdrop-blur-md border-b border-slate-200 px-8 py-5 flex items-center justify-between sticky top-0 z-50 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="bg-indigo-600 p-3 rounded-2xl text-white shadow-lg shadow-indigo-100 ring-4 ring-indigo-50">
              <Users size={24} strokeWidth={2.5} />
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-800 tracking-tight leading-none uppercase italic">5.2.1 Voters & Withdrawal Registry</h1>
              <div className="flex items-center gap-2 mt-1.5 font-bold text-[10px] text-slate-400 uppercase tracking-[0.2em] leading-none">
                <Building2 size={12} className="text-indigo-500" /> Professional Audit Sector • ESPAT Society
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              onClick={handlePrint}
              disabled={data.length === 0}
              className="h-10 px-5 bg-white hover:bg-slate-50 border-slate-200 rounded-2xl text-[10px] font-black flex items-center gap-2 uppercase tracking-widest transition-all hover:border-indigo-400"
            >
              <Printer size={16} />
              Generate Ledger
            </Button>
            <button
              onClick={handleSearch}
              disabled={loading}
              className="h-10 px-6 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-[10px] font-black shadow-lg shadow-indigo-100 transition-all flex items-center gap-2 transform active:scale-95 uppercase tracking-widest disabled:opacity-50"
            >
              {loading ? <RefreshCcw size={16} className="animate-spin" /> : <Search size={16} />}
              Synchronize Database
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-8 max-w-[1600px] mx-auto w-full space-y-8">

          {/* Metrics Strip */}
          <div className="flex flex-wrap gap-6">
            <MetricCard title="Total Repository" value={totals.total} sub="Members" icon={Users} color="text-indigo-600" trend />
            <MetricCard title="Active Voters" value={totals.active} sub="Personnel" icon={UserCheck} color="text-emerald-600" />
            <MetricCard title="Withdrawals" value={totals.inactive} sub="Accounts" icon={UserMinus} color="text-rose-600" />
            <MetricCard title="Equity Pool" value={`₹${(totals.totalShares / 100000).toFixed(1)}L`} sub="Total" icon={LayoutGrid} color="text-amber-600" />
          </div>

          {/* Control & Data Section */}
          <div className="grid grid-cols-1 xl:grid-cols-4 gap-8 items-start">

            {/* Glassmorphic Control Panel */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="xl:col-span-1 space-y-6 sticky top-28"
            >
              <div className="bg-white/70 backdrop-blur-xl border border-white p-8 rounded-[2.5rem] shadow-xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1.5 bg-indigo-500" />

                <div className="flex items-center gap-3 mb-8">
                  <Settings2 className="text-indigo-500" size={20} />
                  <h2 className="text-lg font-black text-slate-800 uppercase tracking-tight italic">Registry Filters</h2>
                </div>

                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Division Segment</label>
                    <Select
                      placeholder="Show All Segments"
                      className="w-full custom-portal-select h-10 rounded-xl"
                      value={selectedDivision}
                      onChange={setSelectedDivision}
                      allowClear
                    >
                      {divisions.map(d => <Option key={d} value={d} className="font-bold text-xs uppercase">{d}</Option>)}
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Branch Code</label>
                    <Select
                      placeholder="Consolidated Branches"
                      className="w-full h-10"
                      value={selectedBranch}
                      onChange={setSelectedBranch}
                      allowClear
                    >
                      {branches.map(b => <Option key={b} value={b} className="font-bold text-xs">OFFICE - {b}</Option>)}
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Membership Status</label>
                    <Select
                      className="w-full h-10"
                      value={selectedMemberList}
                      onChange={setSelectedMemberList}
                    >
                      <Option value="ACTIVE" className="font-bold text-xs uppercase">🟢 Active Personnel</Option>
                      <Option value="INACTIVE" className="font-bold text-xs uppercase">🔴 Withdrawn / Resigned</Option>
                      <Option value="ALL" className="font-bold text-xs uppercase">🔵 Full Master Registry</Option>
                    </Select>
                  </div>

                  <div className="h-px bg-slate-100 my-4" />

                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Sorting Sequence</label>
                    <div className="grid grid-cols-1 gap-2">
                      {[
                        { id: 'MBNO', label: 'Numerical (M.No)', icon: ListFilter },
                        { id: 'NAME', label: 'Alphabetical (A-Z)', icon: LayoutGrid },
                        { id: 'DOJ', label: 'Seniority (Newest)', icon: Calendar }
                      ].map(t => (
                        <button
                          key={t.id}
                          onClick={() => setSortBy(t.id)}
                          className={`flex items-center justify-between p-3 rounded-xl border transition-all ${sortBy === t.id
                              ? 'bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-100'
                              : 'bg-white border-slate-100 text-slate-500 hover:border-indigo-300'
                            }`}
                        >
                          <div className="flex items-center gap-3">
                            <t.icon size={14} strokeWidth={3} />
                            <span className="text-[10px] font-black uppercase tracking-wider">{t.label}</span>
                          </div>
                          {sortBy === t.id && <ShieldCheck size={12} strokeWidth={3} />}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-10 p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100">
                  <div className="flex gap-3">
                    <Info className="text-indigo-400 shrink-0" size={16} />
                    <p className="text-[10px] font-bold text-indigo-700 leading-relaxed uppercase">
                      All audit reports are subject to board verification. Ensure filters are applied before final generation.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Data Table Section */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="xl:col-span-3 space-y-6"
            >
              <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-xl overflow-hidden relative min-h-[600px]">
                <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                  <div className="flex items-center gap-3">
                    <ListFilter className="text-indigo-500" size={20} />
                    <h2 className="text-lg font-black text-slate-800 uppercase tracking-tight italic">Registry Result Set</h2>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest px-4 py-1.5 bg-white border border-slate-200 rounded-full">
                      {data.length} Global Records FOUND
                    </span>
                  </div>
                </div>

                <div className="p-0 overflow-x-auto">
                  <Table
                    dataSource={data}
                    columns={columns}
                    rowKey="memberNo"
                    loading={loading}
                    pagination={{
                      pageSize: 15,
                      showTotal: (total) => <span className="text-[10px] font-black uppercase text-slate-400">Total Synchronized: {total} Records</span>,
                      className: "px-8 py-6"
                    }}
                    className="audit-table-v2"
                    locale={{
                      emptyText: (
                        <div className="py-32 flex flex-col items-center justify-center space-y-4">
                          <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center text-slate-200">
                            <Users size={40} />
                          </div>
                          <div className="text-center">
                            <h3 className="text-sm font-black text-slate-700 uppercase tracking-widest italic">No Records Pulled</h3>
                            <p className="text-[11px] font-bold text-slate-400 mt-1 uppercase">Adjust filters and synchronize the database to view registry</p>
                          </div>
                          <Button
                            onClick={handleSearch}
                            type="primary"
                            className="bg-indigo-600 h-10 px-8 rounded-xl font-black text-[10px] uppercase tracking-widest transform active:scale-95"
                          >
                            Initialize Registry
                          </Button>
                        </div>
                      )
                    }}
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Institutional Footer */}
        <div className="bg-white border-t border-slate-200 px-8 py-4 flex items-center justify-between shrink-0 opacity-60">
          <div className="flex items-center gap-2">
            <Building2 size={12} className="text-slate-400" />
            <span className="text-[9px] font-black text-slate-500 uppercase tracking-tight italic">Trust Nagpur • Membership Governance Portal</span>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-1.5 text-indigo-500">
              <ShieldCheck size={12} />
              <span className="text-[9px] font-black uppercase">Official Audit Standard 2026.1</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-400">
              <span className="text-[9px] font-bold uppercase tracking-widest leading-none">VOTER_LEDGER_SYNC_SUCCESS</span>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .audit-table-v2 .ant-table { background: transparent !important; }
        .audit-table-v2 .ant-table-thead > tr > th { 
          background: #f8fbff !important; 
          border-bottom: 2px solid #eef2f6 !important;
          color: #94a3b8 !important;
          font-size: 10px !important;
          font-weight: 900 !important;
          text-transform: uppercase !important;
          letter-spacing: 0.15em !important;
          padding: 20px 24px !important;
        }
        .audit-table-v2 .ant-table-tbody > tr > td { 
          padding: 16px 24px !important; 
          border-bottom: 1px solid #f8fafc !important; 
        }
        .audit-table-v2 .ant-table-tbody > tr:hover > td { background: #fdfdff !important; }
        .ant-select-selector { border-radius: 12px !important; border: 1px solid #f1f5f9 !important; background: #f8fafc !important; font-weight: 700 !important; font-size: 12px !important; }
        .ant-select-selection-item { font-weight: 700 !important; font-size: 11px !important; text-transform: uppercase !important; color: #1e293b !important; }
      `}</style>
    </ConfigProvider>
  );
};

export default VotersWithdrawalList;
