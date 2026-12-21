import { useMemo, useState } from "react";
import { calcMortgage, usd } from "../lib/mortgage";

export default function MortgageCalculator({ defaultPrice = 500000 }: { defaultPrice?: number }) {
  const [price, setPrice] = useState(defaultPrice);
  const [downPct, setDownPct] = useState(20);
  const [rate, setRate] = useState(6.5);
  const [years, setYears] = useState(30);
  const [taxRate, setTaxRate] = useState(1.1);
  const [insurance, setInsurance] = useState(1800);
  const [hoa, setHoa] = useState(0);

  const result = useMemo(
    () =>
      calcMortgage({
        price,
        downPaymentPct: downPct,
        interestRate: rate,
        years,
        taxRatePct: taxRate,
        insuranceYearly: insurance,
        hoaMonthly: hoa,
      }),
    [price, downPct, rate, years, taxRate, insurance, hoa]
  );

  const fields: {
    label: string;
    value: number;
    set: (v: number) => void;
    min: number;
    max: number;
    step: number;
    format: (v: number) => string;
  }[] = [
    { label: "Home price", value: price, set: setPrice, min: 50000, max: 3000000, step: 5000, format: (v) => usd(v) },
    { label: "Down payment", value: downPct, set: setDownPct, min: 0, max: 50, step: 1, format: (v) => `${v}% (${usd((price * v) / 100)})` },
    { label: "Interest rate", value: rate, set: setRate, min: 1, max: 12, step: 0.1, format: (v) => `${v.toFixed(1)}%` },
    { label: "Loan term", value: years, set: setYears, min: 10, max: 30, step: 5, format: (v) => `${v} years` },
    { label: "Property tax rate", value: taxRate, set: setTaxRate, min: 0, max: 3, step: 0.05, format: (v) => `${v.toFixed(2)}%/yr` },
    { label: "Home insurance", value: insurance, set: setInsurance, min: 0, max: 6000, step: 100, format: (v) => `${usd(v)}/yr` },
    { label: "HOA fees", value: hoa, set: setHoa, min: 0, max: 1000, step: 10, format: (v) => `${usd(v)}/mo` },
  ];

  const segments = [
    { label: "Principal & interest", value: result.monthlyPrincipalInterest, color: "bg-primary-600" },
    { label: "Property tax", value: result.monthlyTax, color: "bg-primary-400" },
    { label: "Insurance", value: result.monthlyInsurance, color: "bg-primary-300" },
    { label: "HOA", value: result.monthlyHoa, color: "bg-accent-400" },
  ].filter((s) => s.value > 0);

  return (
    <div className="grid gap-8 lg:grid-cols-5">
      <div className="space-y-5 lg:col-span-3">
        {fields.map(({ label, value, set, min, max, step, format }) => (
          <div key={label}>
            <div className="mb-1.5 flex items-baseline justify-between">
              <label className="text-sm font-semibold text-neutral-700">{label}</label>
              <span className="rounded-lg bg-neutral-100 px-2.5 py-0.5 text-sm font-bold text-neutral-800">
                {format(value)}
              </span>
            </div>
            <input
              type="range"
              min={min}
              max={max}
              step={step}
              value={value}
              onChange={(e) => set(Number(e.target.value))}
              className="w-full"
              aria-label={label}
            />
          </div>
        ))}
      </div>

      <div className="lg:col-span-2">
        <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold text-neutral-500">Estimated monthly payment</p>
          <p className="mt-1 text-4xl font-extrabold text-primary-700">
            {usd(result.monthlyTotal)}
          </p>
          <div className="mt-5 flex h-3 overflow-hidden rounded-full">
            {segments.map((s) => (
              <div key={s.label} className={s.color} style={{ width: `${(s.value / result.monthlyTotal) * 100}%` }} />
            ))}
          </div>
          <ul className="mt-5 space-y-2.5 text-sm">
            {segments.map((s) => (
              <li key={s.label} className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-neutral-600">
                  <span className={`h-2.5 w-2.5 rounded-full ${s.color}`} />
                  {s.label}
                </span>
                <span className="font-bold text-neutral-800">{usd(s.value)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 border-t border-neutral-200 pt-4 text-sm text-neutral-600">
            <p className="flex justify-between">
              <span>Loan amount</span>
              <span className="font-semibold">{usd(result.principal)}</span>
            </p>
            <p className="mt-1 flex justify-between">
              <span>Down payment</span>
              <span className="font-semibold">{usd(result.downPayment)}</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
