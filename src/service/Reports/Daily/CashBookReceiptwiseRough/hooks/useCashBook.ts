import { useState } from 'react';
import { CashBookState, UseCashBookReturnType } from '../interfaces';

export const useCashBook = (): UseCashBookReturnType => {
  const [date, setDate] = useState<string>('2025-08-23');
  const [outputType, setOutputType] = useState<'screen' | 'printer'>('screen');

  return {
    date,
    setDate,
    outputType,
    setOutputType,
  };
};
