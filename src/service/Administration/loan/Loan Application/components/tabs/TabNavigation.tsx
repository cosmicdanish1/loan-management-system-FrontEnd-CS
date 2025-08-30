// TabNavigation.tsx
import React from 'react';
import type { LoanApplicationState } from '../../types/loan';
import { classNames } from '../../utils/classNames';

interface TabNavigationProps {
  activeTab: LoanApplicationState['activeTab'];
  onTabChange: (tab: LoanApplicationState['activeTab']) => void;
}

const TabNavigation: React.FC<TabNavigationProps> = ({ activeTab, onTabChange }) => {
  const tabs = [
    { id: 'loan-details' as const, label: 'Loan Details' },
    { id: 'nominee-details' as const, label: 'Nominee Details' },
    { id: 'loan-against-deposit' as const, label: 'Loan Against Deposit' }
  ];

  return (
    <div className="border-b border-gray-200 mb-6">
      <nav className="-mb-px flex space-x-8" aria-label="Tabs">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={classNames(
              'py-2 px-1 border-b-2 font-medium text-sm transition-colors duration-200',
              activeTab === tab.id
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            )}
            aria-current={activeTab === tab.id ? 'page' : undefined}
          >
            {tab.label}
          </button>
        ))}
      </nav>
    </div>
  );
};

export default TabNavigation;