import React, { useState, useEffect } from 'react';
import { 
  Calculator, 
  Search, 
  Download, 
  TrendingUp, 
  DollarSign, 
  Calendar, 
  Percent,
  User,
  FileText,
  CheckCircle,
  Clock,
  AlertCircle,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { 
  emiService, 
  MemberLookupData, 
  LoanData, 
  EMIScheduleItem, 
  EMIScheduleResponse 
} from '../../../../services/emiService';

interface PaymentStatus {
  [key: string]: 'Paid' | 'Pending' | 'Overdue';
}

const EMIChart: React.FC = () => {
  const [selectedMember, setSelectedMember] = useState<MemberLookupData | null>(null);
  const [memberLoans, setMemberLoans] = useState<LoanData[]>([]);
  const [selectedLoan, setSelectedLoan] = useState<LoanData | null>(null);
  const [emiSchedule, setEmiSchedule] = useState<EMIScheduleItem[]>([]);
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>({});
  const [loading, setLoading] = useState(false);
  const [showMemberLookup, setShowMemberLookup] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [memberSearchResults, setMemberSearchResults] = useState<MemberLookupData[]>([]);
  const [expandedSummary, setExpandedSummary] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const itemsPerPage = 12;

  // Search members using the API
  const searchMembers = async (term: string) => {
    if (!term.trim()) {
      setMemberSearchResults([]);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const results = await emiService.searchMembers(term);
      setMemberSearchResults(results);
    } catch (error) {
      console.error('Error searching members:', error);
      setError('Failed to search members. Please try again.');
      setMemberSearchResults([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch member loans using the API
  const fetchMemberLoans = async (memberNo: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await emiService.getMemberLoans(memberNo);
      // Combine active and pending loans, prioritizing active loans
      const allLoans = [...response.activeLoans, ...response.pendingLoans];
      setMemberLoans(allLoans);
      
      if (allLoans.length === 0) {
        setError('No loans found for this member.');
      }
    } catch (error) {
      console.error('Error fetching member loans:', error);
      setError('Failed to fetch member loans. Please try again.');
      setMemberLoans([]);
    } finally {
      setLoading(false);
    }
  };

  // Generate EMI schedule using the API
  const generateEMISchedule = async (loan: LoanData) => {
    setLoading(true);
    try {
      const response: EMIScheduleResponse = await emiService.getEMISchedule(loan.loanCaseNo);
      setEmiSchedule(response.schedule);
      
      // Update selected loan with complete details from API
      setSelectedLoan({
        ...loan,
        ...response.loanDetails,
      });
    } catch (error) {
      console.error('Error generating EMI schedule:', error);
      // Fallback to client-side calculation if API fails
      generateClientSideEMISchedule(loan);
    } finally {
      setLoading(false);
    }
  };

  // Fallback client-side EMI schedule generation
  const generateClientSideEMISchedule = (loan: LoanData) => {
    const schedule: EMIScheduleItem[] = [];
    let balance = loan.loanAmount;
    const monthlyRate = loan.rate / 100 / 12;
    const startDate = new Date(loan.paymentDate);
    
    // Calculate EMI using standard formula
    const emi = loan.installmentAmount || 
      (loan.loanAmount * monthlyRate * Math.pow(1 + monthlyRate, loan.noOfInstallments)) /
      (Math.pow(1 + monthlyRate, loan.noOfInstallments) - 1);
    
    for (let month = 1; month <= loan.noOfInstallments; month++) {
      const interestAmount = balance * monthlyRate;
      const principalAmount = emi - interestAmount;
      balance -= principalAmount;
      
      const dueDate = new Date(startDate);
      dueDate.setMonth(dueDate.getMonth() + month - 1);
      
      // Default status - would need actual demand_master data
      let status: 'Paid' | 'Pending' | 'Overdue' = 'Pending';
      if (dueDate < new Date()) status = 'Overdue';
      
      schedule.push({
        month,
        dueDate: dueDate.toLocaleDateString('en-GB'),
        emiAmount: Math.round(emi * 100) / 100,
        principalAmount: Math.round(principalAmount * 100) / 100,
        interestAmount: Math.round(interestAmount * 100) / 100,
        balance: Math.max(0, Math.round(balance * 100) / 100),
        status,
      });
    }
    
    setEmiSchedule(schedule);
  };

  // Handle member selection
  const handleMemberSelect = (member: MemberLookupData) => {
    setSelectedMember(member);
    setShowMemberLookup(false);
    setSelectedLoan(null);
    setEmiSchedule([]);
    setError(null);
    fetchMemberLoans(member.memberNo);
  };

  // Handle loan selection
  const handleLoanSelect = async (loan: LoanData) => {
    setSelectedLoan(loan);
    setError(null);
    await generateEMISchedule(loan);
    setCurrentPage(1);
  };

  // Format currency
  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Get loan type display name
  const getLoanTypeName = (type: string): string => {
    const types: { [key: string]: string } = {
      'ALN': 'Advance Loan',
      'RLN': 'Regular Loan',
      'ELN': 'Emergency Loan',
      'MLN': 'Medical Loan',
    };
    return types[type] || type;
  };

  // Calculate summary statistics
  const getSummaryStats = () => {
    if (!selectedLoan || !emiSchedule.length) return null;
    
    const paidInstallments = emiSchedule.filter(item => item.status === 'Paid').length;
    const pendingInstallments = emiSchedule.filter(item => item.status === 'Pending').length;
    const overdueInstallments = emiSchedule.filter(item => item.status === 'Overdue').length;
    
    const totalPaid = emiSchedule
      .filter(item => item.status === 'Paid')
      .reduce((sum, item) => sum + item.emiAmount, 0);
    
    const totalInterestPaid = emiSchedule
      .filter(item => item.status === 'Paid')
      .reduce((sum, item) => sum + item.interestAmount, 0);
    
    const totalPrincipalPaid = emiSchedule
      .filter(item => item.status === 'Paid')
      .reduce((sum, item) => sum + item.principalAmount, 0);
    
    const remainingBalance = selectedLoan.loanAmount - totalPrincipalPaid;
    const completionPercentage = (paidInstallments / selectedLoan.noOfInstallments) * 100;
    
    return {
      paidInstallments,
      pendingInstallments,
      overdueInstallments,
      totalPaid,
      totalInterestPaid,
      totalPrincipalPaid,
      remainingBalance,
      completionPercentage,
    };
  };

  // Pagination
  const paginatedSchedule = emiSchedule.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  
  const totalPages = Math.ceil(emiSchedule.length / itemsPerPage);

  // Handle PDF export
  const handleExportPDF = async () => {
    if (!selectedLoan) return;
    
    try {
      const blob = await emiService.exportEMISchedulePDF(selectedLoan.loanCaseNo);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `EMI_Schedule_${selectedLoan.loanCaseNo}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting PDF:', error);
      // Fallback: generate a simple text file
      generateTextExport();
    }
  };

  // Fallback text export
  const generateTextExport = () => {
    if (!selectedLoan || !emiSchedule.length) return;
    
    let content = `EMI Schedule for Loan: ${selectedLoan.loanCaseNo}\n`;
    content += `Member: ${selectedLoan.memberName} (${selectedLoan.memberNumber})\n`;
    content += `Loan Amount: ${formatCurrency(selectedLoan.loanAmount)}\n`;
    content += `Interest Rate: ${selectedLoan.rate}% p.a.\n`;
    content += `Tenure: ${selectedLoan.noOfInstallments} months\n\n`;
    
    content += 'Month\tDue Date\tEMI Amount\tPrincipal\tInterest\tBalance\tStatus\n';
    emiSchedule.forEach(item => {
      content += `${item.month}\t${item.dueDate}\t${item.emiAmount}\t${item.principalAmount}\t${item.interestAmount}\t${item.balance}\t${item.status}\n`;
    });
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `EMI_Schedule_${selectedLoan.loanCaseNo}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  const summaryStats = getSummaryStats();

  return (
    <div className="h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-3">
        <div className="flex items-center gap-2 mb-1">
          <Calculator className="w-5 h-5 text-blue-600" />
          <h1 className="text-lg font-bold text-gray-900">EMI Chart & Amortization Schedule</h1>
        </div>
        <p className="text-xs text-gray-600">View loan repayment schedule and payment status</p>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto p-3">
        <div className="max-w-7xl mx-auto space-y-4">
          
          {/* Member Selection */}
          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                <User className="w-4 h-4" />
                Member Selection
              </h2>
              {selectedMember && (
                <button
                  onClick={() => setShowMemberLookup(true)}
                  className="text-xs text-blue-600 hover:text-blue-800"
                >
                  Change Member
                </button>
              )}
            </div>
            
            {!selectedMember ? (
              <button
                onClick={() => setShowMemberLookup(true)}
                className="w-full p-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-blue-400 hover:text-blue-600 transition-colors"
              >
                <Search className="w-5 h-5 mx-auto mb-1" />
                <p className="text-sm">Click to search and select a member</p>
              </button>
            ) : (
              <div className="bg-blue-50 rounded-lg p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-blue-900">{selectedMember.name}</p>
                    <p className="text-sm text-blue-700">Member No: {selectedMember.memberNo}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-blue-700">Basic Pay: {formatCurrency(parseFloat(selectedMember.basicPay))}</p>
                    <p className="text-xs text-blue-600">{selectedMember.officeName}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Loan Selection */}
          {selectedMember && memberLoans.length > 0 && (
            <div className="bg-white rounded-lg shadow-sm p-4">
              <h2 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <FileText className="w-4 h-4" />
                Select Loan Account
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {memberLoans.map((loan) => (
                  <div
                    key={loan.loanCaseNo}
                    onClick={() => handleLoanSelect(loan)}
                    className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${
                      selectedLoan?.loanCaseNo === loan.loanCaseNo
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold text-gray-900">{loan.loanCaseNo}</span>
                      <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                        {getLoanTypeName(loan.loanType)}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-gray-600">Amount:</span>
                        <span className="ml-1 font-medium">{formatCurrency(loan.loanAmount)}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Rate:</span>
                        <span className="ml-1 font-medium">{loan.rate}%</span>
                      </div>
                      <div>
                        <span className="text-gray-600">EMI:</span>
                        <span className="ml-1 font-medium">{formatCurrency(loan.installmentAmount)}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Balance:</span>
                        <span className="ml-1 font-medium text-orange-600">{formatCurrency(loan.balance)}</span>
                      </div>
                    </div>
                    <p className="text-xs text-gray-600 mt-1 truncate">{loan.purpose}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Loan Summary */}
          {selectedLoan && summaryStats && (
            <div className="bg-white rounded-lg shadow-sm p-4">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" />
                  Loan Summary
                </h2>
                <button
                  onClick={() => setExpandedSummary(!expandedSummary)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  {expandedSummary ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
              </div>
              
              {expandedSummary && (
                <>
                  {/* Key Metrics */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                    <div className="bg-green-50 p-3 rounded-lg">
                      <div className="flex items-center gap-2 mb-1">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <span className="text-xs font-medium text-green-700">Paid</span>
                      </div>
                      <p className="text-lg font-bold text-green-800">{summaryStats.paidInstallments}</p>
                      <p className="text-xs text-green-600">{formatCurrency(summaryStats.totalPaid)}</p>
                    </div>
                    
                    <div className="bg-yellow-50 p-3 rounded-lg">
                      <div className="flex items-center gap-2 mb-1">
                        <Clock className="w-4 h-4 text-yellow-600" />
                        <span className="text-xs font-medium text-yellow-700">Pending</span>
                      </div>
                      <p className="text-lg font-bold text-yellow-800">{summaryStats.pendingInstallments}</p>
                      <p className="text-xs text-yellow-600">Installments</p>
                    </div>
                    
                    <div className="bg-red-50 p-3 rounded-lg">
                      <div className="flex items-center gap-2 mb-1">
                        <AlertCircle className="w-4 h-4 text-red-600" />
                        <span className="text-xs font-medium text-red-700">Overdue</span>
                      </div>
                      <p className="text-lg font-bold text-red-800">{summaryStats.overdueInstallments}</p>
                      <p className="text-xs text-red-600">Installments</p>
                    </div>
                    
                    <div className="bg-blue-50 p-3 rounded-lg">
                      <div className="flex items-center gap-2 mb-1">
                        <DollarSign className="w-4 h-4 text-blue-600" />
                        <span className="text-xs font-medium text-blue-700">Balance</span>
                      </div>
                      <p className="text-lg font-bold text-blue-800">{formatCurrency(summaryStats.remainingBalance)}</p>
                      <p className="text-xs text-blue-600">Remaining</p>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium text-gray-700">Loan Progress</span>
                      <span className="text-xs text-gray-600">{summaryStats.completionPercentage.toFixed(1)}% Complete</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                        style={{ width: `${summaryStats.completionPercentage}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Breakdown */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h3 className="text-xs font-semibold text-gray-700 mb-2">Payment Breakdown</h3>
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-gray-600">Principal Paid:</span>
                          <span className="font-medium text-blue-600">{formatCurrency(summaryStats.totalPrincipalPaid)}</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-gray-600">Interest Paid:</span>
                          <span className="font-medium text-orange-600">{formatCurrency(summaryStats.totalInterestPaid)}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="text-xs font-semibold text-gray-700 mb-2">Loan Details</h3>
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-gray-600">Total Amount:</span>
                          <span className="font-medium">{formatCurrency(selectedLoan.loanAmount)}</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-gray-600">Interest Rate:</span>
                          <span className="font-medium">{selectedLoan.rate}% p.a.</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-gray-600">Tenure:</span>
                          <span className="font-medium">{selectedLoan.noOfInstallments} months</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* EMI Schedule */}
          {selectedLoan && emiSchedule.length > 0 && (
            <div className="bg-white rounded-lg shadow-sm p-4">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  EMI Schedule ({emiSchedule.length} installments)
                </h2>
                <button 
                  onClick={handleExportPDF}
                  className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 px-2 py-1 rounded border border-blue-200 hover:bg-blue-50"
                >
                  <Download className="w-3 h-3" />
                  Export PDF
                </button>
              </div>

              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-3 py-2 text-left font-medium text-gray-700">#</th>
                      <th className="px-3 py-2 text-left font-medium text-gray-700">Due Date</th>
                      <th className="px-3 py-2 text-right font-medium text-gray-700">EMI Amount</th>
                      <th className="px-3 py-2 text-right font-medium text-gray-700">Principal</th>
                      <th className="px-3 py-2 text-right font-medium text-gray-700">Interest</th>
                      <th className="px-3 py-2 text-right font-medium text-gray-700">Balance</th>
                      <th className="px-3 py-2 text-center font-medium text-gray-700">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {paginatedSchedule.map((item) => (
                      <tr key={item.month} className="hover:bg-gray-50">
                        <td className="px-3 py-2 font-medium">{item.month}</td>
                        <td className="px-3 py-2">{item.dueDate}</td>
                        <td className="px-3 py-2 text-right font-medium">{formatCurrency(item.emiAmount)}</td>
                        <td className="px-3 py-2 text-right text-blue-600">{formatCurrency(item.principalAmount)}</td>
                        <td className="px-3 py-2 text-right text-orange-600">{formatCurrency(item.interestAmount)}</td>
                        <td className="px-3 py-2 text-right font-medium">{formatCurrency(item.balance)}</td>
                        <td className="px-3 py-2 text-center">
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                            item.status === 'Paid' 
                              ? 'bg-green-100 text-green-800' 
                              : item.status === 'Overdue'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {item.status === 'Paid' && <CheckCircle className="w-3 h-3 mr-1" />}
                            {item.status === 'Overdue' && <AlertCircle className="w-3 h-3 mr-1" />}
                            {item.status === 'Pending' && <Clock className="w-3 h-3 mr-1" />}
                            {item.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden space-y-2">
                {paginatedSchedule.map((item) => (
                  <div key={item.month} className="border rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold">Installment #{item.month}</span>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        item.status === 'Paid' 
                          ? 'bg-green-100 text-green-800' 
                          : item.status === 'Overdue'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {item.status}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-gray-600">Due Date:</span>
                        <span className="ml-1 font-medium">{item.dueDate}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">EMI:</span>
                        <span className="ml-1 font-medium">{formatCurrency(item.emiAmount)}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Principal:</span>
                        <span className="ml-1 font-medium text-blue-600">{formatCurrency(item.principalAmount)}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Interest:</span>
                        <span className="ml-1 font-medium text-orange-600">{formatCurrency(item.interestAmount)}</span>
                      </div>
                      <div className="col-span-2">
                        <span className="text-gray-600">Remaining Balance:</span>
                        <span className="ml-1 font-medium">{formatCurrency(item.balance)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-200">
                  <div className="text-xs text-gray-600">
                    Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, emiSchedule.length)} of {emiSchedule.length} installments
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                      disabled={currentPage === 1}
                      className="px-2 py-1 text-xs border rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                    >
                      Previous
                    </button>
                    <span className="text-xs text-gray-600">
                      Page {currentPage} of {totalPages}
                    </span>
                    <button
                      onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                      disabled={currentPage === totalPages}
                      className="px-2 py-1 text-xs border rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Error Display */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-600" />
                <p className="text-red-800 font-medium">Error</p>
              </div>
              <p className="text-red-700 mt-1">{error}</p>
            </div>
          )}

          {/* Loading State */}
          {loading && !showMemberLookup && (
            <div className="bg-white rounded-lg shadow-sm p-8">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Loading...</p>
              </div>
            </div>
          )}

          {/* Empty State */}
          {!selectedMember && !loading && !error && (
            <div className="text-center py-12">
              <Calculator className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">EMI Chart & Schedule</h3>
              <p className="text-gray-600 mb-4">Select a member to view their loan EMI schedule and payment status</p>
            </div>
          )}

          {/* No Loans State */}
          {selectedMember && memberLoans.length === 0 && !loading && (
            <div className="bg-white rounded-lg shadow-sm p-8">
              <div className="text-center">
                <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Loans Found</h3>
                <p className="text-gray-600">This member doesn't have any active or pending loans.</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Member Lookup Modal */}
      {showMemberLookup && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[80vh] flex flex-col">
            <div className="p-4 border-b border-gray-200">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold text-gray-900">Select Member</h3>
                <button
                  onClick={() => setShowMemberLookup(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by member number or name..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    searchMembers(e.target.value);
                  }}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            
            <div className="flex-1 overflow-auto p-4">
              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="text-gray-600 mt-2">Searching...</p>
                </div>
              ) : memberSearchResults.length > 0 ? (
                <div className="space-y-2">
                  {memberSearchResults.map((member) => (
                    <div
                      key={member.memberNo}
                      onClick={() => handleMemberSelect(member)}
                      className="p-3 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 cursor-pointer transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-gray-900">{member.name}</p>
                          <p className="text-sm text-gray-600">Member No: {member.memberNo}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium">{formatCurrency(parseFloat(member.basicPay))}</p>
                          <p className="text-xs text-gray-600">{member.officeName}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : searchTerm ? (
                <div className="text-center py-8">
                  <User className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                  <p className="text-gray-600">No members found for "{searchTerm}"</p>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Search className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                  <p className="text-gray-600">Start typing to search for members</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EMIChart;
