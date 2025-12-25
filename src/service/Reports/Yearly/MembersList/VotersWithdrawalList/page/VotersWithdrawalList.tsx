import React, { useState, useEffect } from 'react';
import { Select, Card, Row, Col, Button, Table, message } from 'antd';
import { UserOutlined, PrinterOutlined, SearchOutlined } from '@ant-design/icons';
import { apiService } from '../../../../../../services/api';

const { Option } = Select;

interface MemberData {
  memberNo: string;
  memberName: string;
  designation: string;
  officeNo: string;
  division: string;
  basicPay: number;
  membershipDate: string;
  isActive: boolean;
}

const VotersWithdrawalList: React.FC = () => {
  console.log('🎯 [VOTERS-LIST] Component rendering');
  console.log('🎯 [VOTERS-LIST] Current window location:', window.location.href);
  console.log('🎯 [VOTERS-LIST] Current path:', window.location.pathname);
  console.log('🎯 [VOTERS-LIST] Current hash:', window.location.hash);

  const [selectedDivision, setSelectedDivision] = useState<string>('');
  const [selectedBranch, setSelectedBranch] = useState<string>('');
  const [selectedMemberList, setSelectedMemberList] = useState<string>('ACTIVE');
  const [sortBy, setSortBy] = useState<string>('MBNO');
  const [loading, setLoading] = useState<boolean>(false);
  const [data, setData] = useState<MemberData[]>([]);
  const [divisions, setDivisions] = useState<string[]>([]);
  const [branches, setBranches] = useState<string[]>([]);

  console.log('🎯 [VOTERS-LIST] Component state initialized');

  // Fetch unique divisions and branches on mount
  useEffect(() => {
    console.log('🎯 [VOTERS-LIST] useEffect fetchFilters running');
    fetchFilters();
  }, []);

  const fetchFilters = async () => {
    console.log('🔍 [VOTERS-LIST] fetchFilters called');
    try {
      console.log('🔍 [VOTERS-LIST] Calling API getVotersList');
      // Fetch all members to extract unique divisions and branches
      const response = await apiService.getVotersList();
      console.log('🔍 [VOTERS-LIST] API response:', response);

      if (response.success && Array.isArray(response.data)) {
        console.log('🔍 [VOTERS-LIST] Data received, count:', response.data.length);
        const uniqueDivisions = [...new Set(response.data.map((m: any) => m.division).filter(Boolean))];
        const uniqueBranches = [...new Set(response.data.map((m: any) => String(m.officeNo)).filter(Boolean))];
        console.log('🔍 [VOTERS-LIST] Unique divisions:', uniqueDivisions);
        console.log('🔍 [VOTERS-LIST] Unique branches:', uniqueBranches);
        setDivisions(uniqueDivisions.sort());
        setBranches(uniqueBranches.sort());
      } else {
        console.warn('🔍 [VOTERS-LIST] Invalid response or no data');
      }
    } catch (error) {
      console.error('❌ [VOTERS-LIST] Error fetching filters:', error);
    }
  };

  const handleSearch = async () => {
    if (!selectedDivision && !selectedBranch && selectedMemberList === 'ALL') {
      message.warning('Please select at least one filter to narrow down the results');
      return;
    }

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
        message.success(`Loaded ${response.data.length} members`);
      } else {
        setData([]);
        message.error('Failed to load members list. Please check your filters and try again.');
      }
    } catch (error) {
      console.error('Error loading members:', error);
      message.error('Failed to load members list. Please check your connection and try again.');
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const columns = [
    {
      title: 'S.No',
      key: 'sno',
      width: 60,
      render: (_: any, __: any, index: number) => index + 1,
    },
    {
      title: 'Member No',
      dataIndex: 'memberNo',
      key: 'memberNo',
      width: 100,
    },
    {
      title: 'Member Name',
      dataIndex: 'memberName',
      key: 'memberName',
      width: 250,
      render: (val: string) => {
        if (!val || val.trim() === '') return 'Name Not Available';
        // Clean up extra spaces in the name
        return val.replace(/\s+/g, ' ').trim();
      },
    },
    {
      title: 'Designation',
      dataIndex: 'designation',
      key: 'designation',
      width: 200,
      render: (val: string) => val || 'Not Specified',
    },
    {
      title: 'Division',
      dataIndex: 'division',
      key: 'division',
      width: 100,
      render: (val: string) => val || 'N/A',
    },
    {
      title: 'Office No',
      dataIndex: 'officeNo',
      key: 'officeNo',
      width: 100,
      render: (val: string | number) => val || 'N/A',
    },
    {
      title: 'Basic Pay',
      dataIndex: 'basicPay',
      key: 'basicPay',
      width: 120,
      align: 'right' as const,
      render: (val: number) => {
        if (!val || val === 0) return 'Not Available';
        return `₹${val.toLocaleString('en-IN')}`;
      },
    },
    {
      title: 'Status',
      dataIndex: 'isActive',
      key: 'isActive',
      width: 100,
      render: (val: boolean) => (
        <span className={`px-2 py-1 rounded text-xs font-medium ${val ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}>
          {val ? 'Active' : 'Inactive'}
        </span>
      ),
    },
  ];

  return (
    <div className="h-screen flex flex-col overflow-auto bg-slate-50 p-3">
      <style>{`
        @media print {
          .no-print { display: none !important; }
          .print-title { display: block !important; }
        }
      `}</style>

      <div className="max-w-7xl mx-auto w-full">
        {/* Control Panel */}
        <Card className="mb-3 shadow-sm no-print">
          <div className="space-y-3">
            <Row gutter={12}>
              <Col xs={24} sm={12} md={6}>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700">
                    Division / RO {selectedDivision && <span className="text-red-500">*</span>}
                  </label>
                  <Select
                    value={selectedDivision}
                    onChange={setSelectedDivision}
                    placeholder="All Divisions"
                    className="w-full"
                    size="small"
                    allowClear
                  >
                    {divisions.map(div => (
                      <Option key={div} value={div}>{div}</Option>
                    ))}
                  </Select>
                </div>
              </Col>

              <Col xs={24} sm={12} md={6}>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700">
                    Branch {selectedBranch && <span className="text-red-500">*</span>}
                  </label>
                  <Select
                    value={selectedBranch}
                    onChange={setSelectedBranch}
                    placeholder="All Branches"
                    className="w-full"
                    size="small"
                    allowClear
                  >
                    {branches.map(branch => (
                      <Option key={branch} value={branch}>{branch}</Option>
                    ))}
                  </Select>
                </div>
              </Col>

              <Col xs={24} sm={12} md={6}>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700">Member Status</label>
                  <Select
                    value={selectedMemberList}
                    onChange={setSelectedMemberList}
                    className="w-full"
                    size="small"
                  >
                    <Option value="ACTIVE">Active Members</Option>
                    <Option value="INACTIVE">Inactive Members</Option>
                    <Option value="ALL">All Members</Option>
                  </Select>
                </div>
              </Col>

              <Col xs={24} sm={12} md={6}>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700">Sort By</label>
                  <Select
                    value={sortBy}
                    onChange={setSortBy}
                    className="w-full"
                    size="small"
                  >
                    <Option value="MBNO">Member No</Option>
                    <Option value="NAME">Name</Option>
                    <Option value="DOJ">Date of Joining</Option>
                  </Select>
                </div>
              </Col>
            </Row>

            <div className="flex justify-end space-x-2 pt-2 border-t">
              <Button
                onClick={() => {
                  setSelectedDivision('');
                  setSelectedBranch('');
                  setSelectedMemberList('ACTIVE');
                  setSortBy('MBNO');
                }}
                size="small"
              >
                Reset
              </Button>
              <Button
                icon={<SearchOutlined />}
                onClick={handleSearch}
                loading={loading}
                type="primary"
                size="small"
              >
                Search
              </Button>
              {data.length > 0 && (
                <Button
                  icon={<PrinterOutlined />}
                  onClick={handlePrint}
                  size="small"
                >
                  Print
                </Button>
              )}
            </div>
          </div>
        </Card>

        {/* Data Table */}
        {data.length > 0 ? (
          <Card className="shadow-sm">
            <div className="print-title text-center mb-4" style={{ display: 'none' }}>
              <h2 className="text-xl font-bold">Voters / Members List</h2>
              <div className="text-sm">
                {selectedMemberList === 'ACTIVE' ? 'Active Members' :
                  selectedMemberList === 'INACTIVE' ? 'Inactive Members' : 'All Members'}
              </div>
              {selectedDivision && <div className="text-xs">Division: {selectedDivision}</div>}
              {selectedBranch && <div className="text-xs">Branch: {selectedBranch}</div>}
            </div>

            <div className="mb-3 no-print">
              <div className="text-sm text-slate-600">
                <strong>{data.length}</strong> member(s) found
              </div>
            </div>

            <Table
              dataSource={data}
              columns={columns}
              rowKey="memberNo"
              pagination={{ pageSize: 50, showSizeChanger: true, showTotal: (total) => `Total ${total} members` }}
              size="small"
              bordered
              loading={loading}
            />
          </Card>
        ) : (
          <Card className="shadow" styles={{ body: { padding: '16px', minHeight: '400px' } }}>
            <div className="border-2 border-dashed border-slate-200 rounded p-4 h-full flex items-center justify-center">
              <div className="text-center space-y-3">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
                  <UserOutlined className="text-xl text-blue-600" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-slate-700">
                    No Members Found
                  </h3>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    Select filters and click "Search" to load members list.
                  </p>
                </div>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default VotersWithdrawalList;
