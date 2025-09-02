import { useState } from "react";
import type { DemandPrintOrderRow } from "../interface/DemandPrintOrder";

export const useDemandPrintOrder = () => {
  const [rows, setRows] = useState<DemandPrintOrderRow[]>([
    {
      headCode: "A1002",
      headType: "RLN",
      inttType: "N",
      description: "Regular Loan Account",
      mapColName: "RLN_installment_amo",
      printOrder: 1,
    },
    {
      headCode: "I1002",
      headType: "OTH",
      inttType: "N",
      description: "INTT FROM MEMBER",
      mapColName: "RLN_interest",
      printOrder: 2,
    },
    {
      headCode: "A1047",
      headType: "ALN",
      inttType: "N",
      description: "EMERGENCY LOAN",
      mapColName: "ALN_installment_amo",
      printOrder: 3,
    },
    {
      headCode: "L1004",
      headType: "CD",
      inttType: "N",
      description: "FIXED DEPOSIT",
      mapColName: "CD_Amount",
      printOrder: 4,
    },
    {
      headCode: "L1002",
      headType: "MD",
      inttType: "N",
      description: "FAMILY RELIEF SEHCEM",
      mapColName: "MD_Amount",
      printOrder: 5,
    },
    {
      headCode: "L1045",
      headType: "MD1",
      inttType: "N",
      description: "FAMILY RELIEF SCHEME",
      mapColName: "MD1_AMOUNT",
      printOrder: 6,
    },
  ]);

  return { rows, setRows };
};
