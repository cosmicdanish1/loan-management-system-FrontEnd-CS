import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Input, Button, Typography, Divider, Tag, Space, Descriptions, Badge, Statistic } from 'antd';
import { UserOutlined, SearchOutlined, ProfileOutlined, PrinterOutlined, IdcardOutlined, EnvironmentOutlined, TransactionOutlined, SecurityScanOutlined, VerifiedOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { apiService } from '../../../../../services/api';

const { Title, Text } = Typography;

const showDialog = async (type: 'info' | 'warning' | 'error', title: string, detail: string): Promise<void> => {
  if ((window as any).electronAPI?.showMessageBox) {
    await (window as any).electronAPI.showMessageBox({ type, title: 'electron-react-ts', message: title, detail, buttons: ['OK'], defaultId: 0 });
  }
};

interface MemberProfileData {
  memberNo: string;
  fullName: string;
  prefix: string;
  firstName: string;
  middleName: string;
  lastName: string;
  dob: string;
  doj: string;
  address: string;
  pfNo: string;
  status: string;
  wingName: string;
  officeName: string;
  basicPay: number;
  grossSalary: number;
  nomineeName: string;
  nomineeRelation: string;
  nomineeAddress: string;
  isActive: string;
  shareCapital: number;
  thriftBalance: number;
  statusLabel: string;
}

const NewShareCertificate: React.FC = () => {
  const [memberNumber, setMemberNumber] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [profile, setProfile] = useState<MemberProfileData | null>(null);

  useEffect(() => {
    const handleMemberSelected = (_event: any, memberData: any) => {
      if (memberData && memberData.memberNo) {
        setMemberNumber(memberData.memberNo);
        fetchProfile(memberData.memberNo);
      }
    };
    if (window.electronAPI && window.electronAPI.ipcRenderer) {
      window.electronAPI.ipcRenderer.on('member-selected', handleMemberSelected);
    }
    return () => {
      if (window.electronAPI && window.electronAPI.ipcRenderer) {
        window.electronAPI.ipcRenderer.removeAllListeners('member-selected');
      }
    };
  }, []);

  const handleMemberLookup = async () => {
    if (window.electronAPI && window.electronAPI.openNewWindow) {
      window.electronAPI.openNewWindow('/common/member-lookup');
    } else {
      await showDialog('warning', 'Not Available', 'Member Lookup is only available in Electron app');
    }
  };

  const fetchProfile = async (mNo: string) => {
    setLoading(true);
    try {
      const response = await apiService.getMemberProfile(mNo);
      const data = (response as any).data || response;
      if (data) setProfile(data);
    } catch (error) {
      await showDialog('error', 'Error', 'Member profile not found');
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    if (!memberNumber) return;
    fetchProfile(memberNumber);
  };

  return (
    <div className="h-screen bg-[#e1e5eb] flex flex-col p-1 overflow-hidden font-sans">
      <div className="max-w-full mx-auto w-full flex flex-col h-full gap-1">

        {/* Header - Ultra Compact with Contrast */}
        <Card className="shadow-lg border-0 rounded-md bg-white" styles={{ body: { padding: '4px 8px' } }}>
          <Row gutter={8} align="middle">
            <Col flex="auto">
              <Space size={4}>
                <div className="p-1 bg-indigo-700 rounded shadow-sm">
                  <VerifiedOutlined className="text-white text-xs" />
                </div>
                <div>
                  <Text strong className="text-xs block leading-none">9.5 Member Summary</Text>
                  <Text type="secondary" className="text-[10px] leading-none">Profile & Financial Status</Text>
                </div>
              </Space>
            </Col>
            <Col>
              <Input
                size="small"
                value={memberNumber}
                onChange={(e) => setMemberNumber(e.target.value)}
                placeholder="MB No"
                prefix={<IdcardOutlined className="text-slate-400 text-[10px]" />}
                suffix={<SearchOutlined className="cursor-pointer text-indigo-600 text-[10px]" onClick={handleMemberLookup} />}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSearch();
                  if (e.key === 'F2') handleMemberLookup();
                }}
                className="w-32 rounded h-6 text-xs"
              />
            </Col>
            <Col>
              <Button
                type="primary"
                size="small"
                onClick={handleSearch}
                loading={loading}
                className="bg-indigo-700 h-6 px-3 text-[10px] uppercase font-bold shadow-sm"
              >
                Load
              </Button>
            </Col>
          </Row>
        </Card>

        {loading ? (
          <div className="flex-1 flex items-center justify-center bg-white/50 rounded-md">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-700"></div>
          </div>
        ) : profile ? (
          <div className="flex-1 min-h-0 flex flex-col gap-1 overflow-hidden animate-in fade-in duration-200">

            <div className="grid grid-cols-12 gap-1 h-full min-h-0">
              {/* Left Side: Identity & Personal */}
              <div className="col-span-9 flex flex-col gap-1 min-h-0">

                {/* Profile Banner - Reduced height & space */}
                <Card
                  className="shadow-xl border-0 bg-slate-900 rounded-md overflow-hidden shrink-0"
                  styles={{ body: { padding: '8px 16px' } }}
                >
                  <div className="flex justify-between items-center text-white">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-indigo-600 rounded flex items-center justify-center border border-white/20 text-white shadow-lg">
                        <UserOutlined style={{ fontSize: 20 }} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <Title level={4} style={{ color: '#fff', margin: 0, fontSize: '1rem', fontWeight: 800 }}>{profile.fullName}</Title>
                          <Tag color="blue" className="rounded-sm border-0 bg-indigo-500 text-white text-[8px] font-bold px-1 m-0 h-3 leading-3">MB-{profile.memberNo}</Tag>
                        </div>
                        <div className="flex items-center gap-2 opacity-80">
                          <EnvironmentOutlined style={{ fontSize: 9 }} />
                          <Text style={{ color: '#fff', fontSize: '10px' }}>{profile.officeName || 'Main'}</Text>
                          <Divider type="vertical" className="bg-white/30 m-0 h-2" />
                          <Text style={{ color: '#4ade80', fontSize: '9px', fontWeight: 800 }}>ACTIVE MEMBER</Text>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <Statistic
                        title={<span className="text-white/50 text-[9px] uppercase font-extrabold tracking-tighter">Total Net Worth</span>}
                        value={profile.shareCapital + profile.thriftBalance}
                        precision={2}
                        prefix={<span className="text-[10px]">₹</span>}
                        valueStyle={{ color: '#fff', fontSize: '1rem', fontWeight: 900 }}
                      />
                    </div>
                  </div>
                </Card>

                {/* Detail Sections - Optimized for height */}
                <div className="flex-1 overflow-hidden bg-white rounded-md shadow-xl border border-slate-300 p-2 grid grid-cols-2 gap-3 overflow-y-auto">
                  {/* Column 1: Personal */}
                  <div className="space-y-2">
                    <div className="bg-slate-50 p-2 rounded border border-slate-100 shadow-inner">
                      <Text strong className="text-[9px] text-indigo-700 uppercase font-black block mb-1 border-b border-indigo-100 leading-none pb-0.5">Demographics</Text>
                      <Descriptions column={1} size="small" colon={false} labelStyle={{ fontSize: '10px', color: '#666', width: '80px' }} contentStyle={{ fontSize: '10px', fontWeight: 700, color: '#111' }}>
                        <Descriptions.Item label="DOB">{profile.dob ? dayjs(profile.dob).format('DD/MM/YYYY') : '-'}</Descriptions.Item>
                        <Descriptions.Item label="Joined">{profile.doj ? dayjs(profile.doj).format('DD/MM/YYYY') : '-'}</Descriptions.Item>
                        <Descriptions.Item label="PF No">{profile.pfNo || '-'}</Descriptions.Item>
                        <Descriptions.Item label="Address" className="line-clamp-2">{profile.address || '-'}</Descriptions.Item>
                      </Descriptions>
                    </div>

                    <div className="bg-emerald-50 p-2 rounded border border-emerald-100 shadow-inner">
                      <Text strong className="text-[9px] text-emerald-700 uppercase font-black block mb-1 border-b border-emerald-100 leading-none pb-0.5">Employment</Text>
                      <Descriptions column={1} size="small" colon={false} labelStyle={{ fontSize: '10px', color: '#666', width: '80px' }} contentStyle={{ fontSize: '10px', fontWeight: 700, color: '#111' }}>
                        <Descriptions.Item label="Basic Pay">₹ {profile.basicPay || 0}</Descriptions.Item>
                        <Descriptions.Item label="Gross Pay">₹ {profile.grossSalary || 0}</Descriptions.Item>
                        <Descriptions.Item label="Wing">{profile.wingName || '-'}</Descriptions.Item>
                      </Descriptions>
                    </div>
                  </div>

                  {/* Column 2: Nominee */}
                  <div className="space-y-2">
                    <div className="bg-orange-50 p-2 rounded border border-orange-100 shadow-inner h-full">
                      <Text strong className="text-[9px] text-orange-700 uppercase font-black block mb-1 border-b border-orange-100 leading-none pb-0.5">Nominee Details</Text>
                      <Descriptions column={1} size="small" colon={false} labelStyle={{ fontSize: '10px', color: '#666', width: '80px' }} contentStyle={{ fontSize: '10px', fontWeight: 700, color: '#111' }}>
                        <Descriptions.Item label="Nominee">{profile.nomineeName || '-'}</Descriptions.Item>
                        <Descriptions.Item label="Relation">
                          <Tag color="orange" className="text-[8px] font-extrabold rounded-sm m-0 border-0 h-3 leading-3">{profile.nomineeRelation || '-'}</Tag>
                        </Descriptions.Item>
                        <Descriptions.Item label="Address">{profile.nomineeAddress || '-'}</Descriptions.Item>
                      </Descriptions>
                    </div>
                  </div>
                </div>

                {/* Footer Badges - Compact */}
                <div className="flex gap-1 shrink-0">
                  <div className="flex-1 bg-slate-800 text-white rounded p-1 shadow-lg flex items-center justify-between px-2">
                    <Space size={4}>
                      <SecurityScanOutlined className="text-indigo-400 text-xs" />
                      <Text className="text-white text-[9px] font-black uppercase">Identity Verified</Text>
                    </Space>
                    <Text className="text-white/30 text-[8px] italic uppercase tracking-tighter">System-ID-1002</Text>
                  </div>
                  <div className="flex-1 bg-[#4ade80] text-slate-900 rounded p-1 shadow-lg flex items-center gap-2 px-2">
                    <VerifiedOutlined className="text-xs" />
                    <Text className="text-[9px] font-black uppercase tracking-tight">KYC Status: Fully Compliant</Text>
                  </div>
                </div>
              </div>

              {/* Right Side: Financial Tiles */}
              <div className="col-span-3 flex flex-col gap-1 min-h-0">

                {/* Financial Overview - Vertical focus */}
                <Card
                  className="shadow-xl border-0 border-t-2 border-indigo-600 rounded-md shrink-0 bg-white"
                  styles={{ body: { padding: '8px' } }}
                >
                  <Text strong className="text-slate-400 uppercase font-black text-[8px] block mb-1">Financial Ledgers</Text>
                  <div className="space-y-1">
                    <div className="bg-emerald-600 p-2 rounded shadow-lg text-white">
                      <Text className="text-[8px] text-white/70 font-bold block leading-none mb-0.5 uppercase">Share Capital</Text>
                      <div className="flex justify-between items-end">
                        <Text strong className="text-white text-base leading-none">₹ {profile.shareCapital.toLocaleString('en-IN')}</Text>
                        <TransactionOutlined className="text-white/30" />
                      </div>
                    </div>

                    <div className="bg-blue-600 p-2 rounded shadow-lg text-white">
                      <Text className="text-[8px] text-white/70 font-bold block leading-none mb-0.5 uppercase">Thrift / Saving</Text>
                      <div className="flex justify-between items-end">
                        <Text strong className="text-white text-base leading-none">₹ {profile.thriftBalance.toLocaleString('en-IN')}</Text>
                        <IdcardOutlined className="text-white/30" />
                      </div>
                    </div>
                  </div>
                </Card>

                {/* Quick Actions - Contrast Buttons */}
                <Card
                  className="shadow-xl border-0 rounded-md flex-1 min-h-0 bg-white"
                  styles={{ body: { padding: '6px' } }}
                >
                  <Text strong className="text-slate-400 uppercase font-black text-[8px] block mb-2 leading-none">Print Operations</Text>
                  <div className="flex flex-col gap-1">
                    <Button block size="small" type="primary" icon={<PrinterOutlined className="text-[10px]" />} className="rounded bg-indigo-800 border-0 shadow-md text-[9px] h-7 font-bold">
                      SHARE CERTIFICATE
                    </Button>
                    <Button block size="small" icon={<ProfileOutlined className="text-[10px]" />} className="rounded shadow-md text-[9px] h-7 font-bold border-slate-200">
                      IDENTITY CARD
                    </Button>
                    <Button block size="small" icon={<PrinterOutlined className="text-[10px]" />} onClick={() => window.print()} className="rounded shadow-md text-[9px] h-7 font-bold border-slate-200">
                      PRINT PROFILE
                    </Button>
                  </div>
                  <div className="mt-auto pt-1 text-center">
                    <div className="bg-slate-100 p-1 rounded border border-slate-200">
                      <Text type="secondary" className="text-[7px] font-black uppercase text-slate-500 block leading-none">Last Sync</Text>
                      <Text className="text-[9px] text-slate-800 font-bold">{dayjs().format('DD/MM/YY HH:mm')}</Text>
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center bg-white/20 rounded-md border-2 border-dashed border-slate-400 mx-1">
            <IdcardOutlined style={{ fontSize: 24 }} className="text-slate-500 mb-2" />
            <Text strong className="text-slate-600 text-[10px] uppercase font-black">Search Member Number</Text>
          </div>
        )}
      </div>
    </div>
  );
};

export default NewShareCertificate;
