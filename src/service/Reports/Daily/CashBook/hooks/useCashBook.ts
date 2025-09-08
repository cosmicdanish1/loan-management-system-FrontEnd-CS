import { useState } from 'react';
import { UseCashBookReturnType } from '../interfaces';

export const useCashBook = (): UseCashBookReturnType => {
  const [finYear, setFinYear] = useState<string>('');
  const [date, setDate] = useState<string>('2025-08-23');
  const [outputType, setOutputType] = useState<'screen' | 'printer'>('screen');

  return {
    finYear,
    setFinYear,
    date,
    setDate,
    outputType,
    setOutputType,
  };
};
