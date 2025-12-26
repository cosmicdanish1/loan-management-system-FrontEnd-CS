import React, { useState } from 'react';
import { Select, Card, Row, Col, Input, Table, Button, message } from 'antd';
import { BankOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { apiService } from '../../../../../services/api';

const { Option } = Select;

interface LoanDetailItem {
  key: string;
  mbno: string;
  name: string;
  loanCaseNo: string;
  sanctionDate: string;
  sanctionAmount: string;
  surety1: string;
  surety2: string;
  flgSanctioned?: string;
  flgPaid?: string;
}

const MemberLoanDetail: React.FC = () => {
  const [memberFrom, setMemberFrom] = useState<string>('');
  const [memberTo, setMemberTo] = useState<string>('');
  const [selectedLoanType, setSelectedLoanType] = useState<string>('ALL');
  const [tableData, setTableData] = useState<LoanDetailItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  const loanTypes = ['ALL', 'ALN', 'RLN', 'ELN', 'EMG', 'EME'];

  const handleSearch = async () => {
    if (!memberFrom || !memberTo) {
      message.error('Please enter both Member From and Member To');
      return;
    }

    setLoading(true);
    try {
      const response = await apiService.getMemberLoanDetail(memberFrom, memberTo, selectedLoanType);

      if (response.success && Array.isArray(response.data)) {
        setTableData(response.data);
        message.success(`Found ${response.data.length} loan records`);
      } else if (Array.isArray(response)) {
        setTableData(response);
        message.success(`Found ${response.length} loan records`);
      } else {
        setTableData([]);
        message.info('No loan details found for this range');
      }
    } catch (error) {
      console.error('Error fetching loan details:', error);
      message.error('Failed to fetch loan details');
      setTableData([]);
    } finally {
      setLoading(false);
    }
  };

  const getRowClassName = (record: LoanDetailItem) => {
    if (record.flgSanctioned === 'Y' && record.flgPaid === 'N') {
      return 'bg-orange-50';
    }
    if (record.flgSanctioned === 'N' && record.flgPaid === 'N') {
      return 'bg-blue-50';
    }
    return '';
  };

  const columns: ColumnsType<LoanDetailItem> = [
    {
      title: 'MBNO',
      dataIndex: 'mbno',
      key: 'mbno',
      width: 80,
      align: 'center',
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      width: 150,
    },
    {
      title: 'LoanCase No.',
      dataIndex: 'loanCaseNo',
      key: 'loanCaseNo',
      width: 120,
      align: 'center',
    },
    {
      title: 'Sanc. Date',
      dataIndex: 'sanctionDate',
      key: 'sanctionDate',
      width: 100,
      align: 'center',
    },
    {
      title: 'Sanc. Amount',
      dataIndex: 'sanctionAmount',
      key: 'sanctionAmount',
      width: 120,
      align: 'right',
    },
    {
      title: 'Surety 1',
      dataIndex: 'surety1',
      key: 'surety1',
      width: 120,
    },
    {
      title: 'Surety 2',
      dataIndex: 'surety2',
      key: 'surety2',
      width: 120,
    },
  ];

  return (
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
      <div className="max-w-7xl mx-auto w-full">
        {/* Control Panel */}
        <Card className="mb-3 shadow-sm">
          <Row gutter={[12, 12]} align="middle">
            {/* Member From/To Section */}
            <Col xs={24} lg={14}>
              <div className="space-y-3">
                {/* Member From/To Row */}
                <Row gutter={[12, 12]} align="middle">
                  <Col xs={24} sm={12} md={8}>
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-slate-700">
                        Member From
                      </label>
                      <Input
                        value={memberFrom}
                        onChange={(e) => setMemberFrom(e.target.value)}
                        placeholder="Enter member from"
                        suffix={<span className="text-xs text-slate-400">(PgUp)</span>}
                      />
                    </div>
                  </Col>
                  <Col xs={24} sm={12} md={8}>
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-slate-700">
                        To
                      </label>
                      <Input
                        value={memberTo}
                        onChange={(e) => setMemberTo(e.target.value)}
                        placeholder="Enter member to"
                      />
                    </div>
                  </Col>
                </Row>

                {/* Select Loan Type Row */}
                <Row gutter={[12, 12]} align="middle">
                  <Col xs={24} sm={12} md={8}>
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-slate-700">
                        Select Loan Type
                      </label>
                      <Select
                        value={selectedLoanType}
                        onChange={setSelectedLoanType}
                        className="w-full"
                      >
                        {loanTypes.map(type => (
                          <Option key={type} value={type}>
                            {type}
                          </Option>
                        ))}
                      </Select>
                    </div>
                  </Col>
                  <Col xs={24} sm={12} md={8}>
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-slate-700">
                        &nbsp;
                      </label>
                      <Button
                        type="primary"
                        size="large"
                        onClick={handleSearch}
                        loading={loading}
                        className="w-full bg-blue-600 hover:bg-blue-700"
                        icon={<BankOutlined />}
                      >
                        Search Loans
                      </Button>
                    </div>
                  </Col>
                </Row>
              </div>
            </Col>

            {/* Legend Section */}
            <Col xs={24} lg={10}>
              <div className="bg-slate-50 rounded p-4 border border-slate-200">
                <div className="space-y-2">
                  <div className="flex items-center space-x-3">
                    <div className="w-4 h-4 bg-orange-400 rounded border border-orange-500"></div>
                    <span className="text-sm font-medium text-slate-700">
                      Loan Sanc. But Not Paid
                    </span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-4 h-4 bg-blue-200 rounded border border-blue-300"></div>
                    <span className="text-sm font-medium text-slate-700">
                      Loan Not Sanc. & Not Paid
                    </span>
                  </div>
                </div>
              </div>
            </Col>
          </Row>
        </Card>

        {/* Data Table */}
        <Card className="shadow" styles={{ body: { padding: 0 } }}>
          <Table
            columns={columns}
            dataSource={tableData}
            pagination={{ pageSize: 20 }}
            scroll={{ x: 800 }}
            size="small"
            loading={loading}
            rowClassName={getRowClassName}
            locale={{
              emptyText: (
                <div className="py-12 text-center">
                  <div className="space-y-3">
                    <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto">
                      <BankOutlined className="text-xl text-orange-600" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-sm font-semibold text-slate-700">
                        No Loan Details Found
                      </h3>
                      <p className="text-xs text-slate-500 max-w-md mx-auto">
                        Enter member range and select loan type above to view loan details.
                      </p>
                    </div>
                  </div>
                </div>
              )
            }}
          />
        </Card>
      </div>
    </div>
  );
};

export default MemberLoanDetail;
