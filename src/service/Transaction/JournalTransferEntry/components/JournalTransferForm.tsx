import React, { useState } from 'react';
import { ConfigProvider, Input, Modal, Radio, Table } from 'antd';
import { ArrowLeftRight, FileText, Plus, RotateCcw, Save, Search, ShieldCheck, Trash2, X } from 'lucide-react';
import { motion } from 'framer-motion';
import { useSelector } from 'react-redux';
import { RootState } from '../../../../store';
import { JournalTransferHookReturn, JournalEntry } from '../interface/JournalTransferInterfaces';
import MemberLookup from '../../../../components/shared/MemberLookup/MemberLookup';
import { apiService } from '../../../../services/api';

const { TextArea } = Input;

const JournalTransferForm: React.FC<JournalTransferHookReturn> = ({
  formData,
  totalDebit,
  totalCredit,
  data,
  isLoading,
  updateField,
  updateRow,
  addRow,
  removeRow,
  handleSave,
  handleReset,
  handleExit,
}) => {
  const themeState = useSelector((state: RootState) => state.theme);
  const accent = themeState.accentColor || '#4f46e5';
  const [showLookupModal, setShowLookupModal] = useState(false);
  const [lookupRowKey, setLookupRowKey] = useState<string | null>(null);

  const imbalance = totalDebit - totalCredit;
  const isBalanced = Math.abs(imbalance) < 0.01;

  const handleMemberSelect = (member: any) => {
    if (!lookupRowKey) return;
    updateRow(lookupRowKey, 'mbno', member.memberNo.toString());
    const fullName = [member.firstName, member.lastName].filter(Boolean).join(' ') || member.memberName || member.name || '';
    updateRow(lookupRowKey, 'name', fullName);
    setShowLookupModal(false);
    setLookupRowKey(null);
  };

  const fetchMemberName = async (key: string, mbno: string) => {
    if (!mbno) return;
    try {
      const res = await apiService.getMemberDetails(mbno);
      if (res.success && res.data) {
        updateRow(key, 'name', [res.data.firstName, res.data.lastName].filter(Boolean).join(' '));
      } else {
        updateRow(key, 'name', 'Not Found');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const columns = [
    {
      title: <span className="jte-th">MBNO</span>,
      dataIndex: 'mbno',
      key: 'mbno',
      width: '9%',
      render: (text: string, record: JournalEntry) => (
        <div className="jte-member-cell">
          <Input
            value={text}
            onChange={(e) => updateRow(record.key, 'mbno', e.target.value)}
            onBlur={(e) => fetchMemberName(record.key, e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') fetchMemberName(record.key, (e.target as HTMLInputElement).value);
              if (e.key === 'F2') {
                setLookupRowKey(record.key);
                setShowLookupModal(true);
              }
            }}
            className="jte-table-input mono"
            placeholder="MBNO"
          />
          <button
            type="button"
            onClick={() => {
              setLookupRowKey(record.key);
              setShowLookupModal(true);
            }}
            title="Search member"
          >
            <Search size={10} />
          </button>
        </div>
      ),
    },
    {
      title: <span className="jte-th">Name</span>,
      dataIndex: 'name',
      key: 'name',
      width: '20%',
      render: (text: string) => <span className="jte-cell truncate" title={text}>{text}</span>,
    },
    {
      title: <span className="jte-th">Code</span>,
      dataIndex: 'code',
      key: 'code',
      width: '9%',
      render: (text: string, record: JournalEntry) => (
        <Input
          value={text}
          onChange={(e) => updateRow(record.key, 'code', e.target.value.toUpperCase())}
          onBlur={(e) => updateRow(record.key, 'code', e.target.value.toUpperCase())}
          className="jte-table-input mono"
          placeholder="Code"
        />
      ),
    },
    {
      title: <span className="jte-th">Name</span>,
      dataIndex: 'accountName',
      key: 'accountName',
      width: '21%',
      render: (text: string) => <span className="jte-cell truncate" title={text}>{text || '-'}</span>,
    },
    {
      title: <span className="jte-th">Debit</span>,
      dataIndex: 'debit',
      key: 'debit',
      width: '13%',
      render: (val: string, record: JournalEntry) => (
        <Input
          value={val}
          onChange={(e) => updateRow(record.key, 'debit', e.target.value)}
          className="jte-table-input amount debit"
          placeholder="0.00"
        />
      ),
    },
    {
      title: <span className="jte-th">Credit</span>,
      dataIndex: 'credit',
      key: 'credit',
      width: '13%',
      render: (val: string, record: JournalEntry) => (
        <Input
          value={val}
          onChange={(e) => updateRow(record.key, 'credit', e.target.value)}
          className="jte-table-input amount credit"
          placeholder="0.00"
        />
      ),
    },
    {
      title: <span className="jte-th">RD / SD Sr No</span>,
      dataIndex: 'rdSdSrNo',
      key: 'rdSdSrNo',
      width: '12%',
      render: (text: string, record: JournalEntry) => (
        <Input
          value={text}
          onChange={(e) => updateRow(record.key, 'rdSdSrNo', e.target.value)}
          className="jte-table-input mono"
          placeholder="Ref"
        />
      ),
    },
    {
      title: '',
      key: 'actions',
      width: '3%',
      align: 'center' as const,
      render: (_: any, record: JournalEntry) => (
        <button type="button" onClick={() => removeRow(record.key)} className="jte-delete" title="Remove row">
          <Trash2 size={11} />
        </button>
      ),
    },
  ];

  return (
    <ConfigProvider theme={{ token: { colorPrimary: accent, borderRadius: 6, fontSize: 11 } }}>
      <div className="jte-shell">
        <div className="jte-header">
          <div className="flex items-center gap-2">
            <div className="jte-header-icon" style={{ background: `linear-gradient(135deg, ${accent} 0%, ${accent}dd 100%)` }}>
              <ArrowLeftRight size={14} />
            </div>
            <div>
              <h1 className="m-0 text-[10px] font-black text-slate-800 uppercase leading-none">Journal / Transfer Entry</h1>
              <div className="flex items-center gap-1 mt-0.5 text-[7px] font-bold text-slate-400 uppercase leading-none">
                <ShieldCheck size={7} style={{ color: accent }} /> Double Entry Ledger
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button onClick={handleReset} disabled={isLoading} className="jte-action neutral"><RotateCcw size={10} /> Clear</button>
            <button
              onClick={handleSave}
              disabled={isLoading || !isBalanced || totalDebit <= 0}
              className="jte-action primary"
              style={{ background: isBalanced && totalDebit > 0 ? `linear-gradient(135deg, ${accent} 0%, ${accent}dd 100%)` : '#cbd5e1' }}
            >
              <Save size={10} /> {isLoading ? 'Posting' : 'Post'}
            </button>
            <button onClick={handleExit} className="jte-action danger"><X size={10} /> Exit</button>
          </div>
        </div>

        <div className="jte-workspace">
          <div className="jte-grid">
            <motion.section initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} className="jte-panel jte-config">
              <div className="jte-panel-title">
                <span>Journal Entry</span>
                <span className="jte-kicker">Voucher scope</span>
              </div>
              <div className="jte-voucher-line">
                <label className="jte-label">Voucher No.</label>
                <Input value={formData.voucherNo} onChange={(e) => updateField('voucherNo', e.target.value)} className="jte-input mono" placeholder="Auto..." />
                <span className="jte-star">*</span>
                <div className="jte-totals">
                  <div><span>Debit</span><b className="debit">{totalDebit.toFixed(2)}</b></div>
                  <div><span>Credit</span><b className="credit">{totalCredit.toFixed(2)}</b></div>
                </div>
              </div>
              <div className="jte-transfer-line">
                <Radio.Group value={formData.transferType} onChange={(e) => updateField('transferType', e.target.value)}>
                  <Radio value="headToHead">Head-To-Head Transfer</Radio>
                  <Radio value="memberToMember">Member-To-Member Transfer</Radio>
                </Radio.Group>
                <div className={`jte-balance ${isBalanced ? 'ok' : 'bad'}`}>
                  {isBalanced ? 'Balanced' : `Diff ${Math.abs(imbalance).toFixed(2)}`}
                </div>
              </div>
            </motion.section>

            <motion.section initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.04 }} className="jte-panel jte-table-panel">
              <div className="jte-table-title">
                <div className="flex items-center gap-1.5">
                  <FileText size={11} style={{ color: accent }} />
                  <span>Ledger Matrix</span>
                </div>
                <button type="button" onClick={addRow} className="jte-add"><Plus size={10} /> Add Row</button>
              </div>
              <Table
                columns={columns}
                dataSource={data}
                pagination={false}
                rowKey="key"
                size="small"
                className="jte-table"
                scroll={{ y: 'calc(100vh - 330px)' }}
              />
            </motion.section>

            <motion.section initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} className="jte-panel jte-footer-panel">
              <label className="jte-label">Narration</label>
              <TextArea value={formData.narration} onChange={(e) => updateField('narration', e.target.value)} rows={2} className="jte-narration" placeholder="Enter narration..." />
              <label className="jte-label cheque">Cheque No.</label>
              <Input value={formData.chequeNo} onChange={(e) => updateField('chequeNo', e.target.value)} className="jte-input mono" placeholder="Cheque no..." />
            </motion.section>
          </div>
        </div>

        <div className="jte-status">
          <span><ShieldCheck size={9} style={{ color: accent }} /> Journal Transfer</span>
          <span>{isBalanced ? 'READY' : 'PENDING BALANCE'}</span>
        </div>

        <Modal open={showLookupModal} onCancel={() => setShowLookupModal(false)} footer={null} width={900} destroyOnHidden>
          <MemberLookup isModal={true} onClose={() => setShowLookupModal(false)} onSelect={handleMemberSelect} />
        </Modal>

        <style>{`
          .jte-shell {
            height: 100vh;
            display: flex;
            flex-direction: column;
            overflow: hidden;
            background: linear-gradient(135deg, #f8fafc 0%, #eef2ff 45%, #f8fafc 100%);
            font-family: Inter, ui-sans-serif, system-ui, sans-serif;
          }
          .jte-header {
            height: 43px;
            flex: 0 0 43px;
            background: rgba(255,255,255,0.92);
            border-bottom: 1px solid rgba(226,232,240,0.85);
            box-shadow: 0 1px 8px rgba(15,23,42,0.05);
            padding: 8px 12px;
            display: flex;
            align-items: center;
            justify-content: space-between;
          }
          .jte-header-icon {
            width: 26px;
            height: 26px;
            border-radius: 8px;
            color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 8px 16px rgba(79,70,229,0.16);
          }
          .jte-action {
            height: 27px;
            border: 0;
            border-radius: 8px;
            padding: 0 10px;
            display: inline-flex;
            align-items: center;
            gap: 5px;
            font-size: 8px;
            font-weight: 900;
            text-transform: uppercase;
            transition: transform 120ms ease, background 120ms ease;
          }
          .jte-action:active {
            transform: scale(0.96);
          }
          .jte-action.neutral {
            background: #f1f5f9;
            color: #475569;
          }
          .jte-action.primary {
            color: white;
            box-shadow: 0 8px 14px rgba(79,70,229,0.16);
          }
          .jte-action.primary:disabled {
            color: #64748b;
            box-shadow: none;
            cursor: not-allowed;
          }
          .jte-action.danger {
            background: #fff1f2;
            color: #e11d48;
          }
          .jte-workspace {
            flex: 1;
            min-height: 0;
            overflow: auto;
            padding: 8px;
          }
          .jte-grid {
            max-width: 1180px;
            min-height: 100%;
            margin: 0 auto;
            display: grid;
            grid-template-rows: 86px minmax(260px, 1fr) 76px;
            gap: 8px;
          }
          .jte-panel {
            min-width: 0;
            min-height: 0;
            background: rgba(255,255,255,0.92);
            border: 1px solid rgba(203,213,225,0.72);
            border-radius: 8px;
            box-shadow: 0 4px 14px rgba(15,23,42,0.05);
            overflow: hidden;
          }
          .jte-config {
            padding: 8px 10px;
          }
          .jte-panel-title,
          .jte-table-title {
            height: 18px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            color: #334155;
            font-size: 8px;
            font-weight: 900;
            text-transform: uppercase;
            margin-bottom: 6px;
          }
          .jte-kicker {
            color: #94a3b8;
            font-size: 7px;
            font-weight: 800;
          }
          .jte-voucher-line {
            display: grid;
            grid-template-columns: 82px 132px 24px minmax(210px, 1fr);
            gap: 7px;
            align-items: center;
            margin-bottom: 8px;
          }
          .jte-transfer-line {
            height: 29px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            border-top: 1px solid #eef2f7;
          }
          .jte-label {
            color: #64748b;
            font-size: 8px;
            font-weight: 900;
            text-transform: uppercase;
            white-space: nowrap;
          }
          .jte-star {
            height: 24px;
            width: 24px;
            border-radius: 6px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: #eef2ff;
            color: #4f46e5;
            font-size: 11px;
            font-weight: 900;
          }
          .jte-totals {
            justify-self: end;
            display: grid;
            grid-template-columns: 118px 118px;
            gap: 7px;
          }
          .jte-totals div,
          .jte-balance {
            height: 25px;
            border-radius: 7px;
            border: 1px solid #e2e8f0;
            background: #f8fafc;
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 0 8px;
          }
          .jte-totals span {
            color: #94a3b8;
            font-size: 7px;
            font-weight: 900;
            text-transform: uppercase;
          }
          .jte-totals b {
            font-size: 11px;
            font-weight: 900;
          }
          .jte-totals .debit {
            color: #e11d48;
          }
          .jte-totals .credit {
            color: #047857;
          }
          .jte-balance {
            min-width: 116px;
            justify-content: center;
            font-size: 8px;
            font-weight: 900;
            text-transform: uppercase;
          }
          .jte-balance.ok {
            color: #047857;
            background: #ecfdf5;
            border-color: #bbf7d0;
          }
          .jte-balance.bad {
            color: #e11d48;
            background: #fff1f2;
            border-color: #fecdd3;
          }
          .jte-table-panel {
            display: flex;
            flex-direction: column;
          }
          .jte-table-title {
            flex: 0 0 29px;
            height: 29px;
            padding: 0 10px;
            margin: 0;
            border-bottom: 1px solid #e2e8f0;
            background: linear-gradient(90deg, #f8fafc, #eef2ff);
          }
          .jte-add {
            height: 23px;
            border: 0;
            border-radius: 7px;
            padding: 0 8px;
            background: #ecfdf5;
            color: #047857;
            display: flex;
            align-items: center;
            gap: 4px;
            font-size: 8px;
            font-weight: 900;
            text-transform: uppercase;
          }
          .jte-footer-panel {
            padding: 8px;
            display: grid;
            grid-template-columns: 74px minmax(0, 1fr) 80px 170px;
            gap: 8px;
            align-items: center;
          }
          .jte-footer-panel .cheque {
            justify-self: end;
          }
          .jte-status {
            height: 28px;
            flex: 0 0 28px;
            padding: 0 12px;
            background: rgba(255,255,255,0.85);
            border-top: 1px solid rgba(226,232,240,0.85);
            display: flex;
            align-items: center;
            justify-content: space-between;
            color: #64748b;
            font-size: 8px;
            font-weight: 900;
            text-transform: uppercase;
          }
          .jte-status span {
            display: flex;
            align-items: center;
            gap: 5px;
          }
          .jte-input,
          .jte-table-input {
            height: 27px !important;
            min-height: 27px !important;
            border-radius: 7px !important;
            border-color: #e2e8f0 !important;
            background: #f8fafc !important;
            font-size: 10px !important;
            font-weight: 700 !important;
            padding: 3px 8px !important;
          }
          .jte-table-input {
            height: 24px !important;
            min-height: 24px !important;
            border-radius: 5px !important;
            font-size: 9px !important;
            padding: 2px 6px !important;
          }
          .jte-table-input.amount {
            text-align: right;
            font-weight: 900 !important;
          }
          .jte-table-input.debit {
            color: #e11d48 !important;
            background: #fff1f2 !important;
            border-color: #fecdd3 !important;
          }
          .jte-table-input.credit {
            color: #047857 !important;
            background: #ecfdf5 !important;
            border-color: #bbf7d0 !important;
          }
          .mono {
            font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
          }
          .jte-shell .ant-radio-wrapper {
            font-size: 10px !important;
            font-weight: 800 !important;
            color: #475569 !important;
            margin-right: 24px !important;
          }
          .jte-table {
            flex: 1;
            min-height: 0;
          }
          .jte-table .ant-table-thead > tr > th {
            background: #f8fafc !important;
            padding: 6px 8px !important;
            border-bottom: 2px solid #e2e8f0 !important;
          }
          .jte-table .ant-table-tbody > tr > td {
            padding: 3px 6px !important;
            border-bottom: 1px solid #f1f5f9 !important;
          }
          .jte-table .ant-table-tbody > tr:hover > td {
            background: #f0f9ff !important;
          }
          .jte-th {
            color: #64748b;
            font-size: 8px;
            font-weight: 900;
            text-transform: uppercase;
          }
          .jte-cell {
            display: block;
            color: #475569;
            font-size: 10px;
            font-weight: 700;
            max-width: 100%;
          }
          .jte-member-cell {
            display: grid;
            grid-template-columns: minmax(0, 1fr) 22px;
            gap: 4px;
            align-items: center;
          }
          .jte-member-cell button,
          .jte-delete {
            height: 22px;
            width: 22px;
            border: 0;
            border-radius: 6px;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          .jte-member-cell button {
            background: #eef2ff;
            color: #4f46e5;
          }
          .jte-delete {
            background: transparent;
            color: #f43f5e;
          }
          .jte-narration {
            height: 54px !important;
            resize: none !important;
            border-color: #e2e8f0 !important;
            border-radius: 7px !important;
            background: #ffffff !important;
            font-size: 10px !important;
            font-weight: 700 !important;
          }
          .jte-shell .ant-input:focus,
          .jte-shell .ant-input-focused {
            box-shadow: 0 0 0 2px rgba(99,102,241,0.1) !important;
            border-color: #818cf8 !important;
            background: #ffffff !important;
          }
          @media (max-width: 900px) {
            .jte-grid {
              grid-template-rows: auto minmax(240px, 1fr) auto;
            }
            .jte-voucher-line {
              grid-template-columns: 76px 118px 20px 1fr;
            }
            .jte-totals {
              grid-template-columns: 96px 96px;
            }
            .jte-footer-panel {
              grid-template-columns: 70px minmax(0, 1fr) 76px 130px;
            }
          }
        `}</style>
      </div>
    </ConfigProvider>
  );
};

export default JournalTransferForm;
