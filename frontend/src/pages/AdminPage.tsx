import { useEffect, useState } from 'react';
import { Award, BadgeCheck, Briefcase, Building2, CheckCircle2, FileText, ShieldCheck, XCircle } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useAuth } from '../context/AuthContext';

interface AdminOverview {
  clients: {
    userId: number;
    companyName: string;
    industry: string;
    website: string;
    location: string;
    verificationStatus: string;
    registrationDocUrl: string;
    contactName: string;
    contactEmail: string;
  }[];
  postings: {
    id: number;
    companyName: string;
    title: string;
    stipend: string;
    workMode: string;
    status: string;
  }[];
  certificates: {
    id: number;
    studentName: string;
    name: string;
    issuer: string;
    issueDate: string;
    fileOrVerifyUrl: string;
    verificationStatus: string;
  }[];
  contentItems: {
    id: number;
    type: string;
    category: string;
    title: string;
    author: string;
    permissionGranted: boolean;
    status: string;
  }[];
}

export default function AdminPage() {
  const { user, openAuthModal, refreshNotifications } = useAuth();
  const [data, setData] = useState<AdminOverview | null>(null);
  const [tab, setTab] = useState<'clients' | 'postings' | 'certificates' | 'content'>('clients');
  const [toast, setToast] = useState('');

  const showToast = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(''), 3000);
  };

  const load = async () => {
    if (!user || user.role !== 'ADMIN') return;
    const res = await apiFetch<AdminOverview>('/admin/overview');
    setData(res);
  };

  useEffect(() => {
    load();
  }, [user]);

  if (!user || user.role !== 'ADMIN') {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <div className="rounded-3xl border border-slate-200 bg-white p-12 shadow-sm">
          <ShieldCheck className="mx-auto h-12 w-12 text-indigo-600" />
          <h1 className="mt-4 font-display text-3xl font-bold text-slate-900">Admin Trust &amp; Moderation</h1>
          <p className="mt-2 text-sm text-slate-600">
            Sign in with an Admin account to verify clients, approve postings, check certificates, and moderate content.
          </p>
          <button
            onClick={() => openAuthModal('login')}
            className="mt-6 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 cursor-pointer"
          >
            Sign in (Use Demo Admin)
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-lg">
          {toast}
        </div>
      )}

      <div className="border-b border-slate-200 pb-6">
        <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
          Trust &amp; Safety Operations
        </span>
        <h1 className="mt-1 font-display text-3xl font-bold text-slate-900">Admin Moderation Panel</h1>
        <p className="mt-1 text-sm text-slate-600">
          Verify companies, approve postings to prevent scams, validate student certificates, and moderate community content.
        </p>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {[
          { id: 'clients', label: `Clients (${data?.clients.length || 0})`, icon: Building2 },
          { id: 'postings', label: `Postings (${data?.postings.length || 0})`, icon: Briefcase },
          { id: 'certificates', label: `Certificates (${data?.certificates.length || 0})`, icon: Award },
          { id: 'content', label: `Company Content (${data?.contentItems.length || 0})`, icon: FileText },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as typeof tab)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition cursor-pointer ${
              tab === t.id
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            <t.icon className="h-4 w-4" />
            {t.label}
          </button>
        ))}
      </div>

      {data && (
        <div className="mt-6 space-y-4">
          {tab === 'clients' &&
            data.clients.map((c) => (
              <div key={c.userId} className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-base font-bold text-slate-900">{c.companyName}</h3>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        c.verificationStatus === 'VERIFIED'
                          ? 'bg-emerald-50 text-emerald-700'
                          : c.verificationStatus === 'REJECTED'
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {c.verificationStatus}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    {c.industry} • {c.location} • Contact: {c.contactName} ({c.contactEmail})
                  </p>
                  {c.website && (
                    <a href={c.website} target="_blank" rel="noreferrer" className="mt-1 inline-block text-xs text-indigo-600 underline">
                      {c.website}
                    </a>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={async () => {
                      await apiFetch(`/admin/clients/${c.userId}/verify`, {
                        method: 'PATCH',
                        body: JSON.stringify({ status: 'VERIFIED' }),
                      });
                      await Promise.all([load(), refreshNotifications()]);
                      showToast(`${c.companyName} verified!`);
                    }}
                    className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Verify
                  </button>
                  <button
                    onClick={async () => {
                      await apiFetch(`/admin/clients/${c.userId}/verify`, {
                        method: 'PATCH',
                        body: JSON.stringify({ status: 'REJECTED' }),
                      });
                      await load();
                      showToast(`${c.companyName} rejected.`);
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border border-rose-200 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer"
                  >
                    <XCircle className="h-3.5 w-3.5" /> Reject
                  </button>
                </div>
              </div>
            ))}

          {tab === 'postings' &&
            data.postings.map((p) => (
              <div key={p.id} className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-base font-bold text-slate-900">{p.title}</h3>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                      {p.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    {p.companyName} • {p.stipend} • {p.workMode}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={async () => {
                      await apiFetch(`/admin/postings/${p.id}/moderate`, {
                        method: 'PATCH',
                        body: JSON.stringify({ status: 'OPEN' }),
                      });
                      await Promise.all([load(), refreshNotifications()]);
                      showToast('Posting approved and set to OPEN.');
                    }}
                    className="rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                  >
                    Approve (Open)
                  </button>
                  <button
                    onClick={async () => {
                      await apiFetch(`/admin/postings/${p.id}/moderate`, {
                        method: 'PATCH',
                        body: JSON.stringify({ status: 'REJECTED' }),
                      });
                      await load();
                      showToast('Posting rejected.');
                    }}
                    className="rounded-xl border border-rose-200 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}

          {tab === 'certificates' &&
            data.certificates.map((c) => (
              <div key={c.id} className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-base font-bold text-slate-900">{c.name}</h3>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        c.verificationStatus === 'VERIFIED'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {c.verificationStatus === 'VERIFIED' && <BadgeCheck className="h-3.5 w-3.5" />}
                      {c.verificationStatus}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    Student: <strong>{c.studentName}</strong> • Issuer: {c.issuer} • {c.issueDate}
                  </p>
                  {c.fileOrVerifyUrl && (
                    <a href={c.fileOrVerifyUrl} target="_blank" rel="noreferrer" className="mt-1 inline-block text-xs text-indigo-600 underline">
                      Inspect Verification Link
                    </a>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={async () => {
                      await apiFetch(`/admin/certificates/${c.id}/verify`, {
                        method: 'PATCH',
                        body: JSON.stringify({ status: 'VERIFIED' }),
                      });
                      await Promise.all([load(), refreshNotifications()]);
                      showToast('Certificate verified!');
                    }}
                    className="rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                  >
                    Verify Badge
                  </button>
                  <button
                    onClick={async () => {
                      await apiFetch(`/admin/certificates/${c.id}/verify`, {
                        method: 'PATCH',
                        body: JSON.stringify({ status: 'REJECTED' }),
                      });
                      await load();
                    }}
                    className="rounded-xl border border-rose-200 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}

          {tab === 'content' &&
            data.contentItems.map((item) => (
              <div key={item.id} className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-bold uppercase text-indigo-700">
                      {item.type}
                    </span>
                    <h3 className="font-display text-sm font-bold text-slate-900">{item.title}</h3>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                      {item.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {item.category} • By {item.author} • Permission granted: {item.permissionGranted ? 'Yes' : 'No'}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={async () => {
                      await apiFetch(`/admin/content/${item.id}/moderate`, {
                        method: 'PATCH',
                        body: JSON.stringify({
                          status: item.status === 'PUBLISHED' ? 'ARCHIVED' : 'PUBLISHED',
                        }),
                      });
                      await load();
                      showToast('Content status updated.');
                    }}
                    className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    {item.status === 'PUBLISHED' ? 'Archive' : 'Publish'}
                  </button>
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
