// components/RDMasterForm.tsx

import React, { useState, useMemo } from 'react';
import dayjs from 'dayjs';
import {
  ConfigProvider,
  Input,
  Select,
  DatePicker,
  Table,
  Checkbox,
  Modal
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
import { API_BASE_URL, getApiBaseUrl } from '../../../../../services/apiVersionConfig';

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
  removeNominee,   // BUG FIX 5: was missing — nominees had no delete button
  updateNominee,
  save,
  reset,
  notification,
  clearNotification
}) => {
  const [showMemberLookup, setShowMemberLookup] = useState(false);

  const handleExit = () => {
    if (window.electron?.ipcRenderer) {
      window.electron.ipcRenderer.send('close-window');
    }
  };

  // BUG FIX 8: both fetch calls were missing Authorization header — would fail with 401
  const fetchMemberDetails = async (memberNo: string | number) => {
    const token = localStorage.getItem('accessToken');
    const response = await fetch(`${await getApiBaseUrl()}/members/details/${memberNo}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!response.ok) return null;
    const result = await response.json();
    return result.data || result;
  };

  // When a member is selected from the lookup, populate name fields
  const handleMemberSelect = async (member: any) => {
    const memberNo = member.memberNo || member.mbno || member.memberNumber || '';
    updateMemberNo(String(memberNo));

    try {
      const d = await fetchMemberDetails(memberNo);
      if (d) {
        updatePrefix(d.prefix || '');
        updateFirstName(d.f_name || d.firstName || '');
        updateMiddleName(d.m_name || d.middleName || '');
        updateLastName(d.l_name || d.lastName || '');
      } else {
        // Fallback: use data from lookup result directly
        const name = member.memberName || member.fullname || '';
        const parts = name.split(' ');
        updateFirstName(parts[0] || '');
        updateMiddleName(parts.length > 2 ? parts[1] : '');
        updateLastName(parts[parts.length - 1] || '');
      }
    } catch {
      const name = member.memberName || member.fullname || '';
      const parts = name.split(' ');
      updateFirstName(parts[0] || '');
      updateMiddleName(parts.length > 2 ? parts[1] : '');
      updateLastName(parts[parts.length - 1] || '');
    }

    setShowMemberLookup(false);
  };

  // When member no is typed manually and user presses Enter or blurs
  const handleMemberNoBlur = async () => {
    if (!data.memberNo) return;
    try {
      const d = await fetchMemberDetails(data.memberNo);
      if (d) {
        updatePrefix(d.prefix || '');
        updateFirstName(d.f_name || d.firstName || '');
        updateMiddleName(d.m_name || d.middleName || '');
        updateLastName(d.l_name || d.lastName || '');
      }
    } catch {
      // silent
    }
  };

  // useMemo prevents nomineeColumns from being recreated on every keystroke (lag fix)
  const nomineeColumns = useMemo(() => [
    {
      title: <span className="uppercase tracking-wide text-[7px] text-amber-800 font-black">Nominee Name</span>,
      dataIndex: 'name',
      key: 'name',
      width: '24%',
      render: (text: string, record: any) => (
        <Input
          value={text}
          onChange={(e) => updateNominee(record.id, 'name', e.target.value)}
          className="h-5 text-[8px] font-black bg-slate-50 border border-slate-300 rounded focus:bg-white px-1"
        />
      ),
    },
    {
      title: <span className="uppercase tracking-wide text-[7px] text-amber-800 font-black">Address</span>,
      dataIndex: 'address',
      key: 'address',
      width: '33%',
      render: (text: string, record: any) => (
        <Input
          value={text}
          onChange={(e) => updateNominee(record.id, 'address', e.target.value)}
          className="h-5 text-[8px] font-black bg-slate-50 border border-slate-300 rounded focus:bg-white px-1"
        />
      ),
    },
    {
      title: <span className="uppercase tracking-wide text-[7px] text-amber-800 font-black text-center block">Age</span>,
      dataIndex: 'age',
      key: 'age',
      width: '18%',
      align: 'center' as const,
      render: (text: string, record: any) => (
        <Input
          value={text}
          onChange={(e) => updateNominee(record.id, 'age', e.target.value)}
          className="h-5 text-[8px] font-black bg-slate-50 border border-slate-300 rounded text-center focus:bg-white px-1"
        />
      ),
    },
    {
      title: <span className="uppercase tracking-wide text-[7px] text-amber-800 font-black text-center block">Relation</span>,
      dataIndex: 'relation',
      key: 'relation',
      width: '18%',
      align: 'center' as const,
      render: (text: string, record: any) => (
        <Input
          value={text}
          onChange={(e) => updateNominee(record.id, 'relation', e.target.value)}
          className="h-5 text-[8px] font-black bg-slate-50 border border-slate-300 rounded text-center focus:bg-white px-1"
        />
      ),
    },
    {
      // BUG FIX 5: removeNominee was never wired up — no delete button existed
      title: <span className="uppercase tracking-wide text-[7px] text-amber-800 font-black text-center block">Del</span>,
      key: 'delete',
      width: '7%',
      align: 'center' as const,
      render: (_: any, record: any) => (
        <button
          onClick={() => removeNominee(record.id)}
          className="w-4 h-4 flex items-center justify-center rounded bg-rose-100 hover:bg-rose-500 text-rose-500 hover:text-white transition-all"
        >
          <X size={8} />
        </button>
      ),
    },
  ], [updateNominee, removeNominee]);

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

        {/* Ultra-Compact Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-900 to-slate-900 px-2 py-1 flex items-center justify-between z-10 shrink-0 shadow-lg border-b-2 border-indigo-600">
          <div className="flex items-center gap-1.5">
            <div className="p-1 rounded border border-indigo-400" style={{ backgroundColor: themeState.accentColor, borderRadius: themeState.cornerRadius }}>
              <Landmark size={12} className="text-white" />
            </div>
            <div>
              <h1 className="text-[9px] font-black text-white tracking-wide leading-none uppercase">RD Account Opening</h1>
              <div className="flex items-center gap-1 mt-0.5 text-[6px] font-black text-indigo-300 uppercase tracking-wide leading-none">
                <ShieldCheck size={7} className="text-indigo-400" /> Admin Terminal
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button onClick={reset} className="h-5 px-2 bg-white/10 hover:bg-white/20 text-white rounded text-[7px] font-black transition-all flex items-center gap-1 transform active:scale-95 uppercase tracking-wide border border-white/20">
              <RotateCcw size={10} /> Purge
            </button>
            <button onClick={save} className="h-5 px-2 text-white rounded text-[7px] font-black transition-all flex items-center gap-1 transform active:scale-95 uppercase tracking-wide shadow-lg border border-indigo-400" style={{ backgroundColor: themeState.accentColor, borderRadius: themeState.cornerRadius }}>
              <Save size={10} /> Save
            </button>
            <div className="h-3 w-px bg-slate-700" />
            <button onClick={handleExit} className="h-5 px-2 bg-rose-600/20 hover:bg-rose-600 text-rose-400 hover:text-white rounded text-[7px] font-black transition-all flex items-center gap-1 transform active:scale-95 uppercase tracking-wide border border-rose-500/30" style={{ borderRadius: themeState.cornerRadius }}>
              <X size={10} /> Exit
            </button>
          </div>
        </div>

        {/* Notification Banner */}
        {notification && (
          <div className={`px-3 py-1.5 flex items-center justify-between gap-2 border-b-2 shrink-0 ${
            notification.type === 'success'
              ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
              : notification.type === 'error'
              ? 'bg-rose-50 border-rose-400 text-rose-800'
              : 'bg-amber-50 border-amber-400 text-amber-800'
          }`}>
            <span className="text-[8px] font-black uppercase tracking-wide">{notification.message}</span>
            <button
              onClick={clearNotification}
              className="ml-2 text-current opacity-60 hover:opacity-100 transition-opacity flex-shrink-0"
            >
              <X size={10} />
            </button>
          </div>
        )}

        {/* Workspace - Ultra-Compact */}
        <div className="flex-1 overflow-auto p-1.5 bg-slate-50">
          <div className="max-w-6xl mx-auto space-y-1.5 pb-2">

            {/* Master Identity Row - Compact */}
            <div className="bg-white border-2 border-slate-300 rounded shadow-sm overflow-hidden flex flex-col lg:flex-row">
              <div className="lg:w-[10%] bg-gradient-to-br from-slate-900 to-indigo-900 p-2 text-white flex flex-row lg:flex-col justify-center items-center text-center gap-1.5 lg:gap-0">
                <div className="bg-indigo-500/20 w-fit p-1 rounded border border-indigo-400/30 text-indigo-300 mb-0 lg:mb-1">
                  <User size={14} />
                </div>
                <span className="text-[6px] font-black text-indigo-300 uppercase tracking-wide whitespace-nowrap">Primary</span>
              </div>
              <div className="flex-1 p-1.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-1.5 items-end">
                <div className="space-y-0.5">
                  <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Member ID</label>
                  <div className="flex gap-1">
                    <div className="relative flex-1 group">
                      <Hash size={10} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
                      <Input
                        value={data.memberNo}
                        onChange={(e) => updateMemberNo(e.target.value)}
                        onBlur={handleMemberNoBlur}
                        onPressEnter={handleMemberNoBlur}
                        className="h-6 pl-7 bg-slate-50 border-2 border-slate-300 rounded text-[9px] font-mono font-black text-indigo-700 focus:bg-white focus:border-indigo-500 w-full px-1.5"
                        placeholder="Member..."
                      />
                    </div>
                    <button
                      onClick={() => setShowMemberLookup(true)}
                      className="h-6 w-6 bg-slate-100 hover:bg-indigo-600 hover:text-white rounded flex items-center justify-center text-slate-400 transition-all active:scale-90 flex-shrink-0"
                    >
                      <Search size={12} />
                    </button>
                  </div>
                </div>
                <div className="space-y-0.5">
                  <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Account No</label>
                  <Input
                    value={data.accountNo}
                    onChange={(e) => updateAccountNo(e.target.value)}
                    className="h-6 bg-slate-50 border-2 border-slate-300 rounded text-[9px] font-mono font-black text-indigo-700 focus:bg-white focus:border-indigo-500 w-full px-1.5"
                    placeholder="Account..."
                  />
                </div>
                <div className="space-y-0.5">
                  <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Prefix</label>
                  <Select
                    value={data.prefix}
                    onChange={(value) => updatePrefix(value)}
                    className="w-full h-6 ultra-compact-rd-select"
                  >
                    <Option value="Mr.">Mr.</Option>
                    <Option value="Mrs.">Mrs.</Option>
                    <Option value="Ms.">Ms.</Option>
                  </Select>
                </div>
                <div className="space-y-0.5 sm:col-span-2">
                  <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Full Name</label>
                  <div className="grid grid-cols-3 gap-1">
                    <Input value={data.firstName} onChange={(e) => updateFirstName(e.target.value)} placeholder="First" className="h-6 bg-slate-50 border-2 border-slate-300 rounded text-[9px] font-black focus:bg-white focus:border-indigo-500 px-1.5" />
                    <Input value={data.middleName} onChange={(e) => updateMiddleName(e.target.value)} placeholder="Mid" className="h-6 bg-slate-50 border-2 border-slate-300 rounded text-[9px] font-black focus:bg-white focus:border-indigo-500 px-1.5" />
                    <Input value={data.lastName} onChange={(e) => updateLastName(e.target.value)} placeholder="Last" className="h-6 bg-slate-50 border-2 border-slate-300 rounded text-[9px] font-black focus:bg-white focus:border-indigo-500 px-1.5" />
                  </div>
                </div>
              </div>
            </div>

            {/* Financial & Maturity Grid - Compact */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5">

              {/* Financial Metrics */}
              <div className="bg-white border-2 border-emerald-400 rounded overflow-hidden flex flex-col">
                <div className="bg-gradient-to-r from-emerald-50 to-teal-50 px-2 py-0.5 border-b-2 border-emerald-300 flex items-center gap-1">
                  <DollarSign size={10} className="text-emerald-700" />
                  <span className="text-[7px] font-black text-emerald-900 uppercase tracking-wide">Financial Schema</span>
                </div>
                <div className="p-1.5 grid grid-cols-2 gap-x-2 gap-y-1.5 flex-1">
                  <div className="space-y-0.5">
                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Deposit Date</label>
                    {/* BUG FIX 7: no value prop — picker showed empty despite state initialised to today */}
                    <DatePicker
                      value={data.depositDate ? dayjs(data.depositDate) : null}
                      className="w-full h-6 bg-slate-50 border-2 border-slate-300 rounded text-[9px] font-black ultra-compact-datepicker"
                      onChange={(date) => updateDepositDate(date ? date.format('YYYY-MM-DD') : '')}
                      format="DD-MMM-YY"
                    />
                  </div>
                  <div className="space-y-0.5">
                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Op. Balance</label>
                    <Input value={data.openingBalance} onChange={(e) => updateOpeningBalance(e.target.value)} className="h-6 bg-slate-50 border-2 border-slate-300 rounded text-[9px] font-black text-right px-1.5" />
                  </div>
                  <div className="space-y-0.5">
                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Deposit Unit</label>
                    <Select value={data.depositUnit} onChange={(value) => updateDepositUnit(value)} className="w-full h-6 ultra-compact-rd-select">
                      <Option value="Months">Months</Option>
                      <Option value="Years">Years</Option>
                    </Select>
                  </div>
                  <div className="space-y-0.5">
                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Period</label>
                    <Input value={data.depositPeriod} onChange={(e) => updateDepositPeriod(e.target.value)} className="h-6 bg-slate-50 border-2 border-slate-300 rounded text-[9px] font-black text-center px-1.5" />
                  </div>
                  <div className="space-y-0.5">
                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Rate (%)</label>
                    <Input value={data.rate} onChange={(e) => updateRate(e.target.value)} className="h-6 border-2 border-emerald-300 rounded text-[9px] font-black text-emerald-700 text-center bg-emerald-50 px-1.5" />
                  </div>
                  <div className="space-y-0.5">
                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Install. Amt</label>
                    <Input value={data.amount} onChange={(e) => updateAmount(e.target.value)} className="h-6 bg-slate-50 border-2 border-slate-300 rounded text-[9px] font-black text-right px-1.5" />
                  </div>
                </div>
              </div>

              {/* Maturity Schema */}
              <div className="bg-white border-2 border-violet-400 rounded overflow-hidden flex flex-col">
                <div className="bg-gradient-to-r from-violet-50 to-purple-50 px-2 py-0.5 border-b-2 border-violet-300 flex items-center gap-1">
                  <Calendar size={10} className="text-violet-700" />
                  <span className="text-[7px] font-black text-violet-900 uppercase tracking-wide">Maturity Schema</span>
                </div>
                <div className="p-1.5 grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1">
                  <div className="space-y-0.5">
                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Maturity Date</label>
                    {/* BUG FIX 7: same missing value binding on maturity date picker */}
                    <DatePicker
                      value={data.maturityDate ? dayjs(data.maturityDate) : null}
                      className="w-full h-6 bg-slate-50 border-2 border-slate-300 rounded text-[9px] font-black ultra-compact-datepicker"
                      onChange={(date) => updateMaturityDate(date ? date.format('YYYY-MM-DD') : '')}
                      format="DD-MMM-YY"
                    />
                  </div>
                  <div className="space-y-0.5">
                    <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Maturity Amt</label>
                    <Input value={data.maturityAmount} onChange={(e) => updateMaturityAmount(e.target.value)} className="h-6 bg-violet-50 border-2 border-violet-300 rounded text-[9px] font-black text-violet-700 text-right px-1.5" />
                  </div>
                  <div className="sm:col-span-2 pt-1 border-t border-slate-200 border-dashed">
                    <div className="flex items-center gap-2 bg-slate-50 p-1.5 rounded border-2 border-slate-300">
                      <Layout size={11} className="text-slate-500" />
                      <Checkbox
                        checked={data.recoveryThroughDemand}
                        onChange={(e) => updateRecoveryThroughDemand(e.target.checked)}
                        className="text-[7px] font-black uppercase tracking-wide text-slate-700"
                      >
                        Recovery via Demand
                      </Checkbox>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Nominee Registry - Compact with Scroll */}
            <div className="bg-white border-2 border-amber-400 rounded shadow-sm overflow-hidden flex flex-col max-h-[180px]">
              <div className="bg-gradient-to-r from-amber-50 to-orange-50 px-2 py-0.5 border-b-2 border-amber-300 flex flex-col sm:flex-row items-center justify-between gap-1 sticky top-0 z-10">
                <div className="flex items-center gap-1 text-amber-900">
                  <Users size={11} className="text-amber-700" />
                  <h3 className="text-[7px] font-black uppercase tracking-wide">Nominee Registry</h3>
                </div>
                <button
                  onClick={addNominee}
                  className="h-5 px-2 bg-amber-600 hover:bg-amber-700 text-white rounded text-[6px] font-black uppercase tracking-wide flex items-center gap-0.5 transition-all w-full sm:w-auto justify-center"
                >
                  <Plus size={8} /> Add
                </button>
              </div>
              <div className="p-0.5 flex-1 overflow-auto ultra-compact-scrollbar">
                <Table
                  columns={nomineeColumns}
                  dataSource={data.nominees}
                  pagination={false}
                  size="small"
                  className="ultra-compact-rd-table"
                  scroll={{ x: 500 }}
                  rowClassName={(record, index) => index % 2 === 0 ? 'bg-white' : 'bg-amber-50/20'}
                />
              </div>
            </div>

            {/* Administrative Metadata - Compact */}
            <div className="bg-white border-2 border-cyan-400 rounded p-1.5 flex flex-col md:flex-row gap-2 overflow-hidden">
              <div className="flex-1 space-y-0.5">
                <label className="text-[7px] font-black text-slate-600 uppercase tracking-wide ml-0.5">Special Directives</label>
                <TextArea
                  value={data.specialInstructions}
                  onChange={(e) => updateSpecialInstructions(e.target.value)}
                  rows={2}
                  className="bg-slate-50 border-2 border-slate-300 rounded text-[8px] font-bold p-1 resize-none w-full"
                  placeholder="Comments..."
                />
              </div>
              <div className="w-full md:w-[140px] bg-gradient-to-br from-cyan-50 to-blue-50 rounded p-1.5 flex flex-col justify-center border-2 border-cyan-300 flex-shrink-0">
                <div className="flex items-center gap-1 mb-1">
                  <Info size={10} className="text-cyan-600" />
                  <span className="text-[6px] font-black text-cyan-800 uppercase tracking-wide whitespace-nowrap">Status</span>
                </div>
                <div className="space-y-0.5">
                  <div className="flex justify-between items-center text-[7px]">
                    <span className="text-slate-600 font-black uppercase">MBR:</span>
                    <span className="font-black text-slate-900 tracking-tight truncate ml-1">{data.memberNo || '——'}</span>
                  </div>
                  <div className="flex justify-between items-center text-[7px]">
                    <span className="text-slate-600 font-black uppercase">ACT:</span>
                    <span className="font-black text-indigo-700 tracking-tight truncate ml-1">{data.accountNo || '——'}</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Compact Footer */}
        <div className="px-2 py-0.5 bg-white border-t-2 border-slate-200 flex flex-col sm:flex-row items-center justify-between shrink-0 gap-1">
          <div className="flex items-center gap-1.5">
            <Building2 size={9} className="text-slate-400" />
            <div className="flex items-center gap-1.5">
              <span className="text-[8px] font-black text-slate-700 uppercase tracking-tight">Trust Ledger</span>
              <div className="hidden sm:block w-px h-2 bg-slate-300" />
              <span className="hidden sm:block text-[6px] font-black text-slate-500 uppercase tracking-wide">Authorized</span>
            </div>
          </div>
          <div className="flex items-center gap-1 text-indigo-600">
            <ShieldCheck size={10} />
            <span className="text-[6px] font-black uppercase tracking-wide">v4.0.1</span>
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

      <style>{`
        /* Ultra-Compact Select Styles */
        .ultra-compact-rd-select .ant-select-selector {
          background-color: #f8fafc !important;
          border: 2px solid #cbd5e1 !important;
          height: 24px !important;
          display: flex !important;
          align-items: center !important;
          border-radius: 4px !important;
          font-weight: 900 !important;
          font-size: 9px !important;
          color: #0f172a !important;
          box-shadow: inset 0 1px 2px 0 rgba(0, 0, 0, 0.05) !important;
          padding: 0 6px !important;
        }
        
        .ultra-compact-rd-select.ant-select-focused .ant-select-selector {
           background-color: white !important;
           border: 2px solid #6366f1 !important;
           box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.1) !important;
        }
        
        .ultra-compact-rd-select .ant-select-selection-item {
          line-height: 20px !important;
        }
        
        .ultra-compact-rd-select .ant-select-arrow {
          font-size: 10px !important;
        }

        /* Ultra-Compact Table Styles */
        .ultra-compact-rd-table .ant-table-thead > tr > th {
          background: linear-gradient(to right, #fffbeb, #ffedd5) !important;
          padding: 4px 8px !important;
          border-bottom: 2px solid #fbbf24 !important;
        }

        .ultra-compact-rd-table .ant-table-tbody > tr > td {
          padding: 2px 8px !important;
          border-bottom: 1px solid #fef3c7 !important;
        }
        
        .ultra-compact-rd-table .ant-table-tbody > tr:hover > td {
          background: #fffbeb !important;
        }

        /* Ultra-Compact DatePicker */
        .ultra-compact-datepicker .ant-picker-input > input {
          font-size: 9px !important;
          font-weight: 900 !important;
        }
        
        .ultra-compact-datepicker .ant-picker-suffix {
          font-size: 10px !important;
        }

        /* Ultra-Compact Scrollbar */
        .ultra-compact-scrollbar::-webkit-scrollbar {
          width: 5px;
          height: 5px;
        }
        .ultra-compact-scrollbar::-webkit-scrollbar-track {
          background: #fef3c7;
          border-radius: 10px;
        }
        .ultra-compact-scrollbar::-webkit-scrollbar-thumb {
          background: #fbbf24;
          border-radius: 10px;
          border: 1px solid #f59e0b;
        }
        .ultra-compact-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #f59e0b;
        }

        /* Input Styles */
        .ant-input, .ant-picker {
          box-shadow: inset 0 1px 2px 0 rgba(0, 0, 0, 0.05) !important;
          font-weight: 900 !important;
        }
        
        .ant-input:focus, .ant-picker-focused {
          box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.1) !important;
        }
        
        .ant-input::placeholder {
          font-weight: 700 !important;
          font-size: 8px !important;
        }
        
        /* Checkbox Compact */
        .ant-checkbox-wrapper {
          font-weight: 900 !important;
        }
        
        .ant-checkbox-inner {
          width: 14px !important;
          height: 14px !important;
        }
      `}</style>
    </ConfigProvider>
  );
};

export default RDMasterForm;
