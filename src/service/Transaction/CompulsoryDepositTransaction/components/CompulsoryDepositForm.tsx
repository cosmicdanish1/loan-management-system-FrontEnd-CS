import React from 'react';
import { ConfigProvider, Input, Select, Spin, Table } from 'antd';
import { ArrowRightLeft, Landmark, LayoutGrid, RotateCcw, Save, ShieldCheck, X } from 'lucide-react';
import { motion } from 'framer-motion';
import { useSelector } from 'react-redux';
import { RootState } from '../../../../store';
import { CompulsoryDepositHookReturn } from '../interface/CompulsoryDepositInterfaces';

const { Option } = Select;

const CompulsoryDepositForm: React.FC<CompulsoryDepositHookReturn> = ({
  formData,
  members,
  incomeHeads,
  isLoading,
  isPosting,
  updateField,
  updateMemberAmount,
  handleSave,
  handleReset,
  handleExit,
  distributeEqually,
}) => {
  const themeState = useSelector((state: RootState) => state.theme);
  const accent = themeState.accentColor || '#4f46e5';
  const distributedTotal = members.reduce((sum, member) => sum + (parseFloat(String(member.postAmount || 0)) || 0), 0);

  const columns = [
    {
      title: <span className="cdt-th">MBNO</span>,
      dataIndex: 'memberNo',
      key: 'memberNo',
      width: '12%',
      render: (val: number) => <span className="cdt-cell mono">{val}</span>,
    },
    {
      title: <span className="cdt-th">Name</span>,
      dataIndex: 'memberName',
      key: 'memberName',
      width: '36%',
      render: (val: string) => <span className="cdt-cell truncate" title={val}>{val}</span>,
    },
    {
      title: <span className="cdt-th">Current CD Balance</span>,
      dataIndex: 'currentBalance',
      key: 'currentBalance',
      width: '24%',
      render: (val: number) => <span className="cdt-cell good">Rs {Number(val || 0).toLocaleString('en-IN')}</span>,
    },
    {
      title: <span className="cdt-th">Post Amount</span>,
      key: 'postAmount',
      width: '20%',
      render: (_: any, record: any) => (
        <Input
          size="small"
          value={record.postAmount}
          onChange={(e) => updateMemberAmount(record.memberNo, e.target.value)}
          placeholder="0.00"
          className="cdt-table-input amount"
        />
      ),
    },
  ];

  return (
    <ConfigProvider theme={{ token: { colorPrimary: accent, borderRadius: 6, fontSize: 11 } }}>
      <div className="cdt-shell">
        <div className="cdt-header">
          <div className="flex items-center gap-2">
            <div className="cdt-header-icon" style={{ background: `linear-gradient(135deg, ${accent} 0%, ${accent}dd 100%)` }}>
              <Landmark size={14} />
            </div>
            <div>
              <h1 className="m-0 text-[10px] font-black text-slate-800 uppercase leading-none">Compulsory Deposit Transaction</h1>
              <div className="flex items-center gap-1 mt-0.5 text-[7px] font-bold text-slate-400 uppercase leading-none">
                <ShieldCheck size={7} style={{ color: accent }} /> Bulk CD Posting
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button onClick={distributeEqually} disabled={isLoading || isPosting} className="cdt-action neutral"><ArrowRightLeft size={10} /> Distribute</button>
            <button onClick={handleReset} disabled={isPosting} className="cdt-action neutral"><RotateCcw size={10} /> Clear</button>
            <button onClick={handleSave} disabled={isPosting || isLoading} className="cdt-action primary" style={{ background: `linear-gradient(135deg, ${accent} 0%, ${accent}dd 100%)` }}>
              {isPosting ? <Spin size="small" /> : <Save size={10} />} Post
            </button>
            <button onClick={handleExit} className="cdt-action danger"><X size={10} /> Exit</button>
          </div>
        </div>

        <div className="cdt-workspace">
          <div className="cdt-grid">
            <motion.section initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} className="cdt-panel cdt-config">
              <div className="cdt-panel-title">
                <span>Deposit Configuration</span>
                <span className="cdt-kicker">{members.length} member(s)</span>
              </div>
              <div className="cdt-config-line">
                <label className="cdt-label">Amount</label>
                <Input
                  value={formData.amount}
                  onChange={(e) => updateField('amount', e.target.value)}
                  placeholder="0.00"
                  className="cdt-input amount"
                />

                <label className="cdt-label">Income Head</label>
                <Select
                  value={formData.incomeHead || undefined}
                  onChange={(val) => updateField('incomeHead', val)}
                  className="cdt-select"
                  placeholder="Select GL Head"
                  loading={isLoading}
                  showSearch
                  optionFilterProp="children"
                >
                  {incomeHeads.map((head) => (
                    <Option key={head.code} value={head.code}>
                      {head.code} - {head.name}
                    </Option>
                  ))}
                </Select>

                <label className="cdt-label">Narration</label>
                <Input
                  value={formData.narration}
                  onChange={(e) => updateField('narration', e.target.value)}
                  placeholder="Narration..."
                  className="cdt-input"
                />
              </div>
            </motion.section>

            <motion.section initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.04 }} className="cdt-panel cdt-table-panel">
              <div className="cdt-table-title">
                <div className="flex items-center gap-1.5">
                  <LayoutGrid size={11} style={{ color: accent }} />
                  <span>Member Distribution Matrix</span>
                </div>
                <div className="cdt-total-pill">
                  <span>Distributed</span>
                  <b>Rs {distributedTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</b>
                </div>
              </div>
              <Table
                columns={columns}
                dataSource={members.map((member) => ({ ...member, key: member.memberNo }))}
                pagination={false}
                rowKey="key"
                size="small"
                loading={isLoading}
                className="cdt-table"
                scroll={{ y: 'calc(100vh - 232px)' }}
                locale={{
                  emptyText: <span className="text-[9px] text-slate-400 py-3 block">No active members found</span>,
                }}
              />
            </motion.section>
          </div>
        </div>

        <div className="cdt-status">
          <span><ShieldCheck size={9} style={{ color: accent }} /> Compulsory Deposit</span>
          <span>Mode: Bulk Deposit</span>
        </div>

        <style>{`
          .cdt-shell {
            height: 100vh;
            display: flex;
            flex-direction: column;
            overflow: hidden;
            background: linear-gradient(135deg, #f8fafc 0%, #eef2ff 45%, #f8fafc 100%);
            font-family: Inter, ui-sans-serif, system-ui, sans-serif;
          }
          .cdt-header {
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
          .cdt-header-icon {
            width: 26px;
            height: 26px;
            border-radius: 8px;
            color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 8px 16px rgba(79,70,229,0.16);
          }
          .cdt-action {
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
          .cdt-action:active {
            transform: scale(0.96);
          }
          .cdt-action.neutral {
            background: #f1f5f9;
            color: #475569;
          }
          .cdt-action.primary {
            color: white;
            box-shadow: 0 8px 14px rgba(79,70,229,0.16);
          }
          .cdt-action.danger {
            background: #fff1f2;
            color: #e11d48;
          }
          .cdt-action:disabled {
            opacity: 0.55;
            cursor: not-allowed;
          }
          .cdt-workspace {
            flex: 1;
            min-height: 0;
            overflow: auto;
            padding: 8px;
          }
          .cdt-grid {
            max-width: 1180px;
            min-height: 100%;
            margin: 0 auto;
            display: grid;
            grid-template-rows: 76px minmax(260px, 1fr);
            gap: 8px;
          }
          .cdt-panel {
            min-width: 0;
            min-height: 0;
            background: rgba(255,255,255,0.92);
            border: 1px solid rgba(203,213,225,0.72);
            border-radius: 8px;
            box-shadow: 0 4px 14px rgba(15,23,42,0.05);
            overflow: hidden;
          }
          .cdt-config {
            padding: 8px 10px;
          }
          .cdt-panel-title,
          .cdt-table-title {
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
          .cdt-kicker {
            color: #94a3b8;
            font-size: 7px;
            font-weight: 800;
          }
          .cdt-config-line {
            display: grid;
            grid-template-columns: 54px 118px 84px minmax(220px, 1fr) 74px minmax(180px, 0.75fr);
            gap: 7px;
            align-items: center;
          }
          .cdt-label {
            color: #64748b;
            font-size: 8px;
            font-weight: 900;
            text-transform: uppercase;
            white-space: nowrap;
          }
          .cdt-input,
          .cdt-select .ant-select-selector {
            height: 27px !important;
            min-height: 27px !important;
            border-radius: 7px !important;
            border-color: #e2e8f0 !important;
            background: #f8fafc !important;
            font-size: 10px !important;
            font-weight: 700 !important;
          }
          .cdt-input {
            padding: 3px 8px !important;
          }
          .cdt-input.amount {
            color: #4338ca !important;
            font-weight: 900 !important;
            text-align: right;
            background: #eef2ff !important;
            border-color: #c7d2fe !important;
          }
          .cdt-table-panel {
            display: flex;
            flex-direction: column;
          }
          .cdt-table-title {
            flex: 0 0 29px;
            height: 29px;
            padding: 0 10px;
            margin: 0;
            border-bottom: 1px solid #e2e8f0;
            background: linear-gradient(90deg, #f8fafc, #eef2ff);
          }
          .cdt-total-pill {
            height: 22px;
            border-radius: 7px;
            background: #eef2ff;
            border: 1px solid #c7d2fe;
            display: flex;
            align-items: center;
            gap: 8px;
            padding: 0 8px;
          }
          .cdt-total-pill span {
            color: #64748b;
            font-size: 7px;
            font-weight: 900;
            text-transform: uppercase;
          }
          .cdt-total-pill b {
            color: #4338ca;
            font-size: 10px;
            font-weight: 900;
          }
          .cdt-table {
            flex: 1;
            min-height: 0;
          }
          .cdt-table .ant-table-thead > tr > th {
            background: #f8fafc !important;
            padding: 6px 8px !important;
            border-bottom: 2px solid #e2e8f0 !important;
          }
          .cdt-table .ant-table-tbody > tr > td {
            padding: 3px 7px !important;
            border-bottom: 1px solid #f1f5f9 !important;
          }
          .cdt-table .ant-table-tbody > tr:hover > td {
            background: #f0f9ff !important;
          }
          .cdt-th {
            color: #64748b;
            font-size: 8px;
            font-weight: 900;
            text-transform: uppercase;
          }
          .cdt-cell {
            display: block;
            color: #475569;
            font-size: 10px;
            font-weight: 700;
            max-width: 100%;
          }
          .cdt-cell.mono {
            font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
            color: #4338ca;
            font-weight: 900;
          }
          .cdt-cell.good {
            color: #047857;
            font-weight: 900;
          }
          .cdt-table-input {
            height: 24px !important;
            min-height: 24px !important;
            border-radius: 5px !important;
            border-color: #e2e8f0 !important;
            background: #f8fafc !important;
            font-size: 9px !important;
            font-weight: 800 !important;
            padding: 2px 6px !important;
          }
          .cdt-table-input.amount {
            color: #4338ca !important;
            text-align: right;
            background: #eef2ff !important;
            border-color: #c7d2fe !important;
          }
          .cdt-status {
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
          .cdt-status span {
            display: flex;
            align-items: center;
            gap: 5px;
          }
          .cdt-shell .ant-input:focus,
          .cdt-shell .ant-input-focused,
          .cdt-shell .ant-select-focused .ant-select-selector {
            box-shadow: 0 0 0 2px rgba(99,102,241,0.1) !important;
            border-color: #818cf8 !important;
            background: #ffffff !important;
          }
          @media (max-width: 860px) {
            .cdt-grid {
              grid-template-rows: auto minmax(260px, 1fr);
            }
            .cdt-config-line {
              grid-template-columns: 54px 110px 78px minmax(180px, 1fr);
            }
            .cdt-config-line .cdt-label:nth-of-type(3),
            .cdt-config-line .cdt-input:last-child {
              grid-column: span 2;
            }
          }
        `}</style>
      </div>
    </ConfigProvider>
  );
};

export default CompulsoryDepositForm;
