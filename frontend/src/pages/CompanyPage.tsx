import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Briefcase,
  Calendar,
  CheckCircle2,
  Download,
  FileText,
  Mail,
  Megaphone,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { API_BASE, apiFetch } from '../lib/api';

interface ContentItem {
  id: number;
  type: 'BLOG' | 'RESEARCH' | 'SPOTLIGHT' | 'EVENT' | 'ANNOUNCEMENT' | 'CAREER';
  category: string;
  title: string;
  subtitleOrRole: string;
  author: string;
  abstractOrBody: string;
  referencesText?: string;
  publishedDate: string;
  imageUrl?: string;
  permissionGranted: boolean;
  extraMeta?: string;
}

export default function CompanyPage() {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [blogCategory, setBlogCategory] = useState<string>('ALL');
  const [spotlightCategory, setSpotlightCategory] = useState<string>('ALL');
  const [activeBlog, setActiveBlog] = useState<ContentItem | null>(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterMsg, setNewsletterMsg] = useState('');
  const [rsvpIds, setRsvpIds] = useState<number[]>([]);

  useEffect(() => {
    apiFetch<ContentItem[]>('/company/content').then(setItems);
  }, []);

  const blogs = useMemo(
    () =>
      items
        .filter((i) => i.type === 'BLOG')
        .filter((i) => blogCategory === 'ALL' || i.category === blogCategory),
    [items, blogCategory]
  );

  const research = useMemo(() => items.filter((i) => i.type === 'RESEARCH'), [items]);

  const spotlights = useMemo(
    () =>
      items
        .filter((i) => i.type === 'SPOTLIGHT')
        .filter((i) => spotlightCategory === 'ALL' || i.category === spotlightCategory),
    [items, spotlightCategory]
  );

  const events = useMemo(() => items.filter((i) => i.type === 'EVENT'), [items]);
  const announcements = useMemo(() => items.filter((i) => i.type === 'ANNOUNCEMENT'), [items]);
  const careers = useMemo(() => items.filter((i) => i.type === 'CAREER'), [items]);

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch<{ ok: boolean; message: string }>('/company/newsletter', {
      method: 'POST',
      body: JSON.stringify({ email: newsletterEmail }),
    });
    setNewsletterMsg(res.message);
    if (res.ok) setNewsletterEmail('');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-16">
      {/* Header */}
      <div className="border-b border-slate-200 pb-6">
        <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
          Internow Company Hub
        </span>
        <h1 className="mt-1 font-display text-3xl font-bold text-slate-900 sm:text-4xl">
          Stories, Research, Spotlights &amp; Community
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Career guidance, empirical hiring research, consented community spotlights, upcoming webinars, and open roles at Internow.
        </p>
      </div>

      {/* 1. BLOGS */}
      <section>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-indigo-600" />
            <h2 className="font-display text-2xl font-bold text-slate-900">Blogs</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {['ALL', 'Career Tips', 'Internship Stories', 'Product Updates'].map((cat) => (
              <button
                key={cat}
                onClick={() => setBlogCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  blogCategory === cat
                    ? 'bg-indigo-600 text-white'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {cat === 'ALL' ? 'All Categories' : cat}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {blogs.map((b) => (
            <article
              key={b.id}
              onClick={() => setActiveBlog(b)}
              className="group cursor-pointer overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:border-indigo-200 hover:shadow-md"
            >
              {b.imageUrl && (
                <img src={b.imageUrl} alt={b.title} className="h-44 w-full object-cover transition group-hover:scale-[1.02]" />
              )}
              <div className="p-5">
                <div className="flex items-center justify-between text-xs">
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 font-semibold text-indigo-700">
                    {b.category}
                  </span>
                  <span className="text-slate-400">{b.publishedDate}</span>
                </div>
                <h3 className="mt-3 font-display text-lg font-bold text-slate-900 group-hover:text-indigo-600">
                  {b.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600">
                  {b.abstractOrBody}
                </p>
                <div className="mt-4 text-xs font-medium text-slate-500">
                  By {b.author} • {b.extraMeta}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 2. RESEARCH ARTICLES */}
      <section id="research" className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xs">
        <div className="flex items-center gap-2.5">
          <FileText className="h-5 w-5 text-indigo-600" />
          <h2 className="font-display text-2xl font-bold text-slate-900">Research Articles</h2>
        </div>
        <p className="mt-1 text-sm text-slate-600">
          Original data studies and whitepapers on verified early-career hiring.
        </p>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {research.map((r) => (
            <div key={r.id} className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/50 p-6">
              <div>
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-semibold text-indigo-600">{r.subtitleOrRole}</span>
                  <span>{r.publishedDate}</span>
                </div>
                <h3 className="mt-2 font-display text-lg font-bold text-slate-900">{r.title}</h3>
                <p className="mt-1 text-xs font-medium text-slate-700">Author: {r.author}</p>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">{r.abstractOrBody}</p>
                {r.referencesText && (
                  <div className="mt-4 rounded-xl border border-slate-200 bg-white p-3 text-[11px] text-slate-500">
                    <div className="font-semibold text-slate-700">References</div>
                    <pre className="mt-1 whitespace-pre-wrap font-sans">{r.referencesText}</pre>
                  </div>
                )}
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-slate-200/70 pt-4">
                <span className="text-xs text-slate-500">{r.extraMeta}</span>
                <a
                  href={`${API_BASE}/company/research/${r.id}/pdf`}
                  download
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download PDF
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. SPOTLIGHT */}
      <section id="spotlight">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-amber-500" />
              <h2 className="font-display text-2xl font-bold text-slate-900">Community Spotlight</h2>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Standout students, mentors, and industry leaders—published strictly with their explicit permission.
            </p>
          </div>
          <div className="flex gap-2">
            {['ALL', 'Student', 'Mentor', 'Industry'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSpotlightCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  spotlightCategory === cat
                    ? 'bg-slate-900 text-white'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {cat === 'ALL' ? 'All' : cat}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {spotlights.map((sp) => (
            <div key={sp.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex items-center gap-3">
                <img
                  src={sp.imageUrl || 'https://api.dicebear.com/9.x/notionists/svg?seed=Spotlight'}
                  alt={sp.title}
                  className="h-12 w-12 rounded-full border border-slate-200 bg-slate-50"
                />
                <div>
                  <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-700">
                    {sp.category}
                  </span>
                  <h3 className="mt-0.5 font-display text-base font-bold text-slate-900">{sp.title}</h3>
                  <p className="text-xs text-slate-500">{sp.subtitleOrRole}</p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-slate-700">{sp.abstractOrBody}</p>
              <div className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700">
                <ShieldCheck className="h-3.5 w-3.5" />
                {sp.extraMeta || 'Featured with explicit consent'}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. EVENTS, ANNOUNCEMENTS, CAREERS & NEWSLETTER */}
      <section id="more" className="grid gap-8 lg:grid-cols-3">
        {/* Events & Webinars */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Calendar className="h-4 w-4 text-indigo-600" />
            Events &amp; Webinars
          </div>
          <div className="mt-4 space-y-4">
            {events.map((ev) => (
              <div key={ev.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                <div className="text-[11px] font-semibold text-indigo-600">{ev.subtitleOrRole}</div>
                <h4 className="mt-1 text-sm font-bold text-slate-900">{ev.title}</h4>
                <p className="mt-1 text-xs text-slate-600">{ev.abstractOrBody}</p>
                <button
                  onClick={() => setRsvpIds((prev) => (prev.includes(ev.id) ? prev : [...prev, ev.id]))}
                  className={`mt-3 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    rsvpIds.includes(ev.id)
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-indigo-600 text-white hover:bg-indigo-700'
                  }`}
                >
                  {rsvpIds.includes(ev.id) ? 'RSVP Confirmed ✓' : 'RSVP Free'}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Announcements & Careers */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-6">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Megaphone className="h-4 w-4 text-emerald-600" />
              Announcements
            </div>
            <div className="mt-3 space-y-3">
              {announcements.map((an) => (
                <div key={an.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                  <h4 className="text-xs font-bold text-slate-900">{an.title}</h4>
                  <p className="mt-1 text-xs text-slate-600">{an.abstractOrBody}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-100 pt-5">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Briefcase className="h-4 w-4 text-indigo-600" />
              Careers at Internow
            </div>
            <div className="mt-3 space-y-3">
              {careers.map((cr) => (
                <div key={cr.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                  <h4 className="text-xs font-bold text-slate-900">{cr.title}</h4>
                  <p className="text-[11px] font-medium text-indigo-600">{cr.subtitleOrRole} • {cr.extraMeta}</p>
                  <p className="mt-1 text-xs text-slate-600">{cr.abstractOrBody}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Newsletter */}
        <div className="flex flex-col justify-between rounded-2xl bg-slate-900 p-6 text-white shadow-md">
          <div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
              <Mail className="h-5 w-5 text-indigo-300" />
            </div>
            <h3 className="mt-4 font-display text-xl font-bold">Internow Weekly</h3>
            <p className="mt-2 text-sm text-slate-300">
              Get curated verified internship drops, new research papers, and upcoming engineering webinars delivered every Monday.
            </p>
          </div>
          <form onSubmit={handleNewsletter} className="mt-6 space-y-3">
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="you@university.edu"
              className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-indigo-400 focus:outline-none"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 cursor-pointer"
            >
              Subscribe to Newsletter
            </button>
            {newsletterMsg && (
              <p className="inline-flex items-center gap-1.5 text-xs text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {newsletterMsg}
              </p>
            )}
          </form>
        </div>
      </section>

      {/* Blog Reader Modal */}
      {activeBlog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                  {activeBlog.category}
                </span>
                <h2 className="mt-2 font-display text-2xl font-bold text-slate-900">{activeBlog.title}</h2>
                <p className="mt-1 text-xs text-slate-500">
                  By {activeBlog.author} • {activeBlog.publishedDate}
                </p>
              </div>
              <button onClick={() => setActiveBlog(null)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            {activeBlog.imageUrl && (
              <img src={activeBlog.imageUrl} alt={activeBlog.title} className="mt-4 h-56 w-full rounded-xl object-cover" />
            )}
            <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {activeBlog.abstractOrBody}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
