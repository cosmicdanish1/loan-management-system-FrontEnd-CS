import React, { useState, useRef, useEffect } from 'react'
import './Dashboard.scss'

const Dashboard: React.FC = () => {
  const [isFileMenuOpen, setIsFileMenuOpen] = useState(false);
  const [isAdminMenuOpen, setIsAdminMenuOpen] = useState(false);
  const [isMastersMenuOpen, setIsMastersMenuOpen] = useState(false);
  const [isTransactionMenuOpen, setIsTransactionMenuOpen] = useState(false);
  const [isReportsMenuOpen, setIsReportsMenuOpen] = useState(false);
  const [isRefreshMenuOpen, setIsRefreshMenuOpen] = useState(false);
  const [isUtilityMenuOpen, setIsUtilityMenuOpen] = useState(false);
  const [isHelpMenuOpen, setIsHelpMenuOpen] = useState(false);
  const [isExitMenuOpen, setIsExitMenuOpen] = useState(false);
  const [isLoanSubmenuOpen, setIsLoanSubmenuOpen] = useState(false);
  const [isSecuritySubmenuOpen, setIsSecuritySubmenuOpen] = useState(false);
  const [isFinancialYearSubmenuOpen, setIsFinancialYearSubmenuOpen] = useState(false);
  const [isCertificateSubmenuOpen, setIsCertificateSubmenuOpen] = useState(false);
  const [isRdAccountSubmenuOpen, setIsRdAccountSubmenuOpen] = useState(false);
  const [isDataEntrySubmenuOpen, setIsDataEntrySubmenuOpen] = useState(false);
  const [isReceiptPaymentSubmenuOpen, setIsReceiptPaymentSubmenuOpen] = useState(false);
  const [isFixedDepositSubmenuOpen, setIsFixedDepositSubmenuOpen] = useState(false);
  const [isDemandRecoverySubmenuOpen, setIsDemandRecoverySubmenuOpen] = useState(false);
  const [isDailySubmenuOpen, setIsDailySubmenuOpen] = useState(false);
  const [isMonthlySubmenuOpen, setIsMonthlySubmenuOpen] = useState(false);
  const [isYearlySubmenuOpen, setIsYearlySubmenuOpen] = useState(false);
  const [isMemberStatementSubmenuOpen, setIsMemberStatementSubmenuOpen] = useState(false);
  const [isAccountReportsSubmenuOpen, setIsAccountReportsSubmenuOpen] = useState(false);
  const [isPrintVouchersSubmenuOpen, setIsPrintVouchersSubmenuOpen] = useState(false);
  const [isMembersListSubmenuOpen, setIsMembersListSubmenuOpen] = useState(false);
  const [isInterestListSubmenuOpen, setIsInterestListSubmenuOpen] = useState(false);
  const [isTrialBalanceSubmenuOpen, setIsTrialBalanceSubmenuOpen] = useState(false);
  const [isPrematureInfoSubmenuOpen, setIsPrematureInfoSubmenuOpen] = useState(false);

  const fileMenuRef = useRef<HTMLLIElement>(null);
  const adminMenuRef = useRef<HTMLLIElement>(null);
  const mastersMenuRef = useRef<HTMLLIElement>(null);
  const transactionMenuRef = useRef<HTMLLIElement>(null);
  const reportsMenuRef = useRef<HTMLLIElement>(null);
  const refreshMenuRef = useRef<HTMLLIElement>(null);
  const utilityMenuRef = useRef<HTMLLIElement>(null);
  const helpMenuRef = useRef<HTMLLIElement>(null);
  const exitMenuRef = useRef<HTMLLIElement>(null);
  const loanSubmenuRef = useRef<HTMLLIElement>(null);
  const securitySubmenuRef = useRef<HTMLLIElement>(null);
  const financialYearSubmenuRef = useRef<HTMLLIElement>(null);
  const certificateSubmenuRef = useRef<HTMLLIElement>(null);
  const rdAccountSubmenuRef = useRef<HTMLLIElement>(null);
  const dataEntrySubmenuRef = useRef<HTMLLIElement>(null);
  const receiptPaymentSubmenuRef = useRef<HTMLLIElement>(null);
  const fixedDepositSubmenuRef = useRef<HTMLLIElement>(null);
  const demandRecoverySubmenuRef = useRef<HTMLLIElement>(null);
  const dailySubmenuRef = useRef<HTMLLIElement>(null);
  const monthlySubmenuRef = useRef<HTMLLIElement>(null);
  const yearlySubmenuRef = useRef<HTMLLIElement>(null);
  const memberStatementSubmenuRef = useRef<HTMLLIElement>(null);
  const accountReportsSubmenuRef = useRef<HTMLLIElement>(null);
  const printVouchersSubmenuRef = useRef<HTMLLIElement>(null);
  const membersListSubmenuRef = useRef<HTMLLIElement>(null);
  const interestListSubmenuRef = useRef<HTMLLIElement>(null);
  const trialBalanceSubmenuRef = useRef<HTMLLIElement>(null);
  const prematureInfoSubmenuRef = useRef<HTMLLIElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (fileMenuRef.current && !fileMenuRef.current.contains(event.target as Node)) {
        setIsFileMenuOpen(false);
      }
      if (adminMenuRef.current && !adminMenuRef.current.contains(event.target as Node)) {
        setIsAdminMenuOpen(false);
      }
      if (mastersMenuRef.current && !mastersMenuRef.current.contains(event.target as Node)) {
        setIsMastersMenuOpen(false);
      }
      if (transactionMenuRef.current && !transactionMenuRef.current.contains(event.target as Node)) {
        setIsTransactionMenuOpen(false);
      }
      if (reportsMenuRef.current && !reportsMenuRef.current.contains(event.target as Node)) {
        setIsReportsMenuOpen(false);
      }
      if (refreshMenuRef.current && !refreshMenuRef.current.contains(event.target as Node)) {
        setIsRefreshMenuOpen(false);
      }
      if (utilityMenuRef.current && !utilityMenuRef.current.contains(event.target as Node)) {
        setIsUtilityMenuOpen(false);
      }
      if (helpMenuRef.current && !helpMenuRef.current.contains(event.target as Node)) {
        setIsHelpMenuOpen(false);
      }
      if (exitMenuRef.current && !exitMenuRef.current.contains(event.target as Node)) {
        setIsExitMenuOpen(false);
      }
      if (loanSubmenuRef.current && !loanSubmenuRef.current.contains(event.target as Node)) {
        setIsLoanSubmenuOpen(false);
      }
      if (securitySubmenuRef.current && !securitySubmenuRef.current.contains(event.target as Node)) {
        setIsSecuritySubmenuOpen(false);
      }
      if (financialYearSubmenuRef.current && !financialYearSubmenuRef.current.contains(event.target as Node)) {
        setIsFinancialYearSubmenuOpen(false);
      }
      if (certificateSubmenuRef.current && !certificateSubmenuRef.current.contains(event.target as Node)) {
        setIsCertificateSubmenuOpen(false);
      }
      if (rdAccountSubmenuRef.current && !rdAccountSubmenuRef.current.contains(event.target as Node)) {
        setIsRdAccountSubmenuOpen(false);
      }
      if (dataEntrySubmenuRef.current && !dataEntrySubmenuRef.current.contains(event.target as Node)) {
        setIsDataEntrySubmenuOpen(false);
      }
      if (receiptPaymentSubmenuRef.current && !receiptPaymentSubmenuRef.current.contains(event.target as Node)) {
        setIsReceiptPaymentSubmenuOpen(false);
      }
      if (fixedDepositSubmenuRef.current && !fixedDepositSubmenuRef.current.contains(event.target as Node)) {
        setIsFixedDepositSubmenuOpen(false);
      }
      if (demandRecoverySubmenuRef.current && !demandRecoverySubmenuRef.current.contains(event.target as Node)) {
        setIsDemandRecoverySubmenuOpen(false);
      }
      if (dailySubmenuRef.current && !dailySubmenuRef.current.contains(event.target as Node)) {
        setIsDailySubmenuOpen(false);
      }
      if (monthlySubmenuRef.current && !monthlySubmenuRef.current.contains(event.target as Node)) {
        setIsMonthlySubmenuOpen(false);
      }
      if (yearlySubmenuRef.current && !yearlySubmenuRef.current.contains(event.target as Node)) {
        setIsYearlySubmenuOpen(false);
      }
      if (memberStatementSubmenuRef.current && !memberStatementSubmenuRef.current.contains(event.target as Node)) {
        setIsMemberStatementSubmenuOpen(false);
      }
      if (accountReportsSubmenuRef.current && !accountReportsSubmenuRef.current.contains(event.target as Node)) {
        setIsAccountReportsSubmenuOpen(false);
      }
      if (printVouchersSubmenuRef.current && !printVouchersSubmenuRef.current.contains(event.target as Node)) {
        setIsPrintVouchersSubmenuOpen(false);
      }
      if (membersListSubmenuRef.current && !membersListSubmenuRef.current.contains(event.target as Node)) {
        setIsMembersListSubmenuOpen(false);
      }
      if (interestListSubmenuRef.current && !interestListSubmenuRef.current.contains(event.target as Node)) {
        setIsInterestListSubmenuOpen(false);
      }
      if (trialBalanceSubmenuRef.current && !trialBalanceSubmenuRef.current.contains(event.target as Node)) {
        setIsTrialBalanceSubmenuOpen(false);
      }
      if (prematureInfoSubmenuRef.current && !prematureInfoSubmenuRef.current.contains(event.target as Node)) {
        setIsPrematureInfoSubmenuOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const toggleFileMenu = () => {
    setIsFileMenuOpen(!isFileMenuOpen);
    setIsAdminMenuOpen(false);
    setIsMastersMenuOpen(false);
    setIsTransactionMenuOpen(false);
    setIsReportsMenuOpen(false);
    setIsRefreshMenuOpen(false);
    setIsUtilityMenuOpen(false);
    setIsHelpMenuOpen(false);
    setIsExitMenuOpen(false);
  };

  const toggleAdminMenu = () => {
    setIsAdminMenuOpen(!isAdminMenuOpen);
    setIsFileMenuOpen(false);
    setIsMastersMenuOpen(false);
    setIsTransactionMenuOpen(false);
    setIsReportsMenuOpen(false);
    setIsRefreshMenuOpen(false);
    setIsUtilityMenuOpen(false);
    setIsHelpMenuOpen(false);
    setIsExitMenuOpen(false);
  };

  const toggleMastersMenu = () => {
    setIsMastersMenuOpen(!isMastersMenuOpen);
    setIsFileMenuOpen(false);
    setIsAdminMenuOpen(false);
    setIsTransactionMenuOpen(false);
    setIsReportsMenuOpen(false);
    setIsRefreshMenuOpen(false);
    setIsUtilityMenuOpen(false);
    setIsHelpMenuOpen(false);
    setIsExitMenuOpen(false);
  };

  const toggleTransactionMenu = () => {
    setIsTransactionMenuOpen(!isTransactionMenuOpen);
    setIsFileMenuOpen(false);
    setIsAdminMenuOpen(false);
    setIsMastersMenuOpen(false);
    setIsReportsMenuOpen(false);
    setIsRefreshMenuOpen(false);
    setIsUtilityMenuOpen(false);
    setIsHelpMenuOpen(false);
    setIsExitMenuOpen(false);
  };

  const toggleReportsMenu = () => {
    setIsReportsMenuOpen(!isReportsMenuOpen);
    setIsFileMenuOpen(false);
    setIsAdminMenuOpen(false);
    setIsMastersMenuOpen(false);
    setIsTransactionMenuOpen(false);
    setIsRefreshMenuOpen(false);
    setIsUtilityMenuOpen(false);
    setIsHelpMenuOpen(false);
    setIsExitMenuOpen(false);
  };

  const toggleRefreshMenu = () => {
    setIsRefreshMenuOpen(!isRefreshMenuOpen);
    setIsFileMenuOpen(false);
    setIsAdminMenuOpen(false);
    setIsMastersMenuOpen(false);
    setIsTransactionMenuOpen(false);
    setIsReportsMenuOpen(false);
    setIsUtilityMenuOpen(false);
    setIsHelpMenuOpen(false);
    setIsExitMenuOpen(false);
  };

  const toggleUtilityMenu = () => {
    setIsUtilityMenuOpen(!isUtilityMenuOpen);
    setIsFileMenuOpen(false);
    setIsAdminMenuOpen(false);
    setIsMastersMenuOpen(false);
    setIsTransactionMenuOpen(false);
    setIsReportsMenuOpen(false);
    setIsRefreshMenuOpen(false);
    setIsHelpMenuOpen(false);
    setIsExitMenuOpen(false);
  };

  const toggleHelpMenu = () => {
    setIsHelpMenuOpen(!isHelpMenuOpen);
    setIsFileMenuOpen(false);
    setIsAdminMenuOpen(false);
    setIsMastersMenuOpen(false);
    setIsTransactionMenuOpen(false);
    setIsReportsMenuOpen(false);
    setIsRefreshMenuOpen(false);
    setIsUtilityMenuOpen(false);
    setIsExitMenuOpen(false);
  };

  const toggleExitMenu = () => {
    setIsExitMenuOpen(!isExitMenuOpen);
    setIsFileMenuOpen(false);
    setIsAdminMenuOpen(false);
    setIsMastersMenuOpen(false);
    setIsTransactionMenuOpen(false);
    setIsReportsMenuOpen(false);
    setIsRefreshMenuOpen(false);
    setIsUtilityMenuOpen(false);
    setIsHelpMenuOpen(false);
  };

  const toggleLoanSubmenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsLoanSubmenuOpen(!isLoanSubmenuOpen);
  };

  const toggleSecuritySubmenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsSecuritySubmenuOpen(!isSecuritySubmenuOpen);
  };

  const toggleFinancialYearSubmenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsFinancialYearSubmenuOpen(!isFinancialYearSubmenuOpen);
  };

  const toggleCertificateSubmenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsCertificateSubmenuOpen(!isCertificateSubmenuOpen);
  };

  const toggleRdAccountSubmenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsRdAccountSubmenuOpen(!isRdAccountSubmenuOpen);
  };

  const toggleDataEntrySubmenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDataEntrySubmenuOpen(!isDataEntrySubmenuOpen);
  };

  const toggleReceiptPaymentSubmenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsReceiptPaymentSubmenuOpen(!isReceiptPaymentSubmenuOpen);
  };

  const toggleFixedDepositSubmenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsFixedDepositSubmenuOpen(!isFixedDepositSubmenuOpen);
  };

  const toggleDemandRecoverySubmenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDemandRecoverySubmenuOpen(!isDemandRecoverySubmenuOpen);
  };

  const toggleDailySubmenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDailySubmenuOpen(!isDailySubmenuOpen);  
  };

  const toggleMonthlySubmenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsMonthlySubmenuOpen(!isMonthlySubmenuOpen);
  };

  const toggleYearlySubmenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsYearlySubmenuOpen(!isYearlySubmenuOpen);
  };

  const toggleMemberStatementSubmenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsMemberStatementSubmenuOpen(!isMemberStatementSubmenuOpen);
  };

  const toggleAccountReportsSubmenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsAccountReportsSubmenuOpen(!isAccountReportsSubmenuOpen);
  };

  const togglePrintVouchersSubmenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsPrintVouchersSubmenuOpen(!isPrintVouchersSubmenuOpen);
  };

  const toggleMembersListSubmenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsMembersListSubmenuOpen(!isMembersListSubmenuOpen);
  };

  const toggleInterestListSubmenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsInterestListSubmenuOpen(!isInterestListSubmenuOpen);
  };

  const toggleTrialBalanceSubmenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsTrialBalanceSubmenuOpen(!isTrialBalanceSubmenuOpen);
  };

  const togglePrematureInfoSubmenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsPrematureInfoSubmenuOpen(!isPrematureInfoSubmenuOpen);
  };

  const handleMenuItemClick = (action: string) => {
    console.log(`${action} clicked`);
    // Add your action handlers here
    setIsFileMenuOpen(false);
    setIsAdminMenuOpen(false);
    setIsMastersMenuOpen(false);
    setIsTransactionMenuOpen(false);
    setIsReportsMenuOpen(false);
    setIsRefreshMenuOpen(false);
    setIsUtilityMenuOpen(false);
    setIsHelpMenuOpen(false);
    setIsExitMenuOpen(false);
  };

  return (
    <div className="dashboard">
      {/* Top Navigation Bar */}
      <nav className="top-navbar">
        <div className="nav-container">
          <div className="nav-menu">
            <ul className="nav-list">
              <li ref={fileMenuRef} className="nav-item">
                <a 
                  href="#" 
                  className="nav-link" 
                  onClick={(e) => {
                    e.preventDefault();
                    toggleFileMenu();
                  }}
                >
                  File
                  {/* <span className={`dropdown-arrow ${isFileMenuOpen ? 'open' : ''}`}>▼</span> */}
                </a>
                {isFileMenuOpen && (
                  <ul className="dropdown-menu">
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Save'); }}>Save <span className='shortcut-hint'>Ctrl+S</span></a></li>
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Save'); }}>Cancel <span className='shortcut-hint'>Ctrl+C</span></a></li>
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('New'); }}>Delete <span className='shortcut-hint'>Ctrl+D</span></a></li>
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Open'); }}>Refresh <span className='shortcut-hint'>Ctrl+R</span></a></li>
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Print'); }}>Print <span className='shortcut-hint'>Ctrl+P</span></a></li>
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Exit'); }}>Find <span className='shortcut-hint'>Ctrl+F</span></a></li>
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Exit'); }}>Exit <span className='shortcut-hint'>Ctrl+X</span></a></li>
                   
                  </ul>
                )}
              </li>
              <li ref={adminMenuRef} className="nav-item">
                <a 
                  href="#" 
                  className="nav-link" 
                  onClick={(e) => {
                    e.preventDefault();
                    toggleAdminMenu();
                  }}
                >
                  Administration
                </a>
                {isAdminMenuOpen && (
                  <ul className="dropdown-menu">
                    <li 
                      ref={loanSubmenuRef} 
                      className="menu-item-with-submenu"
                      onMouseEnter={() => setIsLoanSubmenuOpen(true)}
                      onMouseLeave={() => setIsLoanSubmenuOpen(false)}
                    >
                      <a 
                        href="#" 
                        onClick={toggleLoanSubmenu}
                        className="submenu-trigger"
                      >
                        Loan
                        <span className="submenu-arrow">›</span>
                      </a>
                      {isLoanSubmenuOpen && (
                        <ul className="submenu">
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Loan Option 1'); }}>Loan Application</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Loan Option 2'); }}>Change Loan Surety</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Loan Option 3'); }}>Interest Calculation / Posting</a></li>
                        </ul>
                      )}
                    </li>
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('DayEnd'); }}>DayEnd</a></li>
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Interest Calculation'); }}>Interest Calculation</a></li>
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Deposite/Loan Slab'); }}>Deposite/Loan Slab</a></li>
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Head Addition / Modification'); }}>Head Addition / Modification</a></li>
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Head Opening Balance'); }}>Head Opening Balance</a></li>
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Backup & Restore'); }}>Backup & Restore</a></li>
                    <li 
                      ref={securitySubmenuRef}
                      className="menu-item-with-submenu"
                      onMouseEnter={() => setIsSecuritySubmenuOpen(true)}
                      onMouseLeave={() => setIsSecuritySubmenuOpen(false)}
                    >
                      <a 
                        href="#" 
                        onClick={toggleSecuritySubmenu}
                        className="submenu-trigger"
                      >
                        Security
                        <span className="submenu-arrow">›</span>
                      </a>
                      {isSecuritySubmenuOpen && (
                        <ul className="submenu">
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('User Management'); }}>Create / Modify Users</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Role Management'); }}>Configure UserLevel Default Rights</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Change Password'); }}>Change Password</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Change Password'); }}>LogOut User</a></li>
                        </ul>
                      )}
                    </li>
                    <li 
                      ref={financialYearSubmenuRef}
                      className="menu-item-with-submenu"
                      onMouseEnter={() => setIsFinancialYearSubmenuOpen(true)}
                      onMouseLeave={() => setIsFinancialYearSubmenuOpen(false)}
                    >
                      <a 
                        href="#" 
                        onClick={toggleFinancialYearSubmenu}
                        className="submenu-trigger"
                      >
                        Financial Year
                        <span className="submenu-arrow">›</span>
                      </a>
                      {isFinancialYearSubmenuOpen && (
                        <ul className="submenu">
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Create Financial Year'); }}>1 Transfer Entries For Closing</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Change Financial Year'); }}>2 Financial Year Closing</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Close Financial Year'); }}>3 Balance Transfer</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Close Financial Year'); }}>4 P and L Year End Process</a></li>
                        </ul>
                      )}
                    </li>
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Modify Business Rules'); }}>Modify Business Rules</a></li>
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Demand Print Order'); }}>Demand Print Order</a></li>
                    <li 
                      ref={certificateSubmenuRef}
                      className="menu-item-with-submenu"
                      onMouseEnter={() => setIsCertificateSubmenuOpen(true)}
                      onMouseLeave={() => setIsCertificateSubmenuOpen(false)}
                    >
                      <a 
                        href="#" 
                        onClick={toggleCertificateSubmenu}
                        className="submenu-trigger"
                      >
                        Certificate Setting and Printing
                        <span className="submenu-arrow">›</span>
                      </a>
                      {isCertificateSubmenuOpen && (
                        <ul className="submenu">
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Certificate Design'); }}>Certificate Parameter Setting</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Print Certificate'); }}>Fixed Deposit Certificate Printing</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Print Certificate'); }}>Share Certificate Printing</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Certificate Settings'); }}>Passbook parameter setting</a></li>
                        </ul>
                      )}
                    </li>
                  </ul>
                )}
              </li>
              <li ref={mastersMenuRef} className="nav-item">
                <a 
                  href="#" 
                  className="nav-link" 
                  onClick={(e) => {
                    e.preventDefault();
                    toggleMastersMenu();
                  }}
                >
                  Masters
                </a>
                {isMastersMenuOpen && (
                  <ul className="dropdown-menu">
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Member Master'); }}>Member Master</a></li>
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Signature Scanning'); }}>Signature Scanning</a></li>
                    <li 
                      ref={rdAccountSubmenuRef}
                      className="menu-item-with-submenu"
                      onMouseEnter={() => setIsRdAccountSubmenuOpen(true)}
                      onMouseLeave={() => setIsRdAccountSubmenuOpen(false)}
                    >
                      <a 
                        href="#" 
                        onClick={toggleRdAccountSubmenu}
                        className="submenu-trigger"
                      >
                        RD Account
                        <span className="submenu-arrow">›</span>
                      </a>
                      {isRdAccountSubmenuOpen && (
                        <ul className="submenu">
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('RD Account Opening'); }}>RD A/c Opening</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('RD Deposit'); }}>Pass RD A/C</a></li>
                        
                        </ul>
                      )}
                    </li>
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Saving A/c Opening'); }}>Saving A/c Opening</a></li>
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Wing / Office Master'); }}>Wing / Office Master</a></li>
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Modify FD A/cr'); }}>Modify FD A/cr</a></li>
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Modify Member Balance'); }}>Modify Member Balance</a></li>
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Cast Category'); }}>Cast Category</a></li>
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Designation Master'); }}>Designation Master</a></li>
                    <li 
                      ref={dataEntrySubmenuRef}
                      className="menu-item-with-submenu"
                      onMouseEnter={() => setIsDataEntrySubmenuOpen(true)}
                      onMouseLeave={() => setIsDataEntrySubmenuOpen(false)}
                    >
                      <a 
                        href="#" 
                        onClick={toggleDataEntrySubmenu}
                        className="submenu-trigger"
                      >
                        Data Entry
                        <span className="submenu-arrow">›</span>
                      </a>
                      {isDataEntrySubmenuOpen && (
                        <ul className="submenu">
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Member Data Entry'); }}>FD/RD/SB Entry</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Account Data Entry'); }}>Loan Entry</a></li>
                        </ul>
                      )}
                    </li>
                  </ul>
                )}
              </li>
              <li ref={transactionMenuRef} className="nav-item">
                <a 
                  href="#" 
                  className="nav-link" 
                  onClick={(e) => {
                    e.preventDefault();
                    toggleTransactionMenu();
                  }}
                >
                  Transaction
                </a>
                {isTransactionMenuOpen && (
                  <ul className="dropdown-menu">
                    <li 
                      ref={receiptPaymentSubmenuRef}
                      className="menu-item-with-submenu"
                      onMouseEnter={() => setIsReceiptPaymentSubmenuOpen(true)}
                      onMouseLeave={() => setIsReceiptPaymentSubmenuOpen(false)}
                    >
                      <a 
                        href="#" 
                        onClick={toggleReceiptPaymentSubmenu}
                        className="submenu-trigger"
                      >
                        Receipt / Payment
                        <span className="submenu-arrow">›</span>
                      </a>
                      {isReceiptPaymentSubmenuOpen && (
                        <ul className="submenu">
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Cash Receipt'); }}>Payment Voucher Creation</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Bank Receipt'); }}>Voucher Payment</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Cash Payment'); }}>Receipt</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Bank Payment'); }}>Dividend Payment</a></li>
                        </ul>
                      )}
                    </li>
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Saving [Receipt -- Payment]'); }}>Saving [Receipt -- Payment]</a></li>
                    <li 
                      ref={fixedDepositSubmenuRef}
                      className="menu-item-with-submenu"
                      onMouseEnter={() => setIsFixedDepositSubmenuOpen(true)}
                      onMouseLeave={() => setIsFixedDepositSubmenuOpen(false)}
                    >
                      <a 
                        href="#" 
                        onClick={toggleFixedDepositSubmenu}
                        className="submenu-trigger"
                      >
                        Fixed Deposit
                        <span className="submenu-arrow">›</span>
                      </a>
                      {isFixedDepositSubmenuOpen && (
                        <ul className="submenu">
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('FD Account Opening'); }}>Fixed Deposit Receipt</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('FD Premature Closure'); }}>FD / Interest Voucher Posting</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('FD Maturity Payment'); }}>FD Withdrawl / Int. Payment</a></li>
                        </ul>
                      )}
                    </li>
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Journal / Transfer Entry'); }}>Journal / Transfer Entry</a></li>
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Loan Payment'); }}>Loan Payment</a></li>
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Compulsory Deposit Transaction'); }}>Compulsory Deposit Transaction</a></li>
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Member Balance Transfer'); }}>Member Balance Transfer</a></li>
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Pass Transactions'); }}>Pass Transactions</a></li>
                    <li 
                      ref={demandRecoverySubmenuRef}
                      className="menu-item-with-submenu"
                      onMouseEnter={() => setIsDemandRecoverySubmenuOpen(true)}
                      onMouseLeave={() => setIsDemandRecoverySubmenuOpen(false)}
                    >
                      <a 
                        href="#" 
                        onClick={toggleDemandRecoverySubmenu}
                        className="submenu-trigger"
                      >
                        Demand / Recovery List
                        <span className="submenu-arrow">›</span>
                      </a>
                      {isDemandRecoverySubmenuOpen && (
                        <ul className="submenu">
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Generate Demand List'); }}>Import Demand List</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('View Recovery Status'); }}>Generate</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Print Demand Notices'); }}>Updation / Ledger Posting</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Print Demand Notices'); }}>Print Members Demand List</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Print Demand Notices'); }}>Change Member Office</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Print Demand Notices'); }}>Modify Short Recovery</a></li>
                          
                        </ul>
                      )}
                    </li>
                  </ul>
                )}
              </li>
              <li ref={reportsMenuRef} className="nav-item">
                <a 
                  href="#" 
                  className="nav-link" 
                  onClick={(e) => {
                    e.preventDefault();
                    toggleReportsMenu();
                  }}
                >
                  Reports
                </a>
                {isReportsMenuOpen && (
                  <ul className="dropdown-menu">
                    <li 
                      ref={dailySubmenuRef}
                      className="menu-item-with-submenu"
                      onMouseEnter={() => setIsDailySubmenuOpen(true)}
                      onMouseLeave={() => setIsDailySubmenuOpen(false)}
                    >
                      <a 
                        href="#" 
                        onClick={toggleDailySubmenu}
                        className="submenu-trigger"
                      >
                        1. Daily
                        <span className="submenu-arrow">›</span>
                      </a>
                      {isDailySubmenuOpen && (
                        <ul className="submenu">
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Daily Collection Report'); }}>1.1 Cash Book (Receiptwise Rough)</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Daily Transaction Summary'); }}>1.2 Cash-Book</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Daily Cash Flow'); }}>1.3 Day-Book</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Daily Cash Flow'); }}>1.4 Day-Book [SB]</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Daily Cash Flow'); }}>1.5 Consolidation Of Daily A/c</a></li>
                        </ul>
                      )}
                    </li>
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Member Ledger Report'); }}>2. Member Ledger Report</a></li>
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('General Ledger'); }}>3. General Ledger</a></li>
                    <li 
                      ref={monthlySubmenuRef}
                      className="menu-item-with-submenu"
                      onMouseEnter={() => setIsMonthlySubmenuOpen(true)}
                      onMouseLeave={() => setIsMonthlySubmenuOpen(false)}
                    >
                      <a 
                        href="#" 
                        onClick={toggleMonthlySubmenu}
                        className="submenu-trigger"
                      >
                        4. Monthly
                        <span className="submenu-arrow">›</span>
                      </a>
                      {isMonthlySubmenuOpen && (
                        <ul className="submenu">
                          <li 
                            ref={printVouchersSubmenuRef}
                            className="menu-item-with-submenu"
                            onMouseEnter={() => setIsPrintVouchersSubmenuOpen(true)}
                            onMouseLeave={() => setIsPrintVouchersSubmenuOpen(false)}
                          >
                            <a 
                              href="#" 
                              onClick={togglePrintVouchersSubmenu}
                              className="submenu-trigger"
                            >
                              4.1 Print Vouchers
                              <span className="submenu-arrow">›</span>
                            </a>
                            {isPrintVouchersSubmenuOpen && (
                              <ul className="submenu" style={{ left: '100%', top: 0 }}>
                                <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Print Voucher - Receipt'); }}>4.1.1 Receipt/Payment Voucher</a></li>
                                <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Print Voucher - Payment'); }}>4.1.2. Journal/Transfer Voucher</a></li>
                                
                              </ul>
                            )}
                          </li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Monthly Transaction Summary'); }}>4.2 Cash Book Monthly</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Monthly Cash Flow'); }}>4.3 Detail Ledger</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Monthly Cash Flow'); }}>4.4 Bank Detail Ledger</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Monthly Cash Flow'); }}>4.5 Defaulter List</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Monthly Cash Flow'); }}>4.6 New Loan Disbursed</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Monthly Cash Flow'); }}>4.7 Member Loan Ledger</a></li>
                        </ul>
                      )}
                    </li>
                    <li 
                      ref={yearlySubmenuRef}
                      className="menu-item-with-submenu"
                      onMouseEnter={() => setIsYearlySubmenuOpen(true)}
                      onMouseLeave={() => setIsYearlySubmenuOpen(false)}
                    >
                      <a 
                        href="#" 
                        onClick={toggleYearlySubmenu}
                        className="submenu-trigger"
                      >
                        5. Yearly
                        <span className="submenu-arrow">›</span>
                      </a>
                      {isYearlySubmenuOpen && (
                        <ul className="submenu">
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Annual Financial Report'); }}>5.1 P & L/ Balance Sheet</a></li>
                          
                          <li 
                            ref={membersListSubmenuRef}
                            className="menu-item-with-submenu"
                            onMouseEnter={() => setIsMembersListSubmenuOpen(true)}
                            onMouseLeave={() => setIsMembersListSubmenuOpen(false)}
                          >
                            <a 
                              href="#" 
                              onClick={toggleMembersListSubmenu}
                              className="submenu-trigger"
                            >
                              5.2 Members List
                              <span className="submenu-arrow">›</span>
                            </a>
                            {isMembersListSubmenuOpen && (
                              <ul className="submenu" style={{ left: '100%', top: 0 }}>
                                <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Active Members List'); }}>5.2.1 Voters/Withdrawl List</a></li>
                            
                              </ul>
                            )}
                          </li>

                          <li 
                            ref={interestListSubmenuRef}
                            className="menu-item-with-submenu"
                            onMouseEnter={() => setIsInterestListSubmenuOpen(true)}
                            onMouseLeave={() => setIsInterestListSubmenuOpen(false)}
                          >
                            <a 
                              href="#" 
                              onClick={toggleInterestListSubmenu}
                              className="submenu-trigger"
                            >
                              5.3 Interest List
                              <span className="submenu-arrow">›</span>
                            </a>
                            {isInterestListSubmenuOpen && (
                              <ul className="submenu" style={{ left: '100%', top: 0 }}>
                                <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('FD Interest List'); }}>5.3.1 Dividend Report</a></li>
                                <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('RD Interest List'); }}>5.3.2 Dividend Paid</a></li>
                                <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Loan Interest List'); }}>5.3.3 Int. List CD/MD/SHRt</a></li>
                                <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Loan Interest List'); }}>5.3.4 Dividend Warrant</a></li>
                              </ul>
                            )}
                          </li>

                          <li 
                            ref={trialBalanceSubmenuRef}
                            className="menu-item-with-submenu"
                            onMouseEnter={() => setIsTrialBalanceSubmenuOpen(true)}
                            onMouseLeave={() => setIsTrialBalanceSubmenuOpen(false)}
                          >
                            <a 
                              href="#" 
                              onClick={toggleTrialBalanceSubmenu}
                              className="submenu-trigger"
                            >
                              5.4 Customized Trial Balance
                              <span className="submenu-arrow">›</span>
                            </a>
                            {isTrialBalanceSubmenuOpen && (
                              <ul className="submenu" style={{ left: '100%', top: 0 }}>
                                <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Trial Balance - Monthly'); }}>5.4.1 Define Trial Balance</a></li>
                                <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Trial Balance - Quarterly'); }}>5.4.2 Open Trial Balance</a></li>
                                <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Trial Balance - Yearly'); }}>5.4.3 Define BalanceSheet</a></li>
                                <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Trial Balance - Yearly'); }}>5.4.4 Open BalanceSheet</a></li>
                                <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Trial Balance - Yearly'); }}>5.4.5 Define P & L</a></li>
                                <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Trial Balance - Yearly'); }}>5.4.6 Open P & L</a></li>
                              </ul>
                            )}
                          </li>

                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Yearly Cash Flow'); }}>5.5 Member Loan Detail</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Yearly Cash Flow'); }}>5.6 Share Warrent Printing</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Yearly Cash Flow'); }}>5.7 Annual Member Statement</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Yearly Cash Flow'); }}>5.9 Member Ledger</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Yearly Cash Flow'); }}>5.10 Member Statement</a></li>
                        </ul>
                      )}
                    </li>
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Member Detail Ledger'); }}>6. Member Detail Ledger</a></li>
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Jotting Report'); }}>7. Jotting Report</a></li>
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Account Balance'); }}>8. Account Balance</a></li>
                    <li 
                      ref={memberStatementSubmenuRef}
                      className="menu-item-with-submenu"
                      onMouseEnter={() => setIsMemberStatementSubmenuOpen(true)}
                      onMouseLeave={() => setIsMemberStatementSubmenuOpen(false)}
                    >
                      <a 
                        href="#" 
                        onClick={toggleMemberStatementSubmenu}
                        className="submenu-trigger"
                      >
                        9. Member Statement
                        <span className="submenu-arrow">›</span>
                      </a>
                      {isMemberStatementSubmenuOpen && (
                        <ul className="submenu">
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Member Account Statement'); }}>9.1 Saving Statement</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Member Transaction History'); }}>9.2 RD Statement</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Member Balance Summary'); }}>9.3 FD Statement</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Member Ledger Report'); }}>9.4 Member Statement</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Member Loan Statement'); }}>9.5 RD Statement New</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Member Fixed Deposit Statement'); }}>9.6 FD Statement New</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Member RD Statement'); }}>9.7 New Share Certificate</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Member Share Statement'); }}>9.8 Interest Certificate</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Member Yearly Statement'); }}>9.9 Loan Nil Certificate</a></li>
                        </ul>
                      )}
                    </li>
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Surety Register'); }}>10. Surety Register</a></li>
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Deposit Due Date Register'); }}>11. Deposit Due Date Register</a></li>
                    <li 
                      ref={accountReportsSubmenuRef}
                      className="menu-item-with-submenu"
                      onMouseEnter={() => setIsAccountReportsSubmenuOpen(true)}
                      onMouseLeave={() => setIsAccountReportsSubmenuOpen(false)}
                    >
                      <a 
                        href="#" 
                        onClick={toggleAccountReportsSubmenu}
                        className="submenu-trigger"
                      >
                        12. Account Reports
                        <span className="submenu-arrow">›</span>
                      </a>
                      {isAccountReportsSubmenuOpen && (
                        <ul className="submenu">
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Account Status Report'); }}>2. Fixed Deposit Certificate</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Account Transaction Report'); }}>3. Share Certificate</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Account Summary Report'); }}>4. Recurring Details</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Account Ledger'); }}>5. Recovery Details</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Account Statement'); }}>7. Lien Account Information</a></li>
                        </ul>
                      )}
                    </li>
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('AdHoc Reports'); }}>13. AdHoc Reports</a></li>
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Pass Book Printing'); }}>14. Pass Book Printing</a></li>
                  </ul>
                )}
              </li>
            
              <li ref={utilityMenuRef} className="nav-item">
                <a 
                  href="#" 
                  className="nav-link" 
                  onClick={(e) => {
                    e.preventDefault();
                    toggleUtilityMenu();
                  }}
                >
                  Utility
                </a>
                {isUtilityMenuOpen && (
                  <ul className="dropdown-menu">
                    <li 
                      ref={prematureInfoSubmenuRef}
                      className="menu-item-with-submenu"
                      onMouseEnter={() => setIsPrematureInfoSubmenuOpen(true)}
                      onMouseLeave={() => setIsPrematureInfoSubmenuOpen(false)}
                    >
                      <a 
                        href="#" 
                        onClick={togglePrematureInfoSubmenu}
                        className="submenu-trigger"
                      >
                        Premature Information Of Intt.
                        <span className="submenu-arrow">›</span>
                      </a>
                      {isPrematureInfoSubmenuOpen && (
                        <ul className="submenu" style={{ left: '100%', top: 0 }}>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Premature FD Interest'); }}>For RD A/c</a></li>
                          <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Premature RD Interest'); }}>For SB A/c</a></li>
                        </ul>
                      )}
                    </li>
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Utility Option 2'); }}>Calculator</a></li>
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Utility Option 3'); }}>Find</a></li>
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Utility Option 4'); }}>Member Balance</a></li>
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Utility Option 5'); }}>EMI Chart</a></li>
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Utility Option 6'); }}>Database BackUp</a></li>
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Utility Option 7'); }}>Update Saving Intt.</a></li>
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Utility Option 8'); }}>Interest Receivable/Received Statement</a></li>
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Utility Option 9'); }}>AndajPatrakFormat</a></li>
          
                  </ul>
                )}
              </li>
              <li ref={helpMenuRef} className="nav-item">
                <a 
                  href="#" 
                  className="nav-link" 
                  onClick={(e) => {
                    e.preventDefault();
                    toggleHelpMenu();
                  }}
                >
                  Help
                </a>
                {isHelpMenuOpen && (
                  <ul className="dropdown-menu">
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Help Option 1'); }}>About</a></li>
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Help Option 2'); }}>Contents ..</a></li>
                  
                  </ul>
                )}
              </li>
              <li ref={exitMenuRef} className="nav-item">
                <a 
                  href="#" 
                  className="nav-link" 
                  onClick={(e) => {
                    e.preventDefault();
                    toggleExitMenu();
                  }}
                >
                  Exit
                </a>
                {isExitMenuOpen && (
                  <ul className="dropdown-menu">
                    <li><a href="#" onClick={(e) => { e.preventDefault(); handleMenuItemClick('Exit Option 1'); }}>Exit Option 1</a></li>
                    
                  </ul>
                )}
              </li>
            </ul>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="main-content">
        <div className="content-container">
          <h2>Welcome to Loan Management System</h2>
          <p>This is a clean, minimal interface ready for your custom design.</p>
        </div>
      </main>
    </div>
  )
}

export default Dashboard
