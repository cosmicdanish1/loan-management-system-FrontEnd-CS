import React from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import ConnectionStatus from '../../components/ConnectionStatus';
import FinancialIndicators from '../../components/dashboard/FinancialIndicators';

const Dashboard: React.FC = () => {
  const theme = useSelector((state: RootState) => state.theme);
  const { welcomeText, accentColor } = theme;

  return (
    <div className="flex-grow flex flex-col items-center justify-center w-full">
      <main className="px-5 py-10 text-center w-full">
        <h2
          className="text-4xl font-black mb-4 tracking-tight"
          style={{ color: accentColor }}
        >
          {welcomeText}
        </h2>
        <p className="text-slate-400 font-medium uppercase tracking-[0.2em] text-[10px] mb-8">
          Financial Management System
        </p>

        {/* Live Financial Indicators */}
        <div className="mb-12 w-full">
          <FinancialIndicators
            showFundInterestRate={theme.dashboardWidgets?.showFundInterestRate ?? true}
            showDividendPayout={theme.dashboardWidgets?.showDividendPayout ?? true}
            showGroupInsurance={theme.dashboardWidgets?.showGroupInsurance ?? true}
            showDepositInterestSlabs={theme.dashboardWidgets?.showDepositInterestSlabs ?? true}
          />
        </div>

        {/* Connection Status */}
        <div className="mt-8">
          <ConnectionStatus />
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
