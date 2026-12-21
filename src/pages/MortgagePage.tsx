import { Link } from "react-router-dom";
import { Calculator, HandCoins, ShieldCheck } from "lucide-react";
import MortgageCalculator from "../components/MortgageCalculator";
import Footer from "../components/Footer";

const steps = [
  {
    icon: Calculator,
    title: "1. Estimate your budget",
    text: "Use the calculator to find a monthly payment that fits your income, including taxes, insurance, and HOA fees.",
  },
  {
    icon: HandCoins,
    title: "2. Get pre-approved",
    text: "A lender reviews your income and credit to tell you exactly how much they'll lend. Offers backed by pre-approval carry more weight.",
  },
  {
    icon: ShieldCheck,
    title: "3. Lock your rate",
    text: "Once you're under contract, you can lock your interest rate so market changes don't affect your payment before closing.",
  },
];

export default function MortgagePage() {
  return (
    <div className="min-h-[calc(100vh-4rem)]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <h1 className="text-3xl font-extrabold text-neutral-900">Mortgage calculator</h1>
        <p className="mt-1 max-w-2xl text-neutral-500">
          Adjust the sliders to see how price, down payment, rate, and fees change your
          estimated monthly payment. These are estimates only — talk to a lender for exact numbers.
        </p>

        <div className="mt-8 rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
          <MortgageCalculator />
        </div>

        <h2 className="mt-14 text-2xl font-bold text-neutral-900">How getting a mortgage works</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {steps.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-2xl border border-neutral-200 bg-white p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-50">
                <Icon className="h-5 w-5 text-primary-600" />
              </span>
              <h3 className="mt-3 font-bold text-neutral-900">{title}</h3>
              <p className="mt-1 text-sm text-neutral-500">{text}</p>
            </div>
          ))}
        </div>

        <p className="mt-10 rounded-xl bg-primary-50 p-4 text-sm text-primary-800">
          Want to know what you can comfortably afford instead?{" "}
          <Link to="/affordability" className="font-bold underline">
            Try the affordability calculator
          </Link>
          .
        </p>
      </div>
      <Footer />
    </div>
  );
}
