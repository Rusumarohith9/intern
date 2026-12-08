import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  BadgeCheck,
  Briefcase,
  Building2,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  Code2,
  Grid,
  Lock,
  Mail,
  Plus,
  Send,
  Star,
  Users,
  X,
} from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useAuth } from '../context/AuthContext';

interface ClientDashboard {
  clientProfile: {
    companyName: string;
    verificationStatus: string;
    industry: string;
    location: string;
  } | null;
  kpis: {
    activePostings: number;
    newApplicants: number;
    shortlistedStudents: number;
    scheduledInterviews: number;
  };
}

interface Posting {
  id: number;
  title: string;
  description: string;
  skills: string;
  duration: string;
  workMode: string;
  location: string;
  stipend: string;
  openings: number;
  eligibility: string;
  deadline: string;
  status: string;
}

interface Applicant {
  id: number;
  postingId: number;
  postingTitle: string;
  studentUserId: number;
  studentName: string;
  avatarUrl: string;
  email: string;
  phone: string;
  college: string;
  skills: string;
  verifiedCertCount: number;
  status: string;
  coverNote: string;
  interviewAt?: string;
  interviewLink?: string;
}

interface TalentCard {
  studentUserId: number;
  fullName: string;
  avatarUrl: string;
  headline: string;
  college: string;
  degree: string;
  skills: string;
  availability: string;
  location: string;
  verifiedCertCount: number;
  shortlisted: boolean;
  contactUnlocked: boolean;
  email: string | null;
  phone: string | null;
}

interface TalentDetail extends TalentCard {
  profile: {
    bio: string;
    graduationYear: string;
    gpa: string;
    resumeUrl: string;
    resumeName: string;
  };
  projects: { id: number; title: string; description: string; techStack: string; githubUrl: string; liveUrl: string }[];
  certificates: { id: number; name: string; issuer: string; issueDate: string; fileOrVerifyUrl: string; verificationStatus: string }[];
  achievements: { id: number; category: string; title: string; organization: string; rankOrOutcome: string; date: string }[];
}

export default function ClientPage() {
  const { user, openAuthModal, refreshNotifications } = useAuth();
  const [section, setSection] = useState<'talent' | 'postings' | 'pipeline' | 'new'>('talent');
  const [dashboard, setDashboard] = useState<ClientDashboard | null>(null);
  const [postings, setPostings] = useState<Posting[]>([]);
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [talent, setTalent] = useState<TalentCard[]>([]);

  // Talent filters & view mode
  const [viewAllGrid, setViewAllGrid] = useState(false);
  const [skillFilter, setSkillFilter] = useState('');
  const [availFilter, setAvailFilter] = useState('ALL');
  const [collegeFilter, setCollegeFilter] = useState('');
  const [minCerts, setMinCerts] = useState('');
  const carouselRef = useRef<HTMLDivElement>(null);

  // Modals
  const [viewStudent, setViewStudent] = useState<TalentDetail | null>(null);
  const [inviteTarget, setInviteTarget] = useState<TalentCard | null>(null);
  const [invitePostingId, setInvitePostingId] = useState<number>(0);
  const [inviteMessage, setInviteMessage] = useState(
    'We reviewed your verified skills and projects and would love to invite you to apply for this internship.'
  );
  const [toast, setToast] = useState('');

  // Requirement form
  const [reqForm, setReqForm] = useState({
    title: '',
    description: '',
    skills: '',
    duration: '3 Months',
    workMode: 'REMOTE',
    location: '',
    stipend: '',
    openings: 1,
    eligibility: '',
    deadline: '2027-03-01',
    status: 'UNDER_REVIEW',
  });

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const loadAll = async () => {
    if (!user || (user.role !== 'CLIENT' && user.role !== 'ADMIN')) return;
    const [dash, posts, apps] = await Promise.all([
      apiFetch<ClientDashboard>('/clients/dashboard'),
      apiFetch<Posting[]>('/clients/postings'),
      apiFetch<Applicant[]>('/clients/applicants'),
    ]);
    setDashboard(dash);
    setPostings(posts);
    setApplicants(apps);
    const firstOpen = posts.find((p) => p.status === 'OPEN');
    if (firstOpen && !invitePostingId) setInvitePostingId(firstOpen.id);
  };

  const loadTalent = async () => {
    if (!user || (user.role !== 'CLIENT' && user.role !== 'ADMIN')) return;
    const params = new URLSearchParams();
    if (skillFilter) params.set('skill', skillFilter);
    if (availFilter !== 'ALL') params.set('availability', availFilter);
    if (collegeFilter) params.set('college', collegeFilter);
    if (minCerts) params.set('minCerts', minCerts);
    const data = await apiFetch<TalentCard[]>(`/clients/talent?${params.toString()}`);
    setTalent(data);
  };

  useEffect(() => {
    loadAll();
  }, [user]);

  useEffect(() => {
    loadTalent();
  }, [user, skillFilter, availFilter, collegeFilter, minCerts]);

  if (!user || (user.role !== 'CLIENT' && user.role !== 'ADMIN')) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <div className="rounded-3xl border border-slate-200 bg-white p-12 shadow-sm">
          <Building2 className="mx-auto h-12 w-12 text-indigo-600" />
          <h1 className="mt-4 font-display text-3xl font-bold text-slate-900">
            Client Portal — Login Required
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Sign in with a verified Client account to post internship requirements, browse the student talent carousel, and manage your applicant pipeline.
          </p>
          <div className="mt-8 flex justify-center gap-3">
            <button
              onClick={() => openAuthModal('login', 'CLIENT')}
              className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              Sign in as Client
            </button>
            <button
              onClick={() => openAuthModal('signup', 'CLIENT')}
              className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Register Company
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleCreatePosting = async (e: React.FormEvent, submitStatus: string) => {
    e.preventDefault();
    await apiFetch('/clients/postings', {
      method: 'POST',
      body: JSON.stringify({ ...reqForm, status: submitStatus }),
    });
    setReqForm({
      title: '',
      description: '',
      skills: '',
      duration: '3 Months',
      workMode: 'REMOTE',
      location: '',
      stipend: '',
      openings: 1,
      eligibility: '',
      deadline: '2027-03-01',
      status: 'UNDER_REVIEW',
    });
    await loadAll();
    setSection('postings');
    showToast(
      submitStatus === 'DRAFT'
        ? 'Saved as Draft.'
        : 'Submitted for Admin review! Once approved, it will go Open.'
    );
  };

  const handleToggleShortlist = async (studentUserId: number) => {
    const res = await apiFetch<{ shortlisted: boolean }>(`/clients/shortlist/${studentUserId}`, {
      method: 'POST',
    });
    await Promise.all([loadTalent(), loadAll()]);
    showToast(res.shortlisted ? 'Student shortlisted!' : 'Removed from shortlist.');
  };

  const handleViewStudent = async (studentUserId: number) => {
    const detail = await apiFetch<TalentDetail>(`/clients/talent/${studentUserId}`);
    setViewStudent(detail);
  };

  const handleSendInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteTarget || !invitePostingId) return;
    await apiFetch('/clients/invite', {
      method: 'POST',
      body: JSON.stringify({
        studentUserId: inviteTarget.studentUserId,
        postingId: invitePostingId,
        message: inviteMessage,
      }),
    });
    setInviteTarget(null);
    await refreshNotifications();
    showToast(`Invite sent to ${inviteTarget.fullName}!`);
  };

  const handlePipelineMove = async (appId: number, status: string) => {
    let interviewAt = '';
    let interviewLink = '';
    if (status === 'INTERVIEW') {
      interviewAt = window.prompt('Enter interview date & time (e.g. 2026-12-20 15:00 IST):', '2026-12-20 15:00 IST') || '';
      interviewLink = window.prompt('Enter meeting link:', 'https://meet.internow.io/interview') || '';
    }
    await apiFetch(`/clients/applicants/${appId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, interviewAt, interviewLink }),
    });
    await Promise.all([loadAll(), refreshNotifications()]);
    showToast(`Applicant moved to ${status}. Student notified!`);
  };

  const postingStatusBadge = (s: string) => {
    const map: Record<string, string> = {
      DRAFT: 'bg-slate-100 text-slate-700',
      UNDER_REVIEW: 'bg-amber-50 text-amber-700 border border-amber-200',
      OPEN: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
      CLOSED: 'bg-rose-50 text-rose-700 border border-rose-200',
      REJECTED: 'bg-rose-50 text-rose-700 border border-rose-200',
    };
    return map[s] || 'bg-slate-100 text-slate-700';
  };

  const renderStudentCard = (s: TalentCard) => (
    <div
      key={s.studentUserId}
      className="flex w-72 shrink-0 flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-indigo-200 hover:shadow-md"
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <img
              src={s.avatarUrl}
              alt={s.fullName}
              className="h-12 w-12 rounded-full border border-slate-200 bg-slate-50"
            />
            <div>
              <h3 className="font-display text-sm font-bold text-slate-900">{s.fullName}</h3>
              <p className="text-xs font-medium text-indigo-600">{s.college}</p>
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700">
            <Award className="h-3.5 w-3.5" />
            {s.verifiedCertCount} Verified Certs
          </span>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-700">
            {s.availability}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {s.skills
            ?.split(',')
            .slice(0, 4)
            .map((sk) => (
              <span key={sk} className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                {sk.trim()}
              </span>
            ))}
        </div>

        <div className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-500">
          <Lock className="h-3 w-3 text-slate-400" />
          {s.contactUnlocked ? 'Contact unlocked' : 'Phone & email hidden until invite accepted'}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-1.5 border-t border-slate-100 pt-3">
        <button
          onClick={() => handleViewStudent(s.studentUserId)}
          className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <Eye className="h-3.5 w-3.5" /> View
        </button>
        <button
          onClick={() => handleToggleShortlist(s.studentUserId)}
          className={`inline-flex items-center justify-center gap-1 rounded-lg border py-1.5 text-xs font-semibold cursor-pointer ${
            s.shortlisted
              ? 'border-amber-200 bg-amber-50 text-amber-700'
              : 'border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Star className="h-3.5 w-3.5" fill={s.shortlisted ? 'currentColor' : 'none'} />
          {s.shortlisted ? 'Saved' : 'Shortlist'}
        </button>
        <button
          onClick={() => setInviteTarget(s)}
          className="inline-flex items-center justify-center gap-1 rounded-lg bg-indigo-600 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
        >
          <Send className="h-3 w-3" /> Invite
        </button>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-lg">
          {toast}
        </div>
      )}

      {/* Header + Verification Status */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
              Client Workspace
            </span>
            {dashboard?.clientProfile?.verificationStatus === 'VERIFIED' ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 border border-emerald-200">
                <BadgeCheck className="h-3.5 w-3.5" /> Verified Client
              </span>
            ) : (
              <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 border border-amber-200">
                Verification {dashboard?.clientProfile?.verificationStatus || 'PENDING'}
              </span>
            )}
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-slate-900">
            {dashboard?.clientProfile?.companyName || user.fullName}
          </h1>
        </div>

        <button
          onClick={() => setSection('new')}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Post New Requirement
        </button>
      </div>

      {/* KPI Dashboard Cards */}
      {dashboard && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Active Postings', value: dashboard.kpis.activePostings, icon: Briefcase, color: 'text-indigo-600 bg-indigo-50' },
            { label: 'New Applicants', value: dashboard.kpis.newApplicants, icon: Users, color: 'text-sky-600 bg-sky-50' },
            { label: 'Shortlisted Students', value: dashboard.kpis.shortlistedStudents, icon: Star, color: 'text-amber-600 bg-amber-50' },
            { label: 'Scheduled Interviews', value: dashboard.kpis.scheduledInterviews, icon: Calendar, color: 'text-emerald-600 bg-emerald-50' },
          ].map((kpi) => (
            <div key={kpi.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">{kpi.label}</span>
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${kpi.color}`}>
                  <kpi.icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-2 font-display text-3xl font-bold text-slate-900">{kpi.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Workspace Navigation Tabs */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-slate-200 pb-4">
        {[
          { id: 'talent', label: 'Student Carousel & Talent Grid' },
          { id: 'pipeline', label: `Applicant Pipeline (${applicants.length})` },
          { id: 'postings', label: `My Postings (${postings.length})` },
          { id: 'new', label: '+ Requirement Form' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSection(tab.id as typeof section)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition cursor-pointer ${
              section === tab.id
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* SECTION 1: STUDENT CAROUSEL + FILTERS + VIEW ALL GRID */}
      {section === 'talent' && (
        <div className="mt-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="grid flex-1 gap-3 sm:grid-cols-4">
              <input
                value={skillFilter}
                onChange={(e) => setSkillFilter(e.target.value)}
                placeholder="Filter by skill (e.g. Java, React)"
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none"
              />
              <input
                value={collegeFilter}
                onChange={(e) => setCollegeFilter(e.target.value)}
                placeholder="Filter by college"
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none"
              />
              <select
                value={availFilter}
                onChange={(e) => setAvailFilter(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none"
              >
                <option value="ALL">All Availability</option>
                <option value="Immediate">Immediate</option>
                <option value="Summer 2027">Summer 2027</option>
                <option value="Part-time">Part-time</option>
              </select>
              <input
                type="number"
                value={minCerts}
                onChange={(e) => setMinCerts(e.target.value)}
                placeholder="Min verified certs"
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <button
              onClick={() => setViewAllGrid(!viewAllGrid)}
              className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 cursor-pointer"
            >
              <Grid className="h-4 w-4" />
              {viewAllGrid ? 'Switch to Carousel' : `View all (${talent.length})`}
            </button>
          </div>

          {viewAllGrid ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {talent.map((s) => (
                <div key={s.studentUserId} className="flex">
                  {React.cloneElement(renderStudentCard(s), { className: 'flex w-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-indigo-200 hover:shadow-md' })}
                </div>
              ))}
            </div>
          ) : (
            <div className="relative">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-xs text-slate-500">
                  Showing opted-in students. Click <strong>View all</strong> to browse the complete grid.
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => carouselRef.current?.scrollBy({ left: -320, behavior: 'smooth' })}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => carouselRef.current?.scrollBy({ left: 320, behavior: 'smooth' })}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div ref={carouselRef} className="no-scrollbar flex gap-5 overflow-x-auto pb-2">
                {talent.map((s) => renderStudentCard(s))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* SECTION 2: APPLICANT PIPELINE */}
      {section === 'pipeline' && (
        <div className="mt-6 space-y-4">
          {applicants.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
              No applicants yet. Once your postings are Open, applicants appear here.
            </div>
          ) : (
            applicants.map((a) => (
              <div
                key={a.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 lg:flex-row lg:items-center"
              >
                <div className="flex items-start gap-4">
                  <img src={a.avatarUrl} alt={a.studentName} className="h-12 w-12 rounded-full border border-slate-200 bg-slate-50" />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-base font-bold text-slate-900">{a.studentName}</h3>
                      <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                        {a.status}
                      </span>
                      <span className="text-xs text-slate-500">{a.college} • {a.verifiedCertCount} Verified Certs</span>
                    </div>
                    <p className="mt-0.5 text-xs font-medium text-slate-700">Applied for: {a.postingTitle}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      Contact unlocked: {a.email} • {a.phone}
                    </p>
                    {a.coverNote && <p className="mt-2 rounded-lg bg-slate-50 p-2.5 text-xs text-slate-600">“{a.coverNote}”</p>}
                    {a.interviewAt && (
                      <p className="mt-1.5 text-xs font-semibold text-indigo-600">
                        Scheduled Interview: {a.interviewAt}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {['APPLIED', 'SHORTLISTED', 'INTERVIEW', 'SELECTED', 'REJECTED'].map((stage) => (
                    <button
                      key={stage}
                      onClick={() => handlePipelineMove(a.id, stage)}
                      disabled={a.status === stage}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                        a.status === stage
                          ? 'bg-slate-900 text-white'
                          : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {stage}
                    </button>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* SECTION 3: MY POSTINGS */}
      {section === 'postings' && (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {postings.map((p) => (
            <div key={p.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${postingStatusBadge(p.status)}`}>
                    {p.status.replace('_', ' ')}
                  </span>
                  <h3 className="mt-2 font-display text-lg font-bold text-slate-900">{p.title}</h3>
                </div>
                <span className="text-xs font-semibold text-slate-700">{p.stipend}</span>
              </div>
              <p className="mt-2 line-clamp-2 text-xs text-slate-600">{p.description}</p>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                <span>{p.workMode} • {p.duration} • {p.openings} openings</span>
                <div className="flex gap-2">
                  {p.status === 'DRAFT' && (
                    <button
                      onClick={async () => {
                        await apiFetch(`/clients/postings/${p.id}/status`, {
                          method: 'PATCH',
                          body: JSON.stringify({ status: 'UNDER_REVIEW' }),
                        });
                        await loadAll();
                        showToast('Submitted for Admin review.');
                      }}
                      className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                    >
                      Submit for Review
                    </button>
                  )}
                  {p.status === 'OPEN' && (
                    <button
                      onClick={async () => {
                        await apiFetch(`/clients/postings/${p.id}/status`, {
                          method: 'PATCH',
                          body: JSON.stringify({ status: 'CLOSED' }),
                        });
                        await loadAll();
                      }}
                      className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 cursor-pointer"
                    >
                      Close
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SECTION 4: REQUIREMENT FORM */}
      {section === 'new' && (
        <form
          onSubmit={(e) => handleCreatePosting(e, 'UNDER_REVIEW')}
          className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5"
        >
          <div className="border-b border-slate-100 pb-3">
            <h2 className="font-display text-xl font-bold text-slate-900">Internship Requirement Form</h2>
            <p className="text-xs text-slate-500">
              All submitted postings go through quick Admin verification to protect students from fake listings.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-slate-700">Role Title</label>
              <input
                required
                value={reqForm.title}
                onChange={(e) => setReqForm({ ...reqForm, title: e.target.value })}
                placeholder="e.g. Backend Engineering Intern (Java / Spring Boot)"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-slate-700">Description</label>
              <textarea
                required
                rows={3}
                value={reqForm.description}
                onChange={(e) => setReqForm({ ...reqForm, description: e.target.value })}
                placeholder="Describe responsibilities, mentorship, and team..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Required Skills (comma-separated)</label>
              <input
                required
                value={reqForm.skills}
                onChange={(e) => setReqForm({ ...reqForm, skills: e.target.value })}
                placeholder="Java, Spring Boot, MySQL, React"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Duration</label>
              <input
                required
                value={reqForm.duration}
                onChange={(e) => setReqForm({ ...reqForm, duration: e.target.value })}
                placeholder="3 Months / 6 Months"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Work Mode</label>
              <select
                value={reqForm.workMode}
                onChange={(e) => setReqForm({ ...reqForm, workMode: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="REMOTE">Remote</option>
                <option value="HYBRID">Hybrid</option>
                <option value="ONSITE">On-site</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Location</label>
              <input
                required
                value={reqForm.location}
                onChange={(e) => setReqForm({ ...reqForm, location: e.target.value })}
                placeholder="Bengaluru / Remote"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Stipend</label>
              <input
                required
                value={reqForm.stipend}
                onChange={(e) => setReqForm({ ...reqForm, stipend: e.target.value })}
                placeholder="₹40,000 / month"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Openings</label>
              <input
                type="number"
                min={1}
                value={reqForm.openings}
                onChange={(e) => setReqForm({ ...reqForm, openings: Number(e.target.value) })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Eligibility</label>
              <input
                required
                value={reqForm.eligibility}
                onChange={(e) => setReqForm({ ...reqForm, eligibility: e.target.value })}
                placeholder="B.Tech / B.E. CS/IT graduating 2026-2027"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Application Deadline</label>
              <input
                type="date"
                required
                value={reqForm.deadline}
                onChange={(e) => setReqForm({ ...reqForm, deadline: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={(e) => handleCreatePosting(e, 'DRAFT')}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Save as Draft
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              Submit for Review
            </button>
          </div>
        </form>
      )}

      {/* VIEW STUDENT MODAL */}
      {viewStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <img src={viewStudent.avatarUrl} alt={viewStudent.fullName} className="h-14 w-14 rounded-full border border-slate-200" />
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900">{viewStudent.fullName}</h2>
                  <p className="text-xs font-medium text-indigo-600">{viewStudent.college} • {viewStudent.degree}</p>
                </div>
              </div>
              <button onClick={() => setViewStudent(null)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-5 text-sm">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
                {viewStudent.contactUnlocked ? (
                  <span className="font-semibold text-emerald-700">
                    Contact Unlocked: {viewStudent.email} • {viewStudent.phone}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-slate-600">
                    <Lock className="h-3.5 w-3.5 text-indigo-600" />
                    Phone &amp; email are privacy-protected until {viewStudent.fullName} applies or accepts your invite.
                  </span>
                )}
              </div>

              <p className="text-slate-600">{viewStudent.profile?.bio}</p>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Projects</h4>
                <div className="mt-2 space-y-2">
                  {viewStudent.projects.map((pr) => (
                    <div key={pr.id} className="rounded-xl border border-slate-100 p-3">
                      <div className="font-semibold text-slate-900">{pr.title}</div>
                      <p className="text-xs text-slate-600">{pr.description}</p>
                      <div className="mt-1.5 flex gap-3 text-xs">
                        {pr.githubUrl && (
                          <a href={pr.githubUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-slate-700 underline">
                            <Code2 className="h-3.5 w-3.5" /> GitHub
                          </a>
                        )}
                        {pr.liveUrl && (
                          <a href={pr.liveUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-indigo-600 underline">
                            <ExternalLink className="h-3.5 w-3.5" /> Live
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Certificates</h4>
                <div className="mt-2 space-y-2">
                  {viewStudent.certificates.map((c) => (
                    <div key={c.id} className="flex items-center justify-between rounded-xl border border-slate-100 p-3 text-xs">
                      <div>
                        <div className="font-semibold text-slate-900">{c.name}</div>
                        <div className="text-slate-500">{c.issuer} • {c.issueDate}</div>
                      </div>
                      {c.verificationStatus === 'VERIFIED' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700">
                          <BadgeCheck className="h-3.5 w-3.5" /> Verified
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* INVITE MODAL */}
      {inviteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <form onSubmit={handleSendInvite} className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Invite {inviteTarget.fullName}
              </h3>
              <button type="button" onClick={() => setInviteTarget(null)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Select Open Posting</label>
              <select
                required
                value={invitePostingId}
                onChange={(e) => setInvitePostingId(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                {postings.filter((p) => p.status === 'OPEN').map((p) => (
                  <option key={p.id} value={p.id}>{p.title}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Personal Message</label>
              <textarea
                rows={3}
                value={inviteMessage}
                onChange={(e) => setInviteMessage(e.target.value)}
                className="w-full rounded-xl border border-slate-200 p-3 text-sm"
              />
            </div>
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              <Mail className="h-4 w-4" /> Send Internship Invite
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
