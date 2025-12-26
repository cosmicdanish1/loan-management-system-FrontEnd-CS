import React, { useState, useEffect } from 'react';
import {
  Input,
  Button,
  Card,
  Typography,
  Table,
  Checkbox,
  message,
  Row,
  Col,
  Space,
  Tag,
  Divider,
  Tooltip,
  Modal
} from 'antd';
import {
  SettingOutlined,
  PlusOutlined,
  SaveOutlined,
  DeleteOutlined,
  InfoCircleOutlined,
  BlockOutlined,
  AppstoreOutlined,
  DatabaseOutlined
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { apiService } from '../../../../../../services/api';

const { Text, Title } = Typography;

interface TrialBalanceItem {
  key: string;
  srNo: number;
  particulars: string;
  code: string;
  rangeFrom: string;
  rangeTo: string;
  opening: string;
  dr: string;
  currentReceipt: string;
  progressivePayment: string;
  balanceCredit: string;
  balanceDebit: string;
  titleForTotal: string;
  selected: boolean;
}

const DefineProfitLoss: React.FC = () => {
  const [scheduleName, setScheduleName] = useState<string>('');
  const [templateName, setTemplateName] = useState<string>('');
  const [branchName, setBranchName] = useState<string>('');
  const [saving, setSaving] = useState<boolean>(false);

  const [tableData, setTableData] = useState<TrialBalanceItem[]>(() => {
    return Array.from({ length: 20 }, (_, index) => ({
      key: `${index + 1}`,
      srNo: index + 1,
      particulars: '',
      code: '',
      rangeFrom: '',
      rangeTo: '',
      opening: '',
      dr: '',
      currentReceipt: '',
      progressivePayment: '',
      balanceCredit: '',
      balanceDebit: '',
      titleForTotal: '',
      selected: false
    }));
  });

  const handleRowSelect = (key: string, checked: boolean) => {
    setTableData(prev =>
      prev.map(item =>
        item.key === key ? { ...item, selected: checked } : item
      )
    );
  };

  const addNewRow = () => {
    const newRow: TrialBalanceItem = {
      key: `${tableData.length + 1}`,
      srNo: tableData.length + 1,
      particulars: '',
      code: '',
      rangeFrom: '',
      rangeTo: '',
      opening: '',
      dr: '',
      currentReceipt: '',
      progressivePayment: '',
      balanceCredit: '',
      balanceDebit: '',
      titleForTotal: '',
      selected: false
    };
    setTableData(prev => [...prev, newRow]);
  };

  const deleteSelectedRows = () => {
    const selectedCount = tableData.filter(r => r.selected).length;
    if (selectedCount === 0) return;

    Modal.confirm({
      title: 'Delete Rows',
      content: `Are you sure you want to delete ${selectedCount} selected rows?`,
      okText: 'Yes, Delete',
      okType: 'danger',
      onOk: () => {
        setTableData(prev => prev.filter(item => !item.selected).map((item, idx) => ({ ...item, srNo: idx + 1 })));
      }
    });
  };

  const updateTableData = (key: string, field: keyof TrialBalanceItem, value: any) => {
    setTableData(prev =>
      prev.map(item =>
        item.key === key ? { ...item, [field]: value } : item
      )
    );
  };

  const handleSave = async () => {
    if (!scheduleName || !templateName) {
      message.error('Please enter Schedule Name and Template Name');
      return;
    }

    const validRows = tableData.filter(row =>
      row.particulars.trim() && row.rangeFrom.trim() && row.rangeTo.trim()
    );

    if (validRows.length === 0) {
      message.error('Please add at least one valid row with Particulars and Range');
      return;
    }

    setSaving(true);
    try {
      const details = validRows.map(row => ({
        particulars: row.particulars,
        code_from: row.rangeFrom,
        code_to: row.rangeTo
      }));

      const response = await apiService.createReportSchedule(
        scheduleName,
        templateName,
        details,
        'PL'
      );

      if (response.success) {
        message.success(`P&L Schedule saved successfully! ID: ${response.data?.scheduleId}`);
      } else {
        message.error(response.error || 'Failed to save schedule');
      }
    } catch (error) {
      console.error('Error saving schedule:', error);
      message.error('Failed to save schedule');
    } finally {
      setSaving(false);
    }
  };

  const columns: ColumnsType<TrialBalanceItem> = [
    {
      title: '',
      dataIndex: 'selected',
      key: 'selected',
      width: 50,
      fixed: 'left',
      align: 'center',
      render: (_, record) => (
        <Checkbox
          checked={record.selected}
          onChange={(e) => handleRowSelect(record.key, e.target.checked)}
        />
      ),
    },
    {
      title: 'Sr.',
      dataIndex: 'srNo',
      key: 'srNo',
      width: 60,
      align: 'center',
      fixed: 'left',
      render: (val) => <Text type="secondary" className="font-mono text-xs">{val}</Text>
    },
    {
      title: 'Particulars / Schedule Head',
      dataIndex: 'particulars',
      key: 'particulars',
      width: 250,
      fixed: 'left',
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => updateTableData(record.key, 'particulars', e.target.value)}
          variant="borderless"
          placeholder="Enter head name..."
          className="hover:bg-slate-50 transition-colors focus:bg-white"
        />
      ),
    },
    {
      title: 'Account Code',
      dataIndex: 'code',
      key: 'code',
      width: 100,
      render: (text, record) => (
        <Input
          value={text}
          onChange={(e) => updateTableData(record.key, 'code', e.target.value)}
          variant="borderless"
          placeholder="Code"
          className="text-center font-mono text-xs"
        />
      ),
    },
    {
      title: <span className="text-blue-600">Head Range Configuration</span>,
      children: [
        {
          title: 'From Code',
          dataIndex: 'rangeFrom',
          key: 'rangeFrom',
          width: 120,
          render: (text, record) => (
            <Input
              value={text}
              onChange={(e) => updateTableData(record.key, 'rangeFrom', e.target.value)}
              variant="borderless"
              placeholder="e.g. E1001"
              className="text-center bg-blue-50/30 font-medium"
            />
          ),
        },
        {
          title: 'To Code',
          dataIndex: 'rangeTo',
          key: 'rangeTo',
          width: 120,
          render: (text, record) => (
            <Input
              value={text}
              onChange={(e) => updateTableData(record.key, 'rangeTo', e.target.value)}
              variant="borderless"
              placeholder="e.g. E1099"
              className="text-center bg-blue-50/30 font-medium"
            />
          ),
        },
      ],
    },
    {
      title: 'Optional Attributes',
      children: [
        {
          title: 'Opening',
          dataIndex: 'opening',
          key: 'opening',
          width: 100,
          render: (text, record) => (
            <Input
              value={text}
              onChange={(e) => updateTableData(record.key, 'opening', e.target.value)}
              variant="borderless"
              placeholder="0.00"
              className="text-right"
            />
          ),
        },
        {
          title: 'Total Title',
          dataIndex: 'titleForTotal',
          key: 'titleForTotal',
          width: 150,
          render: (text, record) => (
            <Input
              value={text}
              onChange={(e) => updateTableData(record.key, 'titleForTotal', e.target.value)}
              variant="borderless"
              placeholder="Total of Group"
              className="text-xs italic"
            />
          ),
        },
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-[#f1f5f9] p-4 lg:p-8">
      <style>{`
        .ant-table-wrapper .ant-table-thead > tr > th {
          background: #ffffff !important;
          border-bottom: 2px solid #e2e8f0 !important;
          font-weight: 700 !important;
          color: #475569 !important;
        }
        .ant-table-row:hover {
          background-color: #f8fafc !important;
        }
        .ant-card {
           border-radius: 1rem !important;
        }
      `}</style>

      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-emerald-600 rounded-2xl flex items-center justify-center shadow-emerald-200 shadow-xl">
              <AppstoreOutlined className="text-white text-2xl" />
            </div>
            <div>
              <Title level={2} style={{ margin: 0, color: '#0f172a' }}>Profit & Loss Schedule Definition</Title>
              <Text type="secondary" className="text-base">Configure how P&L heads are grouped and calculated</Text>
            </div>
          </div>
          <Space className="mt-4 md:mt-0">
            <Button
              type="primary"
              icon={<SaveOutlined />}
              onClick={handleSave}
              loading={saving}
              className="h-11 px-6 bg-emerald-600 hover:bg-emerald-700 border-none shadow-lg shadow-emerald-100 font-bold"
            >
              Finalize & Save
            </Button>
          </Space>
        </div>

        <Row gutter={[24, 24]}>
          <Col xs={24} lg={7}>
            <div className="space-y-6">
              <Card
                title={<span className="flex items-center gap-2"><SettingOutlined /> Schedule Identity</span>}
                className="shadow-sm border-none"
              >
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider">Schedule Name</label>
                    <Input
                      prefix={<BlockOutlined className="text-slate-400" />}
                      value={scheduleName}
                      onChange={(e) => setScheduleName(e.target.value)}
                      placeholder="e.g. Annual P&L 2024"
                      className="h-11 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider">Template Style</label>
                    <Input
                      value={templateName}
                      onChange={(e) => setTemplateName(e.target.value)}
                      placeholder="e.g. Standard Layout"
                      className="h-11 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wider">Reporting Branch</label>
                    <Input
                      value={branchName}
                      onChange={(e) => setBranchName(e.target.value)}
                      placeholder="All Branches"
                      className="h-11 rounded-xl bg-slate-50"
                    />
                  </div>
                </div>
              </Card>

              <Card className="bg-slate-800 border-none text-white shadow-xl">
                <div className="flex items-start gap-4">
                  <div className="bg-slate-700 p-3 rounded-xl">
                    <InfoCircleOutlined className="text-emerald-400 text-xl" />
                  </div>
                  <div>
                    <Title level={5} className="text-white m-0">Quick Tip</Title>
                    <Text className="text-slate-400 text-xs mt-2 block">
                      Define ranges (e.g. 4001 to 4999) for automated aggregation.
                      Heads starting with 'I' are typically Income, 'E' for Expenses.
                    </Text>
                  </div>
                </div>
              </Card>
            </div>
          </Col>

          <Col xs={24} lg={17}>
            <Card
              className="shadow-sm border-none"
              styles={{ body: { padding: 0 } }}
            >
              <div className="p-4 flex items-center justify-between border-b bg-white rounded-t-2xl">
                <Space>
                  <Tag color="blue" className="px-3 py-1 rounded-full border-none font-bold">
                    {tableData.length} Rows Configured
                  </Tag>
                </Space>
                <Space>
                  <Tooltip title="Remove selected rows">
                    <Button
                      danger
                      icon={<DeleteOutlined />}
                      onClick={deleteSelectedRows}
                      disabled={!tableData.some(r => r.selected)}
                    />
                  </Tooltip>
                  <Button
                    type="dashed"
                    icon={<PlusOutlined />}
                    onClick={addNewRow}
                    className="border-emerald-200 text-emerald-600 hover:text-emerald-700 hover:border-emerald-300"
                  >
                    Add Row
                  </Button>
                </Space>
              </div>

              <div className="overflow-hidden rounded-b-2xl">
                <Table
                  columns={columns}
                  dataSource={tableData}
                  pagination={{
                    pageSize: 10,
                    showSizeChanger: false,
                    className: "px-4 pb-4"
                  }}
                  scroll={{ x: 1000, y: 'calc(100vh - 450px)' }}
                  bordered={false}
                  size="middle"
                  className="premium-table"
                />
              </div>
            </Card>
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default DefineProfitLoss;
