import { Link, useParams } from "react-router-dom";
import { ChevronRight, Mail, Phone, Star } from "lucide-react";
import Footer from "../components/Footer";
import { agentBySlug, agents } from "../lib/agents";

function initials(name: string): string {
  return name.split(" ").map((n) => n[0]).join("");
}

function AgentCard({ slug }: { slug: string }) {
  const agent = agentBySlug(slug)!;
  return (
    <Link
      to={`/agents/${agent.slug}`}
      className="rounded-2xl border border-neutral-200 bg-white p-6 transition hover:-translate-y-0.5 hover:shadow-lg"
    >
      <div className="flex items-center gap-4">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary-100 text-lg font-extrabold text-primary-700">
          {initials(agent.name)}
        </span>
        <div>
          <p className="font-bold text-neutral-900">{agent.name}</p>
          <p className="text-sm text-neutral-500">{agent.title}</p>
          <p className="mt-0.5 flex items-center gap-1 text-sm">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            <span className="font-semibold text-neutral-800">{agent.rating}</span>
            <span className="text-neutral-400">({agent.reviews} reviews)</span>
          </p>
        </div>
        <ChevronRight className="ml-auto h-5 w-5 text-neutral-300" />
      </div>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {agent.specialties.map((s) => (
          <span key={s} className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-semibold text-neutral-600">
            {s}
          </span>
        ))}
      </div>
      <p className="mt-4 text-sm text-neutral-500">
        {agent.city}, {agent.state} · {agent.salesLastYear} homes sold last year
      </p>
    </Link>
  );
}

export default function AgentsPage() {
  return (
    <div className="min-h-[calc(100vh-4rem)]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <h1 className="text-3xl font-extrabold text-neutral-900">Find an agent</h1>
        <p className="mt-1 max-w-2xl text-neutral-500">
          Work with a HomeSeek agent who knows your market. Every agent below is a
          fictional demo profile.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {agents.map((a) => (
            <AgentCard key={a.slug} slug={a.slug} />
          ))}
        </div>
      </div>
      <Footer />
    </div>
  );
}

export function AgentDetail() {
  return <AgentDetailInner />;
}

function AgentDetailInner() {
  const { slug } = useParams<{ slug: string }>();
  const agent = agentBySlug(slug);

  if (!agent) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-neutral-900">Agent not found</h1>
        <Link to="/agents" className="mt-4 inline-block rounded-full bg-primary-600 px-6 py-2.5 text-sm font-bold text-white">
          Browse all agents
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)]">
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <Link to="/agents" className="text-sm font-semibold text-neutral-500 transition hover:text-neutral-800">
          ← All agents
        </Link>

        <div className="mt-4 rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-primary-100 text-2xl font-extrabold text-primary-700">
              {initials(agent.name)}
            </span>
            <div>
              <h1 className="text-2xl font-extrabold text-neutral-900">{agent.name}</h1>
              <p className="text-neutral-500">{agent.title} · {agent.agency}</p>
              <p className="mt-1 flex items-center gap-1">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span className="font-semibold text-neutral-800">{agent.rating}</span>
                <span className="text-sm text-neutral-400">({agent.reviews} reviews)</span>
              </p>
            </div>
          </div>

          <p className="mt-6 leading-relaxed text-neutral-600">{agent.bio}</p>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: "Rating", value: agent.rating },
              { label: "Reviews", value: agent.reviews },
              { label: "Sales last year", value: agent.salesLastYear },
              { label: "Market", value: `${agent.city}, ${agent.state}` },
            ].map((stat) => (
              <div key={stat.label} className="rounded-xl bg-neutral-50 p-3 text-center">
                <p className="font-bold text-neutral-900">{stat.value}</p>
                <p className="text-xs text-neutral-500">{stat.label}</p>
              </div>
            ))}
          </div>

          <h2 className="mt-8 text-lg font-bold text-neutral-900">Specialties</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {agent.specialties.map((s) => (
              <span key={s} className="rounded-full bg-primary-50 px-3 py-1 text-sm font-semibold text-primary-700">
                {s}
              </span>
            ))}
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href={`tel:${agent.phone}`}
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-primary-600 py-3 text-sm font-bold text-white transition hover:bg-primary-700"
            >
              <Phone className="h-4 w-4" />
              {agent.phone}
            </a>
            <a
              href={`mailto:${agent.email}`}
              className="flex flex-1 items-center justify-center gap-2 rounded-full border border-neutral-300 py-3 text-sm font-bold text-neutral-700 transition hover:border-primary-400 hover:text-primary-700"
            >
              <Mail className="h-4 w-4" />
              Email {agent.name.split(" ")[0]}
            </a>
          </div>
          <p className="mt-4 text-xs text-neutral-400">
            Demo profile. Contact details are fictional and for display only.
          </p>
        </div>
      </div>
      <Footer />
    </div>
  );
}
