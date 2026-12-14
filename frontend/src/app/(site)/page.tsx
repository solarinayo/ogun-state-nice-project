import Link from 'next/link';
import { CLUSTER_VERTICALS } from '@/lib/cluster-verticals';

const steps = [
  { n: 1, title: 'Register your business', text: 'Create one account and choose whether you rent out equipment, supply materials, or both.' },
  { n: 2, title: 'List or search', text: 'Owners and suppliers publish listings. Buyers search, filter and compare.' },
  { n: 3, title: 'Request and track', text: 'Pay with Paystack escrow, then follow every step from hire to delivery in your dashboard.' },
];

function VerticalCards() {
  return (
    <section className="container-page mt-14">
      <h2 className="text-xl font-bold text-slate-900">Ogun cluster verticals</h2>
      <p className="mt-2 max-w-2xl text-sm text-slate-600">
        Construction-first marketplace demo — heavy plant, small site tools, industrial materials, and manufacturing
        technology.
      </p>
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        {CLUSTER_VERTICALS.map((v) => (
          <div key={v.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-lg font-bold text-brand-900">{v.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{v.tagline}</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {v.categories.map((c) => (
                <li
                  key={c}
                  className="rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-800"
                >
                  {c}
                </li>
              ))}
            </ul>
            <Link
              href={v.id === 'industrial_materials' ? '/materials' : '/equipment'}
              className="mt-5 inline-block text-sm font-semibold text-brand-700 hover:underline"
            >
              Browse {v.id === 'industrial_materials' ? 'materials' : 'equipment'}
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <>
      <section className="bg-gradient-to-br from-brand-700 via-brand-800 to-brand-900 text-white">
        <div className="container-page py-16 sm:py-24">
          <p className="text-sm font-bold uppercase tracking-[0.14em] text-ogun-warm">OGUN NICE</p>
          <h1 className="mt-3 max-w-2xl text-3xl font-extrabold leading-tight sm:text-5xl">
            Rent equipment. Source raw materials. One platform.
          </h1>
          <p className="mt-4 max-w-xl text-brand-100">
            Connect with verified equipment owners and material suppliers in the Ogun cluster — construction sites,
            industrial supply, and manufacturing partners.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/equipment" className="btn bg-white text-brand-900 hover:bg-brand-50">
              Find Equipment
            </Link>
            <Link href="/materials" className="btn bg-ogun-warm text-brand-900 hover:brightness-95">
              Source Raw Materials
            </Link>
          </div>
        </div>
      </section>

      <VerticalCards />

      <section className="container-page mt-14">
        <h2 className="text-xl font-bold text-slate-900">How it works</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {steps.map((s) => (
            <div key={s.n} className="rounded-xl bg-slate-50 p-5">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-600 text-sm font-bold text-white">
                {s.n}
              </span>
              <h3 className="mt-3 font-semibold text-slate-900">{s.title}</h3>
              <p className="mt-1 text-sm text-slate-600">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page mt-14">
        <div className="rounded-2xl bg-brand-50 p-8 text-center">
          <h2 className="text-xl font-bold text-brand-900">Own equipment or supply materials?</h2>
          <p className="mt-1 text-slate-600">Register your business and start receiving requests.</p>
          <Link href="/register" className="btn-primary mt-4">
            Register your business
          </Link>
        </div>
      </section>
    </>
  );
}