import React from 'react';
import { ConfigProvider, Select } from 'antd';
import { Building2, CalendarDays, RotateCcw, ServerCog, ShieldCheck, X, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import { useSelector } from 'react-redux';
import { RootState } from '../../../../../store';
import { GenerateHookReturn } from '../interface/GenerateInterfaces';

const { Option } = Select;

const GenerateForm: React.FC<GenerateHookReturn> = ({
  formData,
  updateField,
  resetForm,
  generateDemand,
  handleExit,
}) => {
  const themeState = useSelector((state: RootState) => state.theme);
  const accent = themeState.accentColor || '#4f46e5';
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const years = Array.from({ length: 8 }, (_, i) => (2023 + i).toString());

  const divisions = [
    { value: 'BHILAI', label: 'BHILAI', code: '1' },
    { value: 'RAIPUR', label: 'RAIPUR', code: '2' },
  ];
  const branches = [
    { value: '1-BHILAI-BHILAI', label: '1-BHILAI-BHILAI', code: '1' },
    { value: '2-POWER HOUSE-POWER HOUSE', label: '2-POWER HOUSE-POWER HOUSE', code: '2' },
  ];

  const divisionCode = divisions.find((item) => item.value === formData.divisionRO)?.code || '1';
  const fromCode = branches.find((item) => item.value === formData.from)?.code || '1';
  const toCode = branches.find((item) => item.value === formData.to)?.code || '2';

  return (
    <ConfigProvider theme={{ token: { colorPrimary: accent, borderRadius: 6, fontSize: 11 } }}>
      <div className="gen-shell">
        <div className="gen-header">
          <div className="flex items-center gap-2">
            <div className="gen-header-icon" style={{ background: `linear-gradient(135deg, ${accent} 0%, ${accent}dd 100%)` }}>
              <ServerCog size={14} />
            </div>
            <div>
              <h1 className="m-0 text-[10px] font-black text-slate-800 uppercase leading-none">Demand Generation</h1>
              <div className="flex items-center gap-1 mt-0.5 text-[7px] font-bold text-slate-400 uppercase leading-none">
                <ShieldCheck size={7} style={{ color: accent }} /> Demand & Recovery
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button onClick={resetForm} className="gen-action neutral"><RotateCcw size={10} /> Clear</button>
            <button onClick={generateDemand} className="gen-action primary" style={{ background: `linear-gradient(135deg, ${accent} 0%, ${accent}dd 100%)` }}>
              <Zap size={10} /> Generate
            </button>
            <button onClick={handleExit} className="gen-action danger"><X size={10} /> Exit</button>
          </div>
        </div>

        <div className="gen-workspace">
          <motion.div initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} className="gen-window">
            <div className="gen-title">DEMAND GENERATION</div>

            <section className="gen-period-panel">
              <label className="gen-label">Month</label>
              <Select value={formData.month} onChange={(v) => updateField('month', v)} className="gen-select month">
                {months.map((month) => <Option key={month} value={month}>{month}</Option>)}
              </Select>

              <label className="gen-label">Year</label>
              <Select value={formData.year} onChange={(v) => updateField('year', v)} className="gen-select year">
                {years.map((year) => <Option key={year} value={year}>{year}</Option>)}
              </Select>
            </section>

            <section className="gen-office-panel">
              <div className="gen-panel-title">Office</div>
              <div className="gen-office-grid">
                <label className="gen-label">Division/RO</label>
                <Select value={formData.divisionRO || undefined} onChange={(v) => updateField('divisionRO', v)} className="gen-select wide" placeholder="Select division">
                  {divisions.map((item) => <Option key={item.value} value={item.value}>{item.label}</Option>)}
                </Select>
                <span className="gen-code">{divisionCode}</span>

                <label className="gen-label">From</label>
                <Select value={formData.from || undefined} onChange={(v) => updateField('from', v)} className="gen-select wide" placeholder="Select from branch">
                  {branches.map((item) => <Option key={item.value} value={item.value}>{item.label}</Option>)}
                </Select>
                <span className="gen-code">{fromCode}</span>

                <label className="gen-label">To</label>
                <Select value={formData.to || undefined} onChange={(v) => updateField('to', v)} className="gen-select wide" placeholder="Select to branch">
                  {branches.map((item) => <Option key={item.value} value={item.value}>{item.label}</Option>)}
                </Select>
                <span className="gen-code">{toCode}</span>
              </div>
            </section>

            <section className="gen-empty-lane">
              <div className="gen-empty-line" />
            </section>
          </motion.div>
        </div>

        <div className="gen-status">
          <span><CalendarDays size={9} style={{ color: accent }} /> {formData.month} {formData.year}</span>
          <span><Building2 size={9} style={{ color: accent }} /> {formData.divisionRO || 'No division selected'}</span>
        </div>

        <style>{`
          .gen-shell {
            height: 100vh;
            display: flex;
            flex-direction: column;
            overflow: hidden;
            background: linear-gradient(135deg, #f8fafc 0%, #eef2ff 45%, #f8fafc 100%);
            font-family: Inter, ui-sans-serif, system-ui, sans-serif;
          }
          .gen-header {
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
          .gen-header-icon {
            width: 26px;
            height: 26px;
            border-radius: 8px;
            color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 8px 16px rgba(79,70,229,0.16);
          }
          .gen-action {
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
          .gen-action:active {
            transform: scale(0.96);
          }
          .gen-action.neutral {
            background: #f1f5f9;
            color: #475569;
          }
          .gen-action.primary {
            color: white;
            box-shadow: 0 8px 14px rgba(79,70,229,0.16);
          }
          .gen-action.danger {
            background: #fff1f2;
            color: #e11d48;
          }
          .gen-workspace {
            flex: 1;
            min-height: 0;
            overflow: auto;
            padding: 8px;
          }
          .gen-window {
            max-width: 860px;
            min-height: 292px;
            margin: 0 auto;
            background: rgba(255,255,255,0.92);
            border: 1px solid rgba(79,70,229,0.22);
            border-radius: 8px;
            box-shadow: 0 4px 14px rgba(15,23,42,0.06);
            overflow: hidden;
            display: grid;
            grid-template-rows: 30px 46px 114px minmax(88px, 1fr);
          }
          .gen-title {
            height: 30px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: linear-gradient(90deg, #f8fafc, #eef2ff);
            border-bottom: 1px solid #e2e8f0;
            color: #334155;
            font-size: 11px;
            font-weight: 900;
            text-transform: uppercase;
          }
          .gen-period-panel {
            padding: 8px 14px;
            display: grid;
            grid-template-columns: 88px 128px 72px 128px 1fr;
            gap: 8px;
            align-items: center;
            border-bottom: 1px solid #eef2f7;
          }
          .gen-office-panel {
            position: relative;
            margin: 8px 12px 0;
            padding: 14px 10px 10px;
            border: 1px solid #e2e8f0;
            border-radius: 7px;
            background: #fbfdff;
          }
          .gen-panel-title {
            position: absolute;
            top: -10px;
            left: 10px;
            padding: 0 5px;
            background: #fbfdff;
            color: #64748b;
            font-size: 8px;
            font-weight: 900;
            text-transform: uppercase;
          }
          .gen-office-grid {
            display: grid;
            grid-template-columns: 92px minmax(280px, 1fr) 32px;
            gap: 6px 8px;
            align-items: center;
          }
          .gen-label {
            color: #64748b;
            font-size: 10px;
            font-weight: 900;
            white-space: nowrap;
          }
          .gen-code {
            color: #4338ca;
            font-size: 10px;
            font-weight: 900;
          }
          .gen-empty-lane {
            min-height: 0;
            padding: 8px 12px;
          }
          .gen-empty-line {
            height: 100%;
            min-height: 62px;
            border-radius: 7px;
            background: linear-gradient(180deg, #f8fafc, #f1f5f9);
            border: 1px solid #e2e8f0;
          }
          .gen-select .ant-select-selector {
            height: 27px !important;
            min-height: 27px !important;
            border-radius: 7px !important;
            border-color: #e2e8f0 !important;
            background: #f8fafc !important;
            font-size: 10px !important;
            font-weight: 800 !important;
            color: #334155 !important;
          }
          .gen-select.month,
          .gen-select.year {
            width: 128px;
          }
          .gen-select.wide {
            width: 100%;
          }
          .gen-status {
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
          .gen-status span {
            display: flex;
            align-items: center;
            gap: 5px;
          }
          .gen-shell .ant-select-focused .ant-select-selector {
            box-shadow: 0 0 0 2px rgba(99,102,241,0.1) !important;
            border-color: #818cf8 !important;
            background: #ffffff !important;
          }
          @media (max-width: 760px) {
            .gen-window {
              max-width: none;
            }
            .gen-period-panel {
              grid-template-columns: 58px 110px 48px 110px;
            }
            .gen-office-grid {
              grid-template-columns: 78px minmax(180px, 1fr) 28px;
            }
            .gen-label {
              font-size: 9px;
            }
          }
        `}</style>
      </div>
    </ConfigProvider>
  );
};

export default GenerateForm;
