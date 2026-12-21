import { Link } from "react-router-dom";
import { Building2, Heart, MapPin, ShieldCheck, Users } from "lucide-react";
import Footer from "../components/Footer";

export default function AboutPage() {
  return (
    <div className="min-h-[calc(100vh-4rem)]">
      <section className="bg-primary-700 py-16 text-white">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <h1 className="text-4xl font-extrabold">About HomeSeek</h1>
          <p className="mx-auto mt-3 max-w-2xl text-primary-100">
            We're building a simpler way to find, buy, and rent homes — with honest
            data, clear photos, and tools that answer your questions before you have
            to ask.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: MapPin, title: "Search everywhere", text: "Homes for sale and rent across major US metros, with maps and filters that actually work." },
            { icon: Heart, title: "Save what you love", text: "Keep a shortlist of homes and compare them side by side when it's decision time." },
            { icon: Users, title: "Agents who know", text: "Connect with agents who specialize in your market and your kind of home." },
            { icon: ShieldCheck, title: "Data you can trust", text: "Every listing here is clearly marked demo data until authorized listing feeds are connected." },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-2xl border border-neutral-200 bg-white p-6">
              <Icon className="h-6 w-6 text-primary-600" />
              <h3 className="mt-3 font-bold text-neutral-900">{title}</h3>
              <p className="mt-1 text-sm text-neutral-500">{text}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 rounded-2xl border border-neutral-200 bg-white p-8 text-center">
          <Building2 className="mx-auto h-8 w-8 text-primary-600" />
          <h2 className="mt-3 text-2xl font-bold text-neutral-900">
            Ready to start looking?
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-neutral-500">
            Browse homes for sale and rent across the country — no account required.
          </p>
          <Link
            to="/search"
            className="mt-5 inline-block rounded-full bg-primary-600 px-8 py-3 text-sm font-bold text-white transition hover:bg-primary-700"
          >
            Browse homes
          </Link>
        </div>
      </section>
      <Footer />
    </div>
  );
}
