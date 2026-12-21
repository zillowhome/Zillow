import { useState } from "react";
import { Link } from "react-router-dom";
import { DollarSign, HomeIcon, TrendingUp } from "lucide-react";
import Footer from "../components/Footer";

const steps = [
  {
    icon: HomeIcon,
    title: "1. Set the right price",
    text: "Look at what similar homes nearby sold for recently. Price near market value — homes priced right typically sell faster and closer to asking.",
  },
  {
    icon: TrendingUp,
    title: "2. Market it well",
    text: "Great photos and a complete description double your listing's appeal. Highlight recent upgrades, natural light, and outdoor space.",
  },
  {
    icon: DollarSign,
    title: "3. Negotiate and close",
    text: "Review offers on price, contingencies, and timeline together — the highest number isn't always the strongest offer.",
  },
];

export default function SellPage() {
  const [address, setAddress] = useState("");
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="min-h-[calc(100vh-4rem)]">
      <section className="bg-primary-700 py-16 text-white">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <h1 className="text-4xl font-extrabold">Selling your home?</h1>
          <p className="mx-auto mt-3 max-w-2xl text-primary-100">
            Get a sense of your home's value, prepare it for the market, and connect
            with an agent who knows your area.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSubmitted(true);
            }}
            className="mx-auto mt-8 flex max-w-lg flex-col gap-2 sm:flex-row"
          >
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Enter your home address"
              className="flex-1 rounded-full border border-transparent px-4 py-2.5 text-sm text-neutral-800 outline-none"
            />
            <button
              type="submit"
              className="rounded-full bg-white px-6 py-2.5 text-sm font-bold text-primary-700 transition hover:bg-primary-50"
            >
              Get started
            </button>
          </form>
          {submitted && (
            <p className="mt-3 text-sm font-semibold text-accent-400">
              Thanks! An agent covering your area will reach out shortly.
            </p>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <h2 className="text-2xl font-bold text-neutral-900">How selling works</h2>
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
          Not sure what your home is worth?{" "}
          <Link to="/contact" className="font-bold underline">
            Talk to us
          </Link>{" "}
          and we'll connect you with a local agent.
        </p>
      </section>
      <Footer />
    </div>
  );
}
