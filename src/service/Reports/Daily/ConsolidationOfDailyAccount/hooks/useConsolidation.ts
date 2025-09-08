import { useState } from 'react';
import { UseConsolidationReturnType } from '../interfaces/index';

export const useConsolidation = (): UseConsolidationReturnType => {
  const [date, setDate] = useState<string>('2025-08-23');
  const [outputType, setOutputType] = useState<'screen' | 'printer'>('screen');

  return {
    date,
    setDate,
    outputType,
    setOutputType,
  };
};
