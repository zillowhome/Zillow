export interface MortgageInputs {
  price: number;
  downPaymentPct: number;
  interestRate: number;
  years: number;
  taxRatePct: number;
  insuranceYearly: number;
  hoaMonthly: number;
}

export interface MortgageBreakdown {
  principal: number;
  downPayment: number;
  monthlyPrincipalInterest: number;
  monthlyTax: number;
  monthlyInsurance: number;
  monthlyHoa: number;
  monthlyTotal: number;
}

export function calcMortgage(inputs: MortgageInputs): MortgageBreakdown {
  const { price, downPaymentPct, interestRate, years, taxRatePct, insuranceYearly, hoaMonthly } =
    inputs;
  const downPayment = (price * downPaymentPct) / 100;
  const principal = price - downPayment;
  const r = interestRate / 100 / 12;
  const n = years * 12;

  const monthlyPrincipalInterest =
    r === 0 ? principal / n : (principal * r) / (1 - Math.pow(1 + r, -n));

  const monthlyTax = (price * (taxRatePct / 100)) / 12;
  const monthlyInsurance = insuranceYearly / 12;

  return {
    principal,
    downPayment,
    monthlyPrincipalInterest,
    monthlyTax,
    monthlyInsurance,
    monthlyHoa: hoaMonthly,
    monthlyTotal: monthlyPrincipalInterest + monthlyTax + monthlyInsurance + hoaMonthly,
  };
}

export function usd(value: number): string {
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
}
