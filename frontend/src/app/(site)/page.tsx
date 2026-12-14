import Link from 'next/link';

// Placeholder content. Replace with real categories from the API once B3/B6 are merged.
const equipmentCategories = ['Excavators', 'Bulldozers', 'Cranes', 'Concrete Mixers', 'Generators', 'Tippers and Trucks'];
const materialCategories = ['Cement', 'Sand and Granite', 'Iron Rods and Steel', 'Roofing Sheets', 'Blocks and Bricks', 'Timber'];

const steps = [
  { n: 1, title: 'Register your business', text: 'Create one account and choose whether you rent out equipment, supply materials, or both.' },
  { n: 2, title: 'List or search', text: 'Owners and suppliers publish listings. Buyers search, filter and compare.' },
  { n: 3, title: 'Request and track', text: 'Request a booking or a quotation, get a response, and track every step in your dashboard.' },
];

function CategoryGrid({ title, items, href }: { title: string; items: string[]; href: string }) {
  return (
    <section className="container-page mt-14">
      <div className="flex items-end justify-between">
        <h2 className="text-xl font-bold text-slate-900">{title}</h2>
        <Link href={href} className="text-sm font-semibold text-brand-700 hover:underline">View all</Link>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {items.map((item) => (
          <Link
            key={item}
            href={href}
            className="rounded-xl border border-slate-200 p-4 text-sm font-medium hover:border-brand-500 hover:bg-brand-50"
          >
            {item}
          </Link>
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
            Connect with verified equipment owners and material suppliers in the Ogun cluster, with one login.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/equipment" className="btn bg-white text-brand-900 hover:bg-brand-50">Find Equipment</Link>
            <Link href="/materials" className="btn bg-ogun-warm text-brand-900 hover:brightness-95">Source Raw Materials</Link>
          </div>
        </div>
      </section>

      <CategoryGrid title="Equipment categories" items={equipmentCategories} href="/equipment" />
      <CategoryGrid title="Raw material categories" items={materialCategories} href="/materials" />

      <section className="container-page mt-14">
        <h2 className="text-xl font-bold text-slate-900">How it works</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {steps.map((s) => (
            <div key={s.n} className="rounded-xl bg-slate-50 p-5">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-600 text-sm font-bold text-white">{s.n}</span>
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
          <Link href="/register" className="btn-primary mt-4">Register your business</Link>
        </div>
      </section>
    </>
  );
}