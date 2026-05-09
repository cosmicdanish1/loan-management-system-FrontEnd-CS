// components/RDMasterForm.tsx

import React, { useState } from 'react';
import {
  ConfigProvider,
  Input,
  Select,
  DatePicker,
  Table,
  Checkbox,
  Modal,
  message
} from 'antd';
import {
  Landmark,
  User,
  Calendar,
  DollarSign,
  Users,
  Save,
  RotateCcw,
  Plus,
  Search,
  ShieldCheck,
  Building2,
  Info,
  X,
  Hash,
  Layout
} from 'lucide-react';
import { useSelector } from 'react-redux';
import { RootState } from '../../../../../store';
import type { RDMasterHookReturn } from '../interfaces/interface';
import MemberLookup from '../../../../../components/shared/MemberLookup/MemberLookup';
import { API_BASE_URL } from '../../../../../services/apiVersionConfig';

const { Option } = Select;
const { TextArea } = Input;

interface RDMasterFormProps extends RDMasterHookReturn { }

const RDMasterForm: React.FC<RDMasterFormProps> = ({
  data,
  updateMemberNo,
  updateAccountNo,
  updatePrefix,
  updateFirstName,
  updateMiddleName,
  updateLastName,
  updateDepositDate,
  updateOpeningBalance,
  updateDepositUnit,
  updateDepositPeriod,
  updateRate,
  updateAmount,
  updateMaturityDate,
  updateMaturityAmount,
  updateRecoveryThroughDemand,
  updateSpecialInstructions,
  addNominee,
  updateNominee,
  save,
  reset
}) => {
  const [showMemberLookup, setShowMemberLookup] = useState(false);

  const handleExit = () => {
    if (window.electron?.ipcRenderer) {
      window.electron.ipcRenderer.send('close-window');
    }
  };

  // When a member is selected from the lookup, populate name fields
  const handleMemberSelect = async (member: any) => {
    const memberNo = member.memberNo || member.mbno || member.memberNumber || '';
    updateMemberNo(String(memberNo));

    // Try to load full member details to populate name fields
    try {
      const response = await fetch(`${API_BASE_URL}/members/details/${memberNo}`);
      if (response.ok) {
        const result = await response.json();
        const d = result.data || result;
        updatePrefix(d.prefix || '');
        updateFirstName(d.f_name || d.firstName || '');
        updateMiddleName(d.m_name || d.middleName || '');
        updateLastName(d.l_name || d.lastName || '');
      }
    } catch {
      // Fallback: use data from lookup result directly
      const name = member.memberName || member.fullname || '';
      const parts = name.split(' ');
      updateFirstName(parts[0] || '');
      updateMiddleName(parts.length > 2 ? parts[1] : '');
      updateLastName(parts[parts.length - 1] || '');
    }

    setShowMemberLookup(false);
    message.success(`Member ${memberNo} loaded`);
  };

  // When member no is typed manually and user presses Enter or blurs
  const handleMemberNoBlur = async () => {
    if (!data.memberNo) return;
    try {
      const response = await fetch(`${API_BASE_URL}/members/details/${data.memberNo}`);
      if (response.ok) {
        const result = await response.json();
        const d = result.data || result;
        updatePrefix(d.prefix || '');
        updateFirstName(d.f_name || d.firstName || '');
        updateMiddleName(d.m_name || d.middleName || '');
        updateLastName(d.l_name || d.lastName || '');
      }
    } catch {
      // silent
    }
  };

  const nomineeColumns = [
    {
      title: <span className="uppercase tracking-widest text-[9px] text-slate-400 font-black">Nominee Name</span>,
      dataIndex: 'name',
      key: 'name',
      width: '25%',
      render: (text: string, record: any) => (
        <Input
          value={text}
          onChange={(e) => updateNominee(record.id, 'name', e.target.value)}
          className="h-7 text-[10px] font-bold bg-slate-50/50 border-slate-100 rounded-lg focus:bg-white"
        />
      ),
    },
    {
      title: <span className="uppercase tracking-widest text-[9px] text-slate-400 font-black">Address</span>,
      dataIndex: 'address',
      key: 'address',
      width: '35%',
      render: (text: string, record: any) => (
        <Input
          value={text}
          onChange={(e) => updateNominee(record.id, 'address', e.target.value)}
          className="h-7 text-[10px] font-bold bg-slate-50/50 border-slate-100 rounded-lg focus:bg-white"
        />
      ),
    },
    {
      title: <span className="uppercase tracking-widest text-[9px] text-slate-400 font-black text-center block">Age</span>,
      dataIndex: 'age',
      key: 'age',
      width: '20%',
      align: 'center' as const,
      render: (text: string, record: any) => (
        <Input
          value={text}
          onChange={(e) => updateNominee(record.id, 'age', e.target.value)}
          className="h-7 text-[10px] font-bold bg-slate-50/50 border-slate-100 rounded-lg text-center focus:bg-white"
        />
      ),
    },
    {
      title: <span className="uppercase tracking-widest text-[9px] text-slate-400 font-black text-center block">Relation</span>,
      dataIndex: 'relation',
      key: 'relation',
      width: '20%',
      align: 'center' as const,
      render: (text: string, record: any) => (
        <Input
          value={text}
          onChange={(e) => updateNominee(record.id, 'relation', e.target.value)}
          className="h-7 text-[10px] font-bold bg-slate-50/50 border-slate-100 rounded-lg text-center focus:bg-white"
        />
      ),
    },
  ];

  const themeState = useSelector((state: RootState) => state.theme);

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: themeState.accentColor,
          borderRadius: themeState.cornerRadius,
        },
      }}
    >
      <div className="h-screen flex flex-col bg-slate-50 font-sans selection:bg-indigo-100 overflow-hidden text-slate-900" style={{ fontSize: 'var(--base-font-size)' }}>

        {/* Compact Action Header */}
        <div className="bg-slate-900 px-4 py-2 flex items-center justify-between z-10 shrink-0 shadow-lg">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg text-white" style={{ backgroundColor: themeState.accentColor, borderRadius: themeState.cornerRadius }}>
              <Landmark size={16} />
            </div>
            <div>
              <h1 className="text-[11px] font-black text-white tracking-tight leading-none uppercase">RD Account Opening</h1>
              <div className="flex items-center gap-1.5 mt-0.5 text-[7px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none">
                <ShieldCheck size={8} className="text-indigo-400" /> Admin Ledger Terminal
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={reset} className="h-7 px-3 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest">
              <RotateCcw size={12} /> Purge
            </button>
            <button onClick={save} className="h-7 px-4 text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest shadow-lg" style={{ backgroundColor: themeState.accentColor, borderRadius: themeState.cornerRadius }}>
              <Save size={12} /> Save
            </button>
            <div className="h-4 w-px bg-slate-700 mx-1" />
            <button onClick={handleExit} className="h-7 px-3 bg-rose-600/10 hover:bg-rose-600 text-rose-500 hover:text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1.5 transform active:scale-95 uppercase tracking-widest" style={{ borderRadius: themeState.cornerRadius }}>
              <X size={12} /> Exit
            </button>
          </div>
        </div>

        {/* Workspace - Unified & High-Density */}
        <div className="flex-1 overflow-auto p-2 sm:p-3 bg-slate-50">
          <div className="max-w-6xl mx-auto space-y-3 pb-4">

            {/* Master Identity Row */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col lg:flex-row">
              <div className="lg:w-[12%] bg-slate-900 p-3 lg:p-4 text-white flex flex-row lg:flex-col justify-center items-center lg:items-start text-center lg:text-left gap-3 lg:gap-0">
                <div className="bg-indigo-500/10 w-fit p-1.5 lg:p-2 rounded-lg lg:mb-2 border border-indigo-500/20 text-indigo-400">
                  <User size={18} />
                </div>
                <span className="text-[8px] lg:text-[7px] font-black text-slate-400 uppercase tracking-[0.2em] whitespace-nowrap">Primary Link</span>
              </div>
              <div className="flex-1 p-3 lg:p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Member ID</label>
                  <div className="flex gap-1.5">
                    <div className="relative flex-1 group">
                      <Hash size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" />
                      <Input
                        value={data.memberNo}
                        onChange={(e) => updateMemberNo(e.target.value)}
                        onBlur={handleMemberNoBlur}
                        onPressEnter={handleMemberNoBlur}
                        className="h-8 pl-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-mono font-bold text-indigo-600 focus:bg-white w-full"
                        placeholder="Enter member no..."
                      />
                    </div>
                    <button
                      onClick={() => setShowMemberLookup(true)}
                      className="h-8 w-8 bg-slate-100 hover:bg-indigo-600 hover:text-white rounded-lg flex items-center justify-center text-slate-400 transition-all active:scale-90 flex-shrink-0"
                    >
                      <Search size={14} />
                    </button>
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Account No</label>
                  <Input
                    value={data.accountNo}
                    onChange={(e) => updateAccountNo(e.target.value)}
                    className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-mono font-bold text-indigo-600 focus:bg-white w-full"
                    placeholder="Enter account no..."
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Prefix</label>
                  <Select
                    value={data.prefix}
                    onChange={(value) => updatePrefix(value)}
                    className="w-full h-8 compact-rd-select"
                  >
                    <Option value="Mr.">Mr.</Option>
                    <Option value="Mrs.">Mrs.</Option>
                    <Option value="Ms.">Ms.</Option>
                  </Select>
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Identity Name</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    <Input value={data.firstName} onChange={(e) => updateFirstName(e.target.value)} placeholder="First" className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold focus:bg-white" />
                    <Input value={data.middleName} onChange={(e) => updateMiddleName(e.target.value)} placeholder="Mid" className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold focus:bg-white" />
                    <Input value={data.lastName} onChange={(e) => updateLastName(e.target.value)} placeholder="Last" className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold focus:bg-white" />
                  </div>
                </div>
              </div>
            </div>

            {/* Parameter & Financial Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">

              {/* Financial Metrics */}
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
                <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                  <DollarSign size={12} className="text-indigo-600" />
                  <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Financial Schema</span>
                </div>
                <div className="p-4 grid grid-cols-2 gap-x-4 gap-y-3 flex-1">
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Deposit Date</label>
                    <DatePicker
                      className="w-full h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold"
                      onChange={(date) => updateDepositDate(date ? date.format('YYYY-MM-DD') : '')}
                      format="DD-MMM-YYYY"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Op. Balance</label>
                    <Input value={data.openingBalance} onChange={(e) => updateOpeningBalance(e.target.value)} className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold text-right pr-3" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Deposit Unit</label>
                    <Select value={data.depositUnit} onChange={(value) => updateDepositUnit(value)} className="w-full h-8 compact-rd-select">
                      <Option value="Months">Months</Option>
                      <Option value="Years">Years</Option>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Period</label>
                    <Input value={data.depositPeriod} onChange={(e) => updateDepositPeriod(e.target.value)} className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold text-center" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Intt Rate (%)</label>
                    <Input value={data.rate} onChange={(e) => updateRate(e.target.value)} className="h-8 border-slate-100 rounded-lg text-[11px] font-black text-indigo-600 text-center bg-indigo-50/30" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Installment Amt</label>
                    <Input value={data.amount} onChange={(e) => updateAmount(e.target.value)} className="h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold text-right pr-3" />
                  </div>
                </div>
              </div>

              {/* Maturity Schema */}
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
                <div className="bg-slate-50 px-4 py-1.5 border-b border-slate-100 flex items-center gap-2">
                  <Calendar size={12} className="text-indigo-600" />
                  <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Maturity Schema</span>
                </div>
                <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Maturity Date</label>
                    <DatePicker
                      className="w-full h-8 bg-slate-50 border-slate-100 rounded-lg text-[11px] font-bold"
                      onChange={(date) => updateMaturityDate(date ? date.format('YYYY-MM-DD') : '')}
                      format="DD-MMM-YYYY"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Maturity Amount</label>
                    <Input value={data.maturityAmount} onChange={(e) => updateMaturityAmount(e.target.value)} className="h-8 bg-emerald-50/30 border-emerald-100 rounded-lg text-[11px] font-black text-emerald-600 text-right pr-3" />
                  </div>
                  <div className="sm:col-span-2 pt-2 border-t border-slate-100 border-dashed">
                    <div className="flex items-center gap-4 bg-slate-50/50 p-2.5 rounded-lg border border-slate-100">
                      <Layout size={14} className="text-slate-400" />
                      <Checkbox
                        checked={data.recoveryThroughDemand}
                        onChange={(e) => updateRecoveryThroughDemand(e.target.checked)}
                        className="text-[9px] font-black uppercase tracking-widest text-slate-500"
                      >
                        Force Recovery via Demand
                      </Checkbox>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Nominee Registry Section */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
              <div className="bg-slate-900 px-5 py-2 flex flex-col sm:flex-row items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 text-white">
                  <Users size={14} className="text-indigo-400" />
                  <h3 className="text-[9px] font-black uppercase tracking-widest">Nominee Registry</h3>
                </div>
                <button
                  onClick={addNominee}
                  className="h-6 px-3 bg-white/10 hover:bg-white/20 text-white rounded-md text-[8px] font-black uppercase tracking-widest flex items-center gap-1.5 transition-all w-full sm:w-auto justify-center"
                >
                  <Plus size={10} /> Add Entry
                </button>
              </div>
              <div className="p-1 min-h-[150px]">
                <Table
                  columns={nomineeColumns}
                  dataSource={data.nominees}
                  pagination={false}
                  size="small"
                  className="compact-rd-table"
                  scroll={{ y: 200, x: 500 }}
                  rowClassName={(record, index) => index % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'}
                />
              </div>
            </div>

            {/* Administrative Metadata */}
            <div className="bg-white border border-slate-200 rounded-xl p-3 lg:p-4 flex flex-col md:flex-row gap-4 overflow-hidden">
              <div className="flex-1 space-y-1">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Special Directives</label>
                <TextArea
                  value={data.specialInstructions}
                  onChange={(e) => updateSpecialInstructions(e.target.value)}
                  rows={2}
                  className="bg-slate-50 border-slate-100 rounded-lg text-[10px] font-bold p-2 resize-none w-full"
                  placeholder="Technical comments..."
                />
              </div>
              <div className="w-full md:w-[180px] bg-slate-50 rounded-lg p-3 flex flex-col justify-center border border-slate-100 flex-shrink-0">
                <div className="flex items-center gap-2 mb-2">
                  <Info size={12} className="text-indigo-400" />
                  <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest whitespace-nowrap">Status Logic</span>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-[9px]">
                    <span className="text-slate-400 font-bold uppercase">MBR:</span>
                    <span className="font-black text-slate-700 tracking-tighter truncate ml-2">{data.memberNo || '——'}</span>
                  </div>
                  <div className="flex justify-between items-center text-[9px]">
                    <span className="text-slate-400 font-bold uppercase">ACT:</span>
                    <span className="font-black text-indigo-600 tracking-tighter truncate ml-2">{data.accountNo || '——'}</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* System Footer Row */}
        <div className="px-5 py-2 bg-white border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between opacity-60 shrink-0 gap-2">
          <div className="flex items-center gap-3">
            <Building2 size={11} className="text-slate-400" />
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-black text-slate-800 uppercase tracking-tight">Trust Ledger Matrix</span>
              <div className="hidden sm:block w-px h-3 bg-slate-200" />
              <span className="hidden sm:block text-[8px] font-bold text-slate-400 uppercase tracking-[0.2em]">Authorized Access Point</span>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-indigo-500">
            <ShieldCheck size={12} />
            <span className="text-[8px] font-black uppercase tracking-widest">Protocol v4.0.1_SEC</span>
          </div>
        </div>
      </div>

      {/* Member Lookup Modal */}
      <Modal
        open={showMemberLookup}
        onCancel={() => setShowMemberLookup(false)}
        footer={null}
        width={900}
        centered
        styles={{ body: { padding: 0 } }}
        destroyOnClose
      >
        <MemberLookup
          isModal={true}
          onSelect={handleMemberSelect}
          onClose={() => setShowMemberLookup(false)}
        />
      </Modal>

      <style>{`        .compact-rd-select .ant-select-selector {
          background-color: #f8fafc !important;
          border: 1px solid #f1f5f9 !important;
          height: 32px !important;
          display: flex !important;
          align-items: center !important;
          border-radius: 8px !important;
          font-weight: 700 !important;
          font-size: 11px !important;
          color: #334155 !important;
          box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.05) !important;
        }
        
        .compact-rd-select.ant-select-focused .ant-select-selector {
           background-color: white !important;
           border: 1px solid #6366f1 !important;
           box-shadow: none !important;
        }

        .compact-rd-table .ant-table-thead > tr > th {
          background: #f8fafc !important;
          padding: 8px 12px !important;
          border-bottom: 2px solid #f1f5f9 !important;
        }

        .compact-rd-table .ant-table-tbody > tr > td {
          padding: 4px 12px !important;
          border-bottom: 1px solid #f1f5f9 !important;
        }

        .ant-input, .ant-picker {
          box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.05) !important;
        }
        
        .ant-input:focus, .ant-picker-focused {
          box-shadow: none !important;
        }
      `}</style>
    </ConfigProvider>
  );
};

export default RDMasterForm;
