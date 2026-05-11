import { ConfigProvider, DatePicker, Input, Modal, Radio, Select, Table } from 'antd';
import { ArrowRightLeft, Calendar, Landmark, RotateCcw, Save, Search, ShieldCheck, X } from 'lucide-react';
import { motion } from 'framer-motion';
import dayjs from 'dayjs';
import { useSelector } from 'react-redux';
import { RootState } from '../../../../../store';
import MemberLookup from '../../../../../components/shared/MemberLookup/MemberLookup';
import { FDWithdrawalHookReturn } from '../interface/FDWithdrawalInterestPaymentInterfaces';

const { Option } = Select;
const { TextArea } = Input;

const FDWithdrawalInterestPaymentForm: React.FC<FDWithdrawalHookReturn> = ({
  formData,
  actualAmount,
  bankBalance,
  data,
  updateField,
  handleSave,
  handleReset,
  handleExit,
  showLookupModal,
  setShowLookupModal,
  fetchMemberFDs,
  loading,
}) => {
  const themeState = useSelector((state: RootState) => state.theme);
  const accent = themeState.accentColor || '#4f46e5';

  const columns = [
    {
      title: <span className="fdw-th">AcNo</span>,
      dataIndex: 'acNo',
      key: 'acNo',
      width: '16%',
      render: (text: string) => <span className="fdw-cell mono">{text}</span>,
    },
    {
      title: <span className="fdw-th">CertNo</span>,
      dataIndex: 'certNo',
      key: 'certNo',
      width: '16%',
      render: (text: string) => <span className="fdw-cell mono">{text}</span>,
    },
    {
      title: <span className="fdw-th">Amount</span>,
      dataIndex: 'amount',
      key: 'amount',
      width: '20%',
      render: (v: number) => <span className="fdw-cell strong">Rs {Number(v || 0).toFixed(2)}</span>,
    },
    {
      title: <span className="fdw-th">Rate</span>,
      dataIndex: 'rate',
      key: 'rate',
      width: '14%',
      render: (v: number) => <span className="fdw-cell accent">{v}%</span>,
    },
    {
      title: <span className="fdw-th">LastPayDate</span>,
      dataIndex: 'lastPayDate',
      key: 'lastPayDate',
      width: '20%',
      render: (text: string) => <span className="fdw-cell">{text}</span>,
    },
    {
      title: <span className="fdw-th">Interest</span>,
      dataIndex: 'interest',
      key: 'interest',
      width: '14%',
      render: (v: number) => <span className="fdw-cell good">Rs {Number(v || 0).toFixed(2)}</span>,
    },
  ];

  const handleMemberSelect = (member: any) => {
    updateField('memberNo', member.memberNo.toString());
    fetchMemberFDs?.(member.memberNo.toString());
    setShowLookupModal?.(false);
  };

  const detailRows = [
    ['Cert. No.', formData.fdCertNo, 'fdCertNo'],
    ['Deposit Date', formData.depositDate, 'depositDate'],
    ['Rate', formData.rate, 'rate'],
    ['Deposit Unit', formData.depositUnit, 'depositUnit'],
    ['Dep. Per.', formData.depPer, 'depPer'],
    ['Maturity Date', formData.maturityDate, 'maturityDate'],
    ['FD Interest', formData.fdInterest, 'fdInterest'],
    ['Last IntPaid Date', formData.lastIntPaidDate, 'lastIntPaidDate'],
    ['FD Amount', formData.fdAmount, 'fdAmount'],
    ['Interest Paid', formData.interestPaid, 'interestPaid'],
    ['Int Payment Mode', formData.intPaymentMode, 'intPaymentMode'],
    ['Maturity Amount', formData.maturityAmount, 'maturityAmount'],
  ] as const;

  return (
    <ConfigProvider theme={{ token: { colorPrimary: accent, borderRadius: 6, fontSize: 11 } }}>
      <div className="fdw-shell">
        <div className="fdw-header">
          <div className="flex items-center gap-2">
            <div className="fdw-header-icon" style={{ background: `linear-gradient(135deg, ${accent} 0%, ${accent}dd 100%)` }}>
              <ArrowRightLeft size={14} />
            </div>
            <div>
              <h1 className="m-0 text-[10px] font-black text-slate-800 uppercase leading-none">FD Withdrawal / Int. Payment</h1>
              <div className="flex items-center gap-1 mt-0.5 text-[7px] font-bold text-slate-400 uppercase leading-none">
                <ShieldCheck size={7} style={{ color: accent }} /> Fixed Deposit Settlement
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button onClick={handleReset} className="fdw-action neutral"><RotateCcw size={10} /> Clear</button>
            <button onClick={handleSave} disabled={loading} className="fdw-action primary" style={{ background: `linear-gradient(135deg, ${accent} 0%, ${accent}dd 100%)` }}>
              <Save size={10} /> {loading ? 'Saving' : 'Save'}
            </button>
            <button onClick={handleExit} className="fdw-action danger"><X size={10} /> Exit</button>
          </div>
        </div>

        <div className="fdw-workspace">
          <div className="fdw-grid">
            <motion.section initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} className="fdw-panel fdw-identity">
              <div className="fdw-panel-title">
                <span>Voucher Scope</span>
                <span className="fdw-kicker">Legacy frame</span>
              </div>

              <div className="fdw-voucher-line">
                <label className="fdw-label">Voucher No.</label>
                <Input value={formData.voucherNo} onChange={(e) => updateField('voucherNo', e.target.value)} placeholder="Auto..." className="fdw-input mono" />
                <label className="fdw-label">Trans Date</label>
                <div className="fdw-date"><Calendar size={9} /> {dayjs().format('DD-MMM-YYYY')}</div>
              </div>

              <div className="fdw-radio-row">
                <Radio.Group value={formData.fdOption} onChange={(e) => updateField('fdOption', e.target.value)}>
                  <Radio value="interest">FD Interest</Radio>
                  <Radio value="payment">FD Payment</Radio>
                </Radio.Group>
              </div>

              <div className="fdw-member-grid">
                <label className="fdw-label">Member No.</label>
                <div className="fdw-member-input">
                  <Input
                    value={formData.memberNo}
                    onChange={(e) => updateField('memberNo', e.target.value)}
                    onPressEnter={() => fetchMemberFDs?.(formData.memberNo)}
                    placeholder="Member no..."
                    className="fdw-input mono"
                  />
                  <button onClick={() => setShowLookupModal?.(true)} title="Search member"><Search size={12} /></button>
                </div>

                <label className="fdw-label">Cert .No.</label>
                <Select value={formData.certNo || undefined} onChange={(val) => updateField('certNo', val)} className="fdw-select" placeholder="Select cert..." allowClear>
                  {data.map((row) => <Option key={row.certNo} value={row.certNo}>{row.certNo}</Option>)}
                </Select>

                <label className="fdw-label">Office No</label>
                <Input value={formData.officeNo} onChange={(e) => updateField('officeNo', e.target.value)} placeholder="Office..." className="fdw-input" />
              </div>
            </motion.section>

            <motion.section initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.03 }} className="fdw-panel fdw-details">
              <div className="fdw-panel-title">
                <span>FD Details</span>
                <span className="fdw-kicker">Account facts</span>
              </div>
              <Input value={formData.fdCertNo || ''} onChange={(e) => updateField('fdCertNo', e.target.value)} placeholder="Certificate summary..." className="fdw-input fdw-wide" />
              <div className="fdw-detail-grid">
                {detailRows.map(([label, value, field]) => (
                  <div className="fdw-detail-pair" key={field}>
                    <label>{label}</label>
                    <Input value={value} onChange={(e) => updateField(field, e.target.value)} className="fdw-input" />
                  </div>
                ))}
              </div>
            </motion.section>

            <motion.section initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 }} className="fdw-panel fdw-payment">
              <div className="fdw-panel-title">
                <span>Mode Of Payment</span>
                <span className="fdw-kicker">Settlement channel</span>
              </div>
              <div className="fdw-payment-line">
                <Radio.Group value={formData.paymentMode} onChange={(e) => updateField('paymentMode', e.target.value)}>
                  <Radio value="cash">CASH</Radio>
                  <Radio value="bank">BANK</Radio>
                </Radio.Group>
                <div className="fdw-amount-pill">
                  <span>Actual Amount</span>
                  <b>Rs {actualAmount.toFixed(2)}</b>
                </div>
                <div className="fdw-amount-pill bank">
                  <span>Bank Bal</span>
                  <b>Rs {bankBalance.toFixed(2)}</b>
                </div>
              </div>
              <div className="fdw-cheque-grid">
                <label className="fdw-label muted">Cheque Details</label>
                <DatePicker value={formData.chequeDate ? dayjs(formData.chequeDate) : null} onChange={(date) => updateField('chequeDate', date)} format="DD-MMM-YYYY" className="fdw-date-picker" />
                <Input value={formData.chequeNo} onChange={(e) => updateField('chequeNo', e.target.value)} placeholder="Cheque no..." className="fdw-input mono" />
                <Select value={formData.bankName || undefined} onChange={(val) => updateField('bankName', val)} className="fdw-select" placeholder="Select bank..." allowClear>
                  <Option value="sbi">State Bank of India</Option>
                  <Option value="hdfc">HDFC Bank</Option>
                  <Option value="icici">ICICI Bank</Option>
                </Select>
              </div>
            </motion.section>

            <motion.section initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.09 }} className="fdw-panel fdw-table-panel">
              <div className="fdw-panel-title table-title">
                <span><Landmark size={11} /> Deposit Control Ledger</span>
                <span className="fdw-kicker">{data.length} row(s)</span>
              </div>
              <Table
                columns={columns}
                dataSource={data}
                rowKey="key"
                size="small"
                pagination={false}
                className="fdw-table"
                scroll={{ y: 'calc(100vh - 440px)' }}
                locale={{ emptyText: <span className="text-[9px] text-slate-400 py-3 block">No FD records loaded</span> }}
              />
            </motion.section>

            <motion.section initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }} className="fdw-panel fdw-narration">
              <label className="fdw-label">Narration</label>
              <TextArea value={formData.narration} onChange={(e) => updateField('narration', e.target.value)} rows={2} placeholder="Enter narration..." />
            </motion.section>
          </div>
        </div>

        <div className="fdw-footer">
          <span><ShieldCheck size={9} style={{ color: accent }} /> FD Settlement</span>
          <span>{formData.fdOption === 'interest' ? 'INTEREST PAYOUT' : 'FD PAYMENT'}</span>
        </div>

        <Modal open={showLookupModal} onCancel={() => setShowLookupModal?.(false)} footer={null} width={900} destroyOnHidden>
          <MemberLookup isModal={true} onClose={() => setShowLookupModal?.(false)} onSelect={handleMemberSelect} />
        </Modal>

        <style>{`
          .fdw-shell {
            height: 100vh;
            display: flex;
            flex-direction: column;
            overflow: hidden;
            background: linear-gradient(135deg, #f8fafc 0%, #eef2ff 45%, #f8fafc 100%);
            font-family: Inter, ui-sans-serif, system-ui, sans-serif;
          }
          .fdw-header {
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
          .fdw-header-icon {
            width: 26px;
            height: 26px;
            border-radius: 8px;
            color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 8px 16px rgba(79,70,229,0.16);
          }
          .fdw-action {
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
          .fdw-action:active {
            transform: scale(0.96);
          }
          .fdw-action.neutral {
            background: #f1f5f9;
            color: #475569;
          }
          .fdw-action.primary {
            color: white;
            box-shadow: 0 8px 14px rgba(79,70,229,0.16);
          }
          .fdw-action.danger {
            background: #fff1f2;
            color: #e11d48;
          }
          .fdw-workspace {
            flex: 1;
            min-height: 0;
            overflow: auto;
            padding: 8px;
          }
          .fdw-grid {
            max-width: 1180px;
            min-height: 100%;
            margin: 0 auto;
            display: grid;
            grid-template-columns: minmax(360px, 1fr) minmax(390px, 0.9fr);
            grid-template-rows: 188px 94px minmax(150px, 1fr) 76px;
            gap: 8px;
          }
          .fdw-panel {
            min-width: 0;
            min-height: 0;
            background: rgba(255,255,255,0.92);
            border: 1px solid rgba(203,213,225,0.72);
            border-radius: 8px;
            box-shadow: 0 4px 14px rgba(15,23,42,0.05);
            overflow: hidden;
          }
          .fdw-identity {
            grid-column: 1;
            grid-row: 1;
            padding: 8px;
          }
          .fdw-details {
            grid-column: 2;
            grid-row: 1;
            padding: 8px;
          }
          .fdw-payment {
            grid-column: 1 / 3;
            grid-row: 2;
            padding: 8px;
          }
          .fdw-table-panel {
            grid-column: 1 / 3;
            grid-row: 3;
          }
          .fdw-narration {
            grid-column: 1 / 3;
            grid-row: 4;
            padding: 8px;
            display: grid;
            grid-template-columns: 82px minmax(0, 1fr);
            align-items: center;
            gap: 8px;
          }
          .fdw-panel-title {
            height: 18px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            color: #334155;
            font-size: 8px;
            font-weight: 900;
            text-transform: uppercase;
            margin-bottom: 6px;
          }
          .fdw-panel-title.table-title {
            height: 29px;
            padding: 0 10px;
            margin: 0;
            border-bottom: 1px solid #e2e8f0;
            background: linear-gradient(90deg, #f8fafc, #eef2ff);
          }
          .fdw-panel-title.table-title span:first-child {
            display: flex;
            align-items: center;
            gap: 5px;
          }
          .fdw-kicker {
            color: #94a3b8;
            font-size: 7px;
            font-weight: 800;
          }
          .fdw-voucher-line {
            display: grid;
            grid-template-columns: 82px minmax(110px, 1fr) 72px 106px;
            gap: 6px;
            align-items: center;
            margin-bottom: 7px;
          }
          .fdw-radio-row {
            height: 29px;
            display: flex;
            align-items: center;
            border-top: 1px solid #eef2f7;
            border-bottom: 1px solid #eef2f7;
            margin-bottom: 7px;
          }
          .fdw-member-grid {
            display: grid;
            grid-template-columns: 82px minmax(0, 1fr);
            gap: 6px;
            align-items: center;
          }
          .fdw-member-input {
            display: grid;
            grid-template-columns: minmax(0, 1fr) 28px;
            gap: 5px;
          }
          .fdw-member-input button {
            height: 27px;
            border: 0;
            border-radius: 7px;
            background: #eef2ff;
            color: #4f46e5;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: background 120ms ease, color 120ms ease;
          }
          .fdw-member-input button:hover {
            background: #4f46e5;
            color: white;
          }
          .fdw-detail-grid {
            height: calc(100% - 52px);
            min-height: 0;
            overflow: auto;
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 5px 8px;
            padding-right: 3px;
          }
          .fdw-detail-pair {
            display: grid;
            grid-template-columns: 96px minmax(0, 1fr);
            gap: 5px;
            align-items: center;
          }
          .fdw-detail-pair label,
          .fdw-label {
            color: #64748b;
            font-size: 8px;
            font-weight: 900;
            text-transform: uppercase;
            white-space: nowrap;
          }
          .fdw-date {
            height: 27px;
            border: 1px solid #c7d2fe;
            border-radius: 7px;
            background: #eef2ff;
            color: #4338ca;
            font-size: 10px;
            font-weight: 900;
            display: flex;
            align-items: center;
            gap: 5px;
            padding: 0 8px;
          }
          .fdw-payment-line {
            display: grid;
            grid-template-columns: 190px 1fr 1fr;
            gap: 8px;
            align-items: center;
            margin-bottom: 7px;
          }
          .fdw-amount-pill {
            height: 26px;
            border-radius: 7px;
            background: #eef2ff;
            border: 1px solid #c7d2fe;
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 0 9px;
          }
          .fdw-amount-pill.bank {
            background: #ecfdf5;
            border-color: #bbf7d0;
          }
          .fdw-amount-pill span {
            color: #64748b;
            font-size: 8px;
            font-weight: 900;
            text-transform: uppercase;
          }
          .fdw-amount-pill b {
            color: #4338ca;
            font-size: 11px;
            font-weight: 900;
          }
          .fdw-amount-pill.bank b {
            color: #047857;
          }
          .fdw-cheque-grid {
            display: grid;
            grid-template-columns: 92px 150px 130px minmax(180px, 1fr);
            gap: 7px;
            align-items: center;
          }
          .fdw-label.muted {
            color: #94a3b8;
          }
          .fdw-footer {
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
          .fdw-footer span {
            display: flex;
            align-items: center;
            gap: 5px;
          }
          .fdw-input,
          .fdw-select .ant-select-selector,
          .fdw-date-picker {
            height: 27px !important;
            min-height: 27px !important;
            border-radius: 7px !important;
            border-color: #e2e8f0 !important;
            background: #f8fafc !important;
            font-size: 10px !important;
            font-weight: 700 !important;
          }
          .fdw-input {
            padding: 3px 8px !important;
          }
          .fdw-input.mono,
          .mono {
            font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
          }
          .fdw-wide {
            width: 100%;
            margin-bottom: 7px;
          }
          .fdw-shell .ant-radio-wrapper {
            font-size: 10px !important;
            font-weight: 800 !important;
            color: #475569 !important;
          }
          .fdw-table .ant-table-thead > tr > th {
            background: #f8fafc !important;
            padding: 6px 8px !important;
            border-bottom: 2px solid #e2e8f0 !important;
          }
          .fdw-table .ant-table-tbody > tr > td {
            padding: 3px 7px !important;
            border-bottom: 1px solid #f1f5f9 !important;
          }
          .fdw-table .ant-table-tbody > tr:hover > td {
            background: #f0f9ff !important;
          }
          .fdw-th {
            color: #64748b;
            font-size: 8px;
            font-weight: 900;
            text-transform: uppercase;
          }
          .fdw-cell {
            color: #475569;
            font-size: 10px;
            font-weight: 700;
          }
          .fdw-cell.strong,
          .fdw-cell.accent {
            color: #4338ca;
            font-weight: 900;
          }
          .fdw-cell.good {
            color: #047857;
            font-weight: 900;
          }
          .fdw-narration textarea {
            height: 54px !important;
            resize: none !important;
            border-color: #e2e8f0 !important;
            border-radius: 7px !important;
            background: #ffffff !important;
            font-size: 10px !important;
            font-weight: 700 !important;
          }
          .fdw-shell .ant-input:focus,
          .fdw-shell .ant-picker-focused,
          .fdw-shell .ant-select-focused .ant-select-selector {
            box-shadow: 0 0 0 2px rgba(99,102,241,0.1) !important;
            border-color: #818cf8 !important;
            background: #ffffff !important;
          }
          @media (max-width: 900px) {
            .fdw-workspace {
              padding: 6px;
            }
            .fdw-grid {
              grid-template-columns: 1fr;
              grid-template-rows: auto auto auto minmax(150px, 1fr) auto;
            }
            .fdw-identity,
            .fdw-details,
            .fdw-payment,
            .fdw-table-panel,
            .fdw-narration {
              grid-column: 1;
              grid-row: auto;
            }
            .fdw-details {
              min-height: 190px;
            }
            .fdw-payment-line {
              grid-template-columns: 170px 1fr 1fr;
            }
          }
        `}</style>
      </div>
    </ConfigProvider>
  );
};

export default FDWithdrawalInterestPaymentForm;
