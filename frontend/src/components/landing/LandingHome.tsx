'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { LandingAssistant } from '@/components/landing/LandingAssistant';
import { dashboardHref, loginThenDashboard } from '@/lib/dashboard-deep-link';

const PLACES = [
  { src: '/landing/train-station.jpg', title: 'Train Station' },
  { src: '/landing/abeokuta-olumo.jpg', title: 'Olumo Rock' },
  { src: '/landing/kuto-market.jpg', title: 'Kuto Market' },
  { src: '/landing/adire-mall.jpg', title: 'Adire Mall' },
];

const steps = [
  { n: 1, title: 'Register', text: 'One account for hire or supply.' },
  { n: 2, title: 'Browse & book', text: 'Verified listings with real photos.' },
  { n: 3, title: 'Pay & track', text: 'Paystack escrow and live tracking.' },
];

export function LandingHome() {
  const { user } = useAuth();
  const router = useRouter();
  const [q, setQ] = useState('');

  function goMarket(dest: 'tasks' | 'marketplace', query?: string) {
    const href = dashboardHref({ view: dest, q: query });
    if (user) router.push(href);
    else router.push(loginThenDashboard(href));
  }

  function onSearch(e: FormEvent) {
    e.preventDefault();
    const hay = q.trim();
    goMarket(hay.toLowerCase().includes('cement') || hay.includes('granite') ? 'marketplace' : 'tasks', hay);
  }

  return (
    <>
      <section className="bg-gradient-to-br from-[#0AA516] via-[#087a12] to-[#15492D] text-white">
        <div className="container-page py-14 sm:py-20">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-white/80">OGUN NICE</p>
          <h1 className="mt-3 max-w-2xl text-3xl font-extrabold leading-tight sm:text-5xl">
            Rent equipment. Source materials. One dashboard.
          </h1>
          <form onSubmit={onSearch} className="mt-8 flex max-w-xl flex-col gap-2 sm:flex-row">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search excavator, cement, forklift…"
              className="h-12 flex-1 rounded-full border-0 px-5 text-[15px] text-slate-900 outline-none"
            />
            <button type="submit" className="btn h-12 rounded-full bg-[#F8BB86] px-6 font-semibold text-[#15492D]">
              Search marketplace
            </button>
          </form>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button type="button" onClick={() => goMarket('tasks')} className="btn bg-white text-[#15492D] hover:bg-white/90">
              Find equipment
            </button>
            <button
              type="button"
              onClick={() => goMarket('marketplace')}
              className="btn border border-white/40 bg-transparent text-white hover:bg-white/10"
            >
              Source materials
            </button>
            {user ? (
              <Link href="/dashboard" className="btn border border-white/40 bg-white/10 text-white">
                Open dashboard
              </Link>
            ) : (
              <Link href="/login" className="btn border border-white/40 bg-white/10 text-white">
                Sign in
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="container-page mt-8">
        <PlaceGrid />
      </section>

      <LandingAssistant />

      <section className="container-page mt-14">
        <h2 className="text-xl font-bold text-slate-900">How it works</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {steps.map((s) => (
            <div key={s.n} className="rounded-xl bg-slate-50 p-5">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-[#0AA516] text-sm font-bold text-white">
                {s.n}
              </span>
              <h3 className="mt-3 font-semibold text-slate-900">{s.title}</h3>
              <p className="mt-1 text-sm text-slate-600">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page mt-14 pb-8">
        <div className="rounded-2xl bg-[#15492D]/5 p-8 text-center">
          <h2 className="text-xl font-bold text-[#15492D]">List equipment or supply materials?</h2>
          <Link href="/register" className="btn-primary mt-4 inline-flex bg-[#0AA516]">
            Register your business
          </Link>
        </div>
      </section>
    </>
  );
}

function PlaceGrid() {
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {PLACES.map((p) => (
        <li key={p.title} className="relative aspect-[4/3] overflow-hidden rounded-2xl">
          <Image src={p.src} alt={p.title} fill className="object-cover" sizes="(max-width:768px) 50vw, 25vw" />
          <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-3 py-2 text-sm font-semibold text-white">
            {p.title}
          </span>
        </li>
      ))}
    </ul>
  );
}