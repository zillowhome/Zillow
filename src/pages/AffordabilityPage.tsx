import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { calcMortgage, usd } from "../lib/mortgage";
import Footer from "../components/Footer";

export default function AffordabilityPage() {
  const [income, setIncome] = useState(95000);
  const [monthlyDebt, setMonthlyDebt] = useState(600);
  const [downPct, setDownPct] = useState(20);
  const [rate, setRate] = useState(6.5);
  const [years, setYears] = useState(30);

  // 36% back-end DTI cap minus existing debt leaves room for total housing payment
  const maxTotalMonthly = Math.max((income / 12) * 0.36 - monthlyDebt, 0);

  const maxPrice = useMemo(() => {
    const r = rate / 100 / 12;
    const n = years * 12;
    // reserve ~2.5% of price per year for tax+insurance: payment = P&I + price*0.025/12
    const piFactor = r === 0 ? 1 / n : r / (1 - Math.pow(1 + r, -n));
    const factor = piFactor + 0.025 / 12;
    const priceByPayment = maxTotalMonthly / factor;
    return Math.round(priceByPayment / 1000) * 1000;
  }, [rate, years, maxTotalMonthly]);

  const sample = calcMortgage({
    price: maxPrice,
    downPaymentPct: downPct,
    interestRate: rate,
    years,
    taxRatePct: 1.1,
    insuranceYearly: 1800,
    hoaMonthly: 0,
  });

  const fields: {
    label: string;
    value: number;
    set: (v: number) => void;
    min: number;
    max: number;
    step: number;
    format: (v: number) => string;
  }[] = [
    { label: "Annual income", value: income, set: setIncome, min: 20000, max: 500000, step: 5000, format: (v) => usd(v) },
    { label: "Monthly debt payments", value: monthlyDebt, set: setMonthlyDebt, min: 0, max: 5000, step: 50, format: (v) => `${usd(v)}/mo` },
    { label: "Down payment", value: downPct, set: setDownPct, min: 0, max: 50, step: 1, format: (v) => `${v}%` },
    { label: "Interest rate", value: rate, set: setRate, min: 1, max: 12, step: 0.1, format: (v) => `${v.toFixed(1)}%` },
    { label: "Loan term", value: years, set: setYears, min: 10, max: 30, step: 5, format: (v) => `${v} years` },
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <h1 className="text-3xl font-extrabold text-neutral-900">Affordability calculator</h1>
        <p className="mt-1 max-w-2xl text-neutral-500">
          See roughly how much house you can afford based on your income, debts, and loan
          assumptions. This uses a common 36% debt-to-income guideline — it's a starting
          point, not a lending decision.
        </p>

        <div className="mt-8 grid gap-8 lg:grid-cols-5">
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
            <div className="rounded-2xl bg-primary-700 p-6 text-white shadow-sm">
              <p className="text-sm font-semibold text-primary-100">
                You may be able to afford a home around
              </p>
              <p className="mt-1 text-4xl font-extrabold">{usd(maxPrice)}</p>
              <div className="mt-5 space-y-2 border-t border-primary-500/40 pt-4 text-sm">
                <p className="flex justify-between">
                  <span className="text-primary-100">Max monthly payment</span>
                  <span className="font-bold">{usd(maxTotalMonthly)}</span>
                </p>
                <p className="flex justify-between">
                  <span className="text-primary-100">Down payment ({downPct}%)</span>
                  <span className="font-bold">{usd(sample.downPayment)}</span>
                </p>
                <p className="flex justify-between">
                  <span className="text-primary-100">Loan amount</span>
                  <span className="font-bold">{usd(sample.principal)}</span>
                </p>
              </div>
              <Link
                to="/search"
                className="mt-6 block rounded-full bg-white py-2.5 text-center text-sm font-bold text-primary-700 transition hover:bg-primary-50"
              >
                Browse homes in this range
              </Link>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
