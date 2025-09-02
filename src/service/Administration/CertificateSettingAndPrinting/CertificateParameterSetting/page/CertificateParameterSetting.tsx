import React from 'react';
import { Search, Save, X, XCircle } from 'lucide-react';

// Types
interface CertificateField {
  id: string;
  name: string;
  row: number;
  col: number;
  flag: boolean;
  inWo: string;
  length: number;
  visible: boolean;
}

interface CertificateFormat {
  formatName: string;
  accountType: string;
}

interface CertificateDetailSetting {
  formatName: string;
  fields: CertificateField[];
}

type TabType = 'format' | 'detail';

interface CertificateParametersState {
  activeTab: TabType;
  formatSetting: CertificateFormat;
  detailSetting: CertificateDetailSetting;
}

// Custom Hook
const useCertificateParameters = () => {
  const [state, setState] = React.useState<CertificateParametersState>({
    activeTab: 'format',
    formatSetting: {
      formatName: '',
      accountType: 'Fixed Deposit - FD'
    },
    detailSetting: {
      formatName: '',
      fields: [
        {
          id: '1',
          name: 'Name',
          row: 0,
          col: 0,
          flag: true,
          inWo: '',
          length: 0,
          visible: true
        }
      ]
    }
  });

  const switchTab = React.useCallback((tab: TabType) => {
    setState(prev => ({ ...prev, activeTab: tab }));
  }, []);

  const updateFormatSetting = React.useCallback((format: Partial<CertificateFormat>) => {
    setState(prev => ({
      ...prev,
      formatSetting: { ...prev.formatSetting, ...format }
    }));
  }, []);

  const updateDetailSetting = React.useCallback((detail: Partial<CertificateDetailSetting>) => {
    setState(prev => ({
      ...prev,
      detailSetting: { ...prev.detailSetting, ...detail }
    }));
  }, []);

  const updateField = React.useCallback((fieldId: string, updates: Partial<CertificateField>) => {
    setState(prev => ({
      ...prev,
      detailSetting: {
        ...prev.detailSetting,
        fields: prev.detailSetting.fields.map(field =>
          field.id === fieldId ? { ...field, ...updates } : field
        )
      }
    }));
  }, []);

  const handleFind = React.useCallback(() => {
    console.log('Find action triggered');
  }, []);

  const handleSave = React.useCallback(() => {
    console.log('Save action triggered', state);
  }, [state]);

  const handleCancel = React.useCallback(() => {
    console.log('Cancel action triggered');
    setState(prev => ({
      ...prev,
      formatSetting: { formatName: '', accountType: 'Fixed Deposit - FD' },
      detailSetting: { formatName: '', fields: [] }
    }));
  }, []);

  const handleExit = React.useCallback(() => {
    console.log('Exit action triggered');
  }, []);

  return {
    state,
    switchTab,
    updateFormatSetting,
    updateDetailSetting,
    updateField,
    actions: {
      handleFind,
      handleSave,
      handleCancel,
      handleExit
    }
  };
};

// Main Component
const CertificateParametersSetting = () => {
  const {
    state,
    switchTab,
    updateFormatSetting,
    updateDetailSetting,
    updateField,
    actions
  } = useCertificateParameters();

  return (
    <div className="w-full max-w-6xl mx-auto p-4 bg-gray-100 min-h-screen">
      {/* Window Frame */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-2 rounded-t-lg">
        <h1 className="text-sm font-medium">Certificate Parameters Setting</h1>
      </div>

      <div className="bg-gray-200 border border-gray-400 rounded-b-lg shadow-lg">
        {/* Main Content Area */}
        <div className="p-4">
          {/* Tab Selection */}
          <div className="mb-4">
            <div className="bg-gray-300 p-3 rounded border border-gray-400">
              <h2 className="text-sm font-medium mb-3">Certificate Parameters Setting</h2>
              
              <div className="flex gap-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="tab"
                    checked={state.activeTab === 'format'}
                    onChange={() => switchTab('format')}
                    className="w-4 h-4"
                  />
                  <span className="text-sm border border-gray-600 px-2 py-1 bg-white">
                    Certificate Format Setting
                  </span>
                </label>
                
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="tab"
                    checked={state.activeTab === 'detail'}
                    onChange={() => switchTab('detail')}
                    className="w-4 h-4"
                  />
                  <span className="text-sm">Certificate Detail Setting</span>
                </label>
              </div>
            </div>
          </div>

          {/* Content Area */}
          <div className="bg-gray-100 border border-gray-400 p-4 rounded min-h-96">
            {state.activeTab === 'format' && (
              <div>
                <div className="border border-gray-400 p-4 bg-white">
                  <h3 className="text-sm mb-4 border-b border-gray-400 pb-2">Format Setting</h3>
                  
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <label className="text-sm w-24">Format Name</label>
                      <input
                        type="text"
                        value={state.formatSetting.formatName}
                        onChange={(e) => updateFormatSetting({ formatName: e.target.value })}
                        className="border border-gray-400 px-2 py-1 w-64 bg-white"
                      />
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <label className="text-sm w-24">Account Type</label>
                      <select
                        value={state.formatSetting.accountType}
                        onChange={(e) => updateFormatSetting({ accountType: e.target.value })}
                        className="border border-gray-400 px-2 py-1 w-64 bg-white"
                      >
                        <option value="Fixed Deposit - FD">Fixed Deposit - FD</option>
                        <option value="Savings Account - SA">Savings Account - SA</option>
                        <option value="Current Account - CA">Current Account - CA</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {state.activeTab === 'detail' && (
              <div>
                <div className="mb-4 flex items-center gap-4">
                  <label className="text-sm">Format Name</label>
                  <input
                    type="text"
                    value={state.detailSetting.formatName}
                    onChange={(e) => updateDetailSetting({ formatName: e.target.value })}
                    className="border border-gray-400 px-2 py-1 w-48 bg-white text-sm"
                  />
                  <span className="text-sm">*</span>
                </div>

                <div className="border border-gray-400 p-4 bg-white">
                  <h3 className="text-sm mb-4 border-b border-gray-400 pb-2">Detail Page Setting</h3>
                  
                  {/* Table Header */}
                  <div className="bg-gray-200 border border-gray-400">
                    <div className="grid grid-cols-7 gap-px bg-gray-400">
                      <div className="bg-gray-200 p-2 text-xs font-medium text-center">Name</div>
                      <div className="bg-gray-200 p-2 text-xs font-medium text-center">Field</div>
                      <div className="bg-gray-200 p-2 text-xs font-medium text-center">Row</div>
                      <div className="bg-gray-200 p-2 text-xs font-medium text-center">Col</div>
                      <div className="bg-gray-200 p-2 text-xs font-medium text-center">Visible</div>
                      <div className="bg-gray-200 p-2 text-xs font-medium text-center">InWo</div>
                      <div className="bg-gray-200 p-2 text-xs font-medium text-center">Length</div>
                    </div>
                  </div>

                  {/* Table Rows */}
                  <div className="border border-gray-400 border-t-0">
                    {state.detailSetting.fields.map((field) => (
                      <div key={field.id} className="grid grid-cols-7 gap-px bg-gray-400">
                        <div className="bg-white p-2">
                          <input
                            type="text"
                            value={field.name}
                            onChange={(e) => updateField(field.id, { name: e.target.value })}
                            className="w-full text-xs bg-transparent"
                          />
                        </div>
                        <div className="bg-white p-2">
                          <input
                            type="text"
                            className="w-full text-xs bg-transparent"
                          />
                        </div>
                        <div className="bg-white p-2">
                          <input
                            type="number"
                            value={field.row}
                            onChange={(e) => updateField(field.id, { row: parseInt(e.target.value) || 0 })}
                            className="w-full text-xs bg-transparent"
                          />
                        </div>
                        <div className="bg-white p-2">
                          <input
                            type="number"
                            value={field.col}
                            onChange={(e) => updateField(field.id, { col: parseInt(e.target.value) || 0 })}
                            className="w-full text-xs bg-transparent"
                          />
                        </div>
                        <div className="bg-white p-2 flex justify-center">
                          <input
                            type="checkbox"
                            checked={field.flag}
                            onChange={(e) => updateField(field.id, { flag: e.target.checked })}
                            className="w-4 h-4"
                          />
                        </div>
                        <div className="bg-white p-2">
                          <input
                            type="text"
                            value={field.inWo}
                            onChange={(e) => updateField(field.id, { inWo: e.target.value })}
                            className="w-full text-xs bg-transparent"
                          />
                        </div>
                        <div className="bg-white p-2">
                          <input
                            type="number"
                            value={field.length}
                            onChange={(e) => updateField(field.id, { length: parseInt(e.target.value) || 0 })}
                            className="w-full text-xs bg-transparent"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-2 p-4 bg-gray-200 border-t border-gray-400">
          <button
            onClick={actions.handleFind}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-400 rounded shadow-sm hover:bg-gray-50 text-sm"
          >
            <Search className="w-4 h-4 text-blue-600" />
            Find
          </button>
          
          <button
            onClick={actions.handleSave}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-400 rounded shadow-sm hover:bg-gray-50 text-sm"
          >
            <Save className="w-4 h-4 text-green-600" />
            Save
          </button>
          
          <button
            onClick={actions.handleCancel}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-400 rounded shadow-sm hover:bg-gray-50 text-sm"
          >
            <X className="w-4 h-4 text-orange-600" />
            Cancel
          </button>
          
          <button
            onClick={actions.handleExit}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-400 rounded shadow-sm hover:bg-gray-50 text-sm"
          >
            <XCircle className="w-4 h-4 text-red-600" />
            Exit
          </button>
        </div>
      </div>
    </div>
  );
};

export default CertificateParametersSetting;