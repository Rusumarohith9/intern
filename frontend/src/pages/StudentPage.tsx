import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Award,
  BadgeCheck,
  Bookmark,
  Briefcase,
  CheckCircle2,
  Clock,
  Code2,
  ExternalLink,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  MapPin,
  Plus,
  Search,
  Send,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useAuth } from '../context/AuthContext';

interface Posting {
  id: number;
  clientUserId: number;
  companyName: string;
  companyVerified: boolean;
  title: string;
  description: string;
  skills: string;
  duration: string;
  workMode: string;
  location: string;
  stipend: string;
  stipendNumeric: number;
  openings: number;
  eligibility: string;
  deadline: string;
}

interface ApplicationItem {
  id: number;
  postingId: number;
  status: string;
  coverNote: string;
  interviewAt?: string;
  interviewLink?: string;
  appliedAt: string;
  title?: string;
  companyName?: string;
  location?: string;
  workMode?: string;
  stipend?: string;
}

interface InviteItem {
  id: number;
  postingId: number;
  postingTitle: string;
  companyName: string;
  stipend: string;
  message: string;
  status: string;
}

interface StudentProfileData {
  user: { id: number; fullName: string; email: string; phone: string; avatarUrl: string };
  profile: {
    headline: string;
    college: string;
    degree: string;
    graduationYear: string;
    gpa: string;
    bio: string;
    availability: string;
    location: string;
    skills: string;
    resumeUrl: string;
    resumeName: string;
    showInCarousel: boolean;
  };
  projects: { id: number; title: string; description: string; techStack: string; githubUrl: string; liveUrl: string }[];
  certificates: { id: number; name: string; issuer: string; issueDate: string; fileOrVerifyUrl: string; verificationStatus: string }[];
  achievements: { id: number; category: string; title: string; organization: string; rankOrOutcome: string; date: string; link: string }[];
  completionPercent: number;
}

export default function StudentPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') === 'profile' ? 'profile' : 'internships';
  const { user, openAuthModal, refreshNotifications } = useAuth();

  // Internships tab state
  const [postings, setPostings] = useState<Posting[]>([]);
  const [loadingPostings, setLoadingPostings] = useState(true);
  const [q, setQ] = useState('');
  const [skillFilter, setSkillFilter] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [workModeFilter, setWorkModeFilter] = useState('ALL');
  const [durationFilter, setDurationFilter] = useState('ALL');
  const [minStipend, setMinStipend] = useState('');
  const [selectedPosting, setSelectedPosting] = useState<Posting | null>(null);
  const [coverNote, setCoverNote] = useState('');
  const [savedIds, setSavedIds] = useState<number[]>([]);
  const [applications, setApplications] = useState<ApplicationItem[]>([]);
  const [invites, setInvites] = useState<InviteItem[]>([]);
  const [subView, setSubView] = useState<'browse' | 'applications' | 'saved' | 'invites'>('browse');
  const [toast, setToast] = useState('');

  // Profile tab state
  const [profileData, setProfileData] = useState<StudentProfileData | null>(null);
  const [profileForm, setProfileForm] = useState<Record<string, unknown>>({});
  const [savingProfile, setSavingProfile] = useState(false);

  // Add project/cert/achievement forms
  const [newProject, setNewProject] = useState({ title: '', description: '', techStack: '', githubUrl: '', liveUrl: '' });
  const [newCert, setNewCert] = useState({ name: '', issuer: '', issueDate: '', fileOrVerifyUrl: '' });
  const [newAch, setNewAch] = useState({ category: 'HACKATHON', title: '', organization: '', rankOrOutcome: '', date: '', link: '' });

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const fetchInternships = async () => {
    setLoadingPostings(true);
    try {
      const params = new URLSearchParams();
      if (q) params.set('q', q);
      if (skillFilter) params.set('skill', skillFilter);
      if (locationFilter) params.set('location', locationFilter);
      if (workModeFilter !== 'ALL') params.set('workMode', workModeFilter);
      if (durationFilter !== 'ALL') params.set('duration', durationFilter);
      if (minStipend) params.set('minStipend', minStipend);
      const data = await apiFetch<Posting[]>(`/internships?${params.toString()}`);
      setPostings(data);
    } finally {
      setLoadingPostings(false);
    }
  };

  const fetchStudentData = async () => {
    if (!user || user.role !== 'STUDENT') return;
    const [saved, apps, invs, prof] = await Promise.all([
      apiFetch<number[]>('/student/saved'),
      apiFetch<ApplicationItem[]>('/student/applications'),
      apiFetch<InviteItem[]>('/student/invites'),
      apiFetch<StudentProfileData>('/student/profile'),
    ]);
    setSavedIds(saved);
    setApplications(apps);
    setInvites(invs);
    setProfileData(prof);
    setProfileForm({
      fullName: prof.user.fullName,
      phone: prof.user.phone,
      ...prof.profile,
    });
  };

  useEffect(() => {
    fetchInternships();
  }, [q, skillFilter, locationFilter, workModeFilter, durationFilter, minStipend]);

  useEffect(() => {
    fetchStudentData();
  }, [user]);

  const appliedPostingIds = useMemo(() => new Set(applications.map((a) => a.postingId)), [applications]);

  const handleApply = async (postingId: number) => {
    if (!user) {
      openAuthModal('login', 'STUDENT');
      return;
    }
    if (user.role !== 'STUDENT') {
      showToast('Please sign in with a Student account to apply.');
      return;
    }
    try {
      await apiFetch(`/internships/${postingId}/apply`, {
        method: 'POST',
        body: JSON.stringify({ coverNote }),
      });
      setCoverNote('');
      setSelectedPosting(null);
      await fetchStudentData();
      await refreshNotifications();
      showToast('Application submitted! The client has been notified.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not apply');
    }
  };

  const handleToggleSave = async (postingId: number) => {
    if (!user || user.role !== 'STUDENT') {
      openAuthModal('login', 'STUDENT');
      return;
    }
    const res = await apiFetch<{ saved: boolean }>(`/internships/${postingId}/save`, { method: 'POST' });
    setSavedIds((prev) => (res.saved ? [...prev, postingId] : prev.filter((id) => id !== postingId)));
    showToast(res.saved ? 'Saved to your list' : 'Removed from saved');
  };

  const handleRespondInvite = async (inviteId: number, status: 'ACCEPTED' | 'DECLINED') => {
    await apiFetch(`/student/invites/${inviteId}/respond`, {
      method: 'POST',
      body: JSON.stringify({ status }),
    });
    await fetchStudentData();
    await refreshNotifications();
    showToast(status === 'ACCEPTED' ? 'Invite accepted! Your contact details are now shared with this client.' : 'Invite declined.');
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const updated = await apiFetch<StudentProfileData>('/student/profile', {
        method: 'PUT',
        body: JSON.stringify(profileForm),
      });
      setProfileData(updated);
      showToast('Profile saved successfully!');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleTogglePrivacy = async (nextVal: boolean) => {
    const updated = await apiFetch<StudentProfileData>('/student/profile', {
      method: 'PUT',
      body: JSON.stringify({ showInCarousel: nextVal }),
    });
    setProfileData(updated);
    setProfileForm((prev) => ({ ...prev, showInCarousel: nextVal }));
    showToast(nextVal ? 'You are now visible in the Client Talent Carousel.' : 'Hidden from Client Talent Carousel.');
  };

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProject.title.trim()) return;
    await apiFetch('/student/projects', { method: 'POST', body: JSON.stringify(newProject) });
    setNewProject({ title: '', description: '', techStack: '', githubUrl: '', liveUrl: '' });
    await fetchStudentData();
    showToast('Project added!');
  };

  const handleAddCert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCert.name.trim() || !newCert.issuer.trim()) return;
    await apiFetch('/student/certificates', { method: 'POST', body: JSON.stringify(newCert) });
    setNewCert({ name: '', issuer: '', issueDate: '', fileOrVerifyUrl: '' });
    await fetchStudentData();
    showToast('Certificate submitted for Admin verification.');
  };

  const handleAddAchievement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAch.title.trim()) return;
    await apiFetch('/student/achievements', { method: 'POST', body: JSON.stringify(newAch) });
    setNewAch({ category: 'HACKATHON', title: '', organization: '', rankOrOutcome: '', date: '', link: '' });
    await fetchStudentData();
    showToast('Achievement added!');
  };

  const statusBadge = (status: string) => {
    const map: Record<string, string> = {
      APPLIED: 'bg-slate-100 text-slate-700',
      SHORTLISTED: 'bg-sky-50 text-sky-700 border border-sky-200',
      INTERVIEW: 'bg-indigo-50 text-indigo-700 border border-indigo-200',
      SELECTED: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
      REJECTED: 'bg-rose-50 text-rose-700 border border-rose-200',
    };
    return map[status] || 'bg-slate-100 text-slate-700';
  };

  const displayedPostings = useMemo(() => {
    if (subView === 'saved') return postings.filter((p) => savedIds.includes(p.id));
    return postings;
  }, [postings, savedIds, subView]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-lg">
          {toast}
        </div>
      )}

      {/* Top Header + Two Main Tabs */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
            Student Workspace
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-slate-900">
            {activeTab === 'internships' ? 'Verified Internships' : 'My Profile & Credentials'}
          </h1>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-xs">
          <button
            onClick={() => setSearchParams({ tab: 'internships' })}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition cursor-pointer ${
              activeTab === 'internships' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Briefcase className="h-4 w-4" />
            Internships
          </button>
          <button
            onClick={() => setSearchParams({ tab: 'profile' })}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition cursor-pointer ${
              activeTab === 'profile' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <GraduationCap className="h-4 w-4" />
            My Profile
          </button>
        </div>
      </div>

      {/* TAB 1: INTERNSHIPS */}
      {activeTab === 'internships' && (
        <div className="mt-6 space-y-6">
          {/* Sub-navigation for Browse / Applications / Saved / Invites */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'browse', label: `All Open (${postings.length})` },
                { id: 'applications', label: `My Applications (${applications.length})` },
                { id: 'saved', label: `Saved (${savedIds.length})` },
                { id: 'invites', label: `Client Invites (${invites.filter((i) => i.status === 'PENDING').length})` },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setSubView(t.id as typeof subView)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    subView === t.id
                      ? 'bg-slate-900 text-white'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {subView === 'applications' ? (
            <div className="space-y-3">
              {!user ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
                  <p className="text-sm text-slate-600">Sign in as a student to track your applications.</p>
                  <button
                    onClick={() => openAuthModal('login', 'STUDENT')}
                    className="mt-4 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
                  >
                    Sign in as Student
                  </button>
                </div>
              ) : applications.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
                  You haven’t applied to any internships yet.
                </div>
              ) : (
                applications.map((app) => (
                  <div
                    key={app.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-display text-base font-bold text-slate-900">{app.title}</h3>
                        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusBadge(app.status)}`}>
                          {app.status}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">
                        {app.companyName} • {app.location} • {app.stipend}
                      </p>
                      {app.interviewAt && (
                        <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
                          <Clock className="h-3.5 w-3.5" />
                          Interview: {app.interviewAt}
                          {app.interviewLink && (
                            <a href={app.interviewLink} target="_blank" rel="noreferrer" className="ml-2 underline">
                              Join Link
                            </a>
                          )}
                        </p>
                      )}
                    </div>
                    <div className="text-xs text-slate-400">
                      Applied {new Date(app.appliedAt).toLocaleDateString()}
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : subView === 'invites' ? (
            <div className="space-y-3">
              {invites.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
                  No client invites yet. Keep your profile &amp; verified certificates up to date!
                </div>
              ) : (
                invites.map((inv) => (
                  <div
                    key={inv.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-indigo-600" />
                        <h3 className="font-display text-base font-bold text-slate-900">
                          {inv.companyName} invited you for {inv.postingTitle}
                        </h3>
                      </div>
                      <p className="mt-1 text-sm text-slate-600">{inv.message}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        Stipend: {inv.stipend} • Accepting shares your email &amp; phone with this client.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {inv.status === 'PENDING' ? (
                        <>
                          <button
                            onClick={() => handleRespondInvite(inv.id, 'ACCEPTED')}
                            className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                          >
                            Accept Invite
                          </button>
                          <button
                            onClick={() => handleRespondInvite(inv.id, 'DECLINED')}
                            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                          >
                            Decline
                          </button>
                        </>
                      ) : (
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                          {inv.status}
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            <>
              {/* Search & Filter Bar */}
              <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs md:grid-cols-6">
                <div className="relative md:col-span-2">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Search role, company, or keyword..."
                    className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <input
                  value={skillFilter}
                  onChange={(e) => setSkillFilter(e.target.value)}
                  placeholder="Skill (e.g. React, Java)"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
                <input
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                  placeholder="Location"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
                <select
                  value={workModeFilter}
                  onChange={(e) => setWorkModeFilter(e.target.value)}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                >
                  <option value="ALL">All Work Modes</option>
                  <option value="REMOTE">Remote</option>
                  <option value="HYBRID">Hybrid</option>
                  <option value="ONSITE">On-site</option>
                </select>
                <div className="flex gap-2">
                  <select
                    value={durationFilter}
                    onChange={(e) => setDurationFilter(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-2.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="ALL">Duration</option>
                    <option value="3 Months">3 Months</option>
                    <option value="4 Months">4 Months</option>
                    <option value="6 Months">6 Months</option>
                  </select>
                  <input
                    type="number"
                    value={minStipend}
                    onChange={(e) => setMinStipend(e.target.value)}
                    placeholder="Min ₹"
                    className="w-24 rounded-xl border border-slate-200 px-2.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Listing Cards */}
              {loadingPostings ? (
                <div className="py-12 text-center text-sm text-slate-500">Loading verified internships...</div>
              ) : displayedPostings.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
                  No internships match your current filters.
                </div>
              ) : (
                <div className="grid gap-5 md:grid-cols-2">
                  {displayedPostings.map((p) => {
                    const isSaved = savedIds.includes(p.id);
                    const isApplied = appliedPostingIds.has(p.id);
                    return (
                      <div
                        key={p.id}
                        className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-indigo-200 hover:shadow-md"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                                <span>{p.companyName}</span>
                                <BadgeCheck className="h-4 w-4 text-emerald-600" />
                              </div>
                              <h3 className="mt-1 font-display text-lg font-bold text-slate-900">
                                {p.title}
                              </h3>
                            </div>
                            <button
                              onClick={() => handleToggleSave(p.id)}
                              title="Save internship"
                              className={`rounded-xl border p-2 transition cursor-pointer ${
                                isSaved
                                  ? 'border-indigo-200 bg-indigo-50 text-indigo-600'
                                  : 'border-slate-200 text-slate-400 hover:text-slate-700'
                              }`}
                            >
                              <Bookmark className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} />
                            </button>
                          </div>

                          <p className="mt-2 line-clamp-2 text-sm text-slate-600">{p.description}</p>

                          <div className="mt-4 flex flex-wrap gap-1.5">
                            {p.skills?.split(',').map((s) => (
                              <span
                                key={s}
                                className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                              >
                                {s.trim()}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                            <span className="font-semibold text-slate-900">{p.stipend}</span>
                            <span>• {p.duration}</span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5 text-slate-400" />
                              {p.location} ({p.workMode})
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setSelectedPosting(p)}
                              className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                              Details
                            </button>
                            {isApplied ? (
                              <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Applied
                              </span>
                            ) : (
                              <button
                                onClick={() => setSelectedPosting(p)}
                                className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
                              >
                                Apply
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* TAB 2: MY PROFILE & CERTIFICATES / ACHIEVEMENTS */}
      {activeTab === 'profile' && (
        <div className="mt-6">
          {!user || user.role !== 'STUDENT' ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-xs">
              <GraduationCap className="mx-auto h-10 w-10 text-indigo-600" />
              <h2 className="mt-3 font-display text-xl font-bold text-slate-900">
                Sign in as a Student to manage your profile
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Add education, GitHub projects, resume, verified certificates, and privacy controls.
              </p>
              <button
                onClick={() => openAuthModal('login', 'STUDENT')}
                className="mt-5 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 cursor-pointer"
              >
                Login / Sign up as Student
              </button>
            </div>
          ) : profileData && (
            <div className="grid gap-8 lg:grid-cols-12">
              {/* Left Sidebar: Completion Bar + Privacy Controls */}
              <div className="space-y-6 lg:col-span-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-base font-bold text-slate-900">Profile Completion</h3>
                    <span className="font-display text-lg font-bold text-indigo-600">
                      {profileData.completionPercent}%
                    </span>
                  </div>
                  <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-indigo-600 transition-all duration-500"
                      style={{ width: `${profileData.completionPercent}%` }}
                    />
                  </div>
                  <p className="mt-3 text-xs text-slate-500">
                    Complete your education, skills, resume, projects, and verified certificates to stand out to verified clients.
                  </p>
                </div>

                {/* Privacy Controls */}
                <div className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-6">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                    <Lock className="h-4 w-4 text-indigo-600" />
                    Privacy Controls
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    Your <strong>phone and email stay hidden</strong> from all clients until you apply to their posting or accept an invite.
                  </p>
                  <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3.5">
                    <div className="flex items-center gap-2.5">
                      {profileData.profile.showInCarousel ? (
                        <Eye className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <EyeOff className="h-4 w-4 text-slate-400" />
                      )}
                      <div>
                        <div className="text-xs font-semibold text-slate-900">Appear in Client Carousel</div>
                        <div className="text-[11px] text-slate-500">
                          {profileData.profile.showInCarousel ? 'Visible to verified clients' : 'Hidden from discovery'}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => handleTogglePrivacy(!profileData.profile.showInCarousel)}
                      className={`relative h-6 w-11 rounded-full transition cursor-pointer ${
                        profileData.profile.showInCarousel ? 'bg-indigo-600' : 'bg-slate-300'
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition ${
                          profileData.profile.showInCarousel ? 'translate-x-5' : ''
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Main Form & Credentials */}
              <div className="space-y-8 lg:col-span-8">
                {/* Basic Info, Education, Skills, Resume */}
                <form onSubmit={handleSaveProfile} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h3 className="font-display text-lg font-bold text-slate-900">Education, Skills &amp; Resume</h3>
                    <button
                      type="submit"
                      disabled={savingProfile}
                      className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
                    >
                      {savingProfile ? 'Saving...' : 'Save Profile'}
                    </button>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-700">Full Name</label>
                      <input
                        value={String(profileForm.fullName || '')}
                        onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-700">Phone (Protected)</label>
                      <input
                        value={String(profileForm.phone || '')}
                        onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-medium text-slate-700">Headline</label>
                      <input
                        value={String(profileForm.headline || '')}
                        onChange={(e) => setProfileForm({ ...profileForm, headline: e.target.value })}
                        placeholder="Full-Stack & Distributed Systems Intern"
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-700">College / University</label>
                      <input
                        value={String(profileForm.college || '')}
                        onChange={(e) => setProfileForm({ ...profileForm, college: e.target.value })}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-700">Degree &amp; Major</label>
                      <input
                        value={String(profileForm.degree || '')}
                        onChange={(e) => setProfileForm({ ...profileForm, degree: e.target.value })}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-700">Graduation Year</label>
                      <input
                        value={String(profileForm.graduationYear || '')}
                        onChange={(e) => setProfileForm({ ...profileForm, graduationYear: e.target.value })}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-700">Availability</label>
                      <select
                        value={String(profileForm.availability || 'Immediate')}
                        onChange={(e) => setProfileForm({ ...profileForm, availability: e.target.value })}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                      >
                        <option value="Immediate">Immediate</option>
                        <option value="Summer 2027">Summer 2027</option>
                        <option value="Part-time">Part-time</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-medium text-slate-700">Skills (comma-separated)</label>
                      <input
                        value={String(profileForm.skills || '')}
                        onChange={(e) => setProfileForm({ ...profileForm, skills: e.target.value })}
                        placeholder="React, TypeScript, Java, Spring Boot, MySQL"
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-700">Resume URL</label>
                      <input
                        value={String(profileForm.resumeUrl || '')}
                        onChange={(e) => setProfileForm({ ...profileForm, resumeUrl: e.target.value })}
                        placeholder="https://..."
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-700">Resume File Name</label>
                      <input
                        value={String(profileForm.resumeName || '')}
                        onChange={(e) => setProfileForm({ ...profileForm, resumeName: e.target.value })}
                        placeholder="My_Resume.pdf"
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-medium text-slate-700">Bio</label>
                      <textarea
                        rows={2}
                        value={String(profileForm.bio || '')}
                        onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                </form>

                {/* Projects */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                  <h3 className="font-display text-lg font-bold text-slate-900">Projects (GitHub &amp; Live Links)</h3>
                  <div className="mt-4 space-y-3">
                    {profileData.projects.map((pr) => (
                      <div key={pr.id} className="flex items-start justify-between gap-4 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                        <div>
                          <div className="font-semibold text-sm text-slate-900">{pr.title}</div>
                          <p className="mt-1 text-xs text-slate-600">{pr.description}</p>
                          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
                            <span className="font-medium text-indigo-600">{pr.techStack}</span>
                            {pr.githubUrl && (
                              <a href={pr.githubUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-slate-700 hover:underline">
                                <Code2 className="h-3.5 w-3.5" /> GitHub
                              </a>
                            )}
                            {pr.liveUrl && (
                              <a href={pr.liveUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-emerald-700 hover:underline">
                                <ExternalLink className="h-3.5 w-3.5" /> Live Demo
                              </a>
                            )}
                          </div>
                        </div>
                        <button
                          onClick={async () => {
                            await apiFetch(`/student/projects/${pr.id}`, { method: 'DELETE' });
                            await fetchStudentData();
                          }}
                          className="text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <form onSubmit={handleAddProject} className="mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2">
                    <input
                      required
                      placeholder="Project title"
                      value={newProject.title}
                      onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                    <input
                      placeholder="Tech stack (e.g. React, Java)"
                      value={newProject.techStack}
                      onChange={(e) => setNewProject({ ...newProject, techStack: e.target.value })}
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                    <input
                      placeholder="GitHub URL"
                      value={newProject.githubUrl}
                      onChange={(e) => setNewProject({ ...newProject, githubUrl: e.target.value })}
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                    <input
                      placeholder="Live Demo URL"
                      value={newProject.liveUrl}
                      onChange={(e) => setNewProject({ ...newProject, liveUrl: e.target.value })}
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                    <input
                      placeholder="Short description"
                      value={newProject.description}
                      onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs sm:col-span-2"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 sm:w-fit cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Project
                    </button>
                  </form>
                </div>

                {/* Certificates */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                  <div className="flex items-center gap-2">
                    <Award className="h-5 w-5 text-indigo-600" />
                    <h3 className="font-display text-lg font-bold text-slate-900">Certificates</h3>
                  </div>
                  <div className="mt-4 space-y-3">
                    {profileData.certificates.map((c) => (
                      <div key={c.id} className="flex items-center justify-between gap-4 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-slate-900">{c.name}</span>
                            {c.verificationStatus === 'VERIFIED' ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 border border-emerald-200">
                                <BadgeCheck className="h-3.5 w-3.5" /> Verified
                              </span>
                            ) : (
                              <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 border border-amber-200">
                                {c.verificationStatus}
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-xs text-slate-600">
                            {c.issuer} • Issued {c.issueDate}
                            {c.fileOrVerifyUrl && (
                              <a href={c.fileOrVerifyUrl} target="_blank" rel="noreferrer" className="ml-2 text-indigo-600 underline">
                                Verification Link
                              </a>
                            )}
                          </p>
                        </div>
                        <button
                          onClick={async () => {
                            await apiFetch(`/student/certificates/${c.id}`, { method: 'DELETE' });
                            await fetchStudentData();
                          }}
                          className="text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <form onSubmit={handleAddCert} className="mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2">
                    <input
                      required
                      placeholder="Certificate name"
                      value={newCert.name}
                      onChange={(e) => setNewCert({ ...newCert, name: e.target.value })}
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                    <input
                      required
                      placeholder="Issuer (e.g. AWS, Coursera, Oracle)"
                      value={newCert.issuer}
                      onChange={(e) => setNewCert({ ...newCert, issuer: e.target.value })}
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                    <input
                      placeholder="Issue date (YYYY-MM-DD)"
                      value={newCert.issueDate}
                      onChange={(e) => setNewCert({ ...newCert, issueDate: e.target.value })}
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                    <input
                      placeholder="File or verification URL"
                      value={newCert.fileOrVerifyUrl}
                      onChange={(e) => setNewCert({ ...newCert, fileOrVerifyUrl: e.target.value })}
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 sm:w-fit cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" /> Submit Certificate
                    </button>
                  </form>
                </div>

                {/* Achievements */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                  <div className="flex items-center gap-2">
                    <Trophy className="h-5 w-5 text-amber-500" />
                    <h3 className="font-display text-lg font-bold text-slate-900">
                      Achievements (Hackathons, Competition Ranks &amp; Publications)
                    </h3>
                  </div>
                  <div className="mt-4 space-y-3">
                    {profileData.achievements.map((a) => (
                      <div key={a.id} className="flex items-center justify-between gap-4 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-bold uppercase text-indigo-700">
                              {a.category.replace('_', ' ')}
                            </span>
                            <span className="text-sm font-semibold text-slate-900">{a.title}</span>
                          </div>
                          <p className="mt-1 text-xs text-slate-600">
                            {a.organization} • <strong>{a.rankOrOutcome}</strong> • {a.date}
                          </p>
                        </div>
                        <button
                          onClick={async () => {
                            await apiFetch(`/student/achievements/${a.id}`, { method: 'DELETE' });
                            await fetchStudentData();
                          }}
                          className="text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <form onSubmit={handleAddAchievement} className="mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2">
                    <select
                      value={newAch.category}
                      onChange={(e) => setNewAch({ ...newAch, category: e.target.value })}
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    >
                      <option value="HACKATHON">Hackathon</option>
                      <option value="COMPETITION_RANK">Competition Rank</option>
                      <option value="PUBLICATION">Publication</option>
                    </select>
                    <input
                      required
                      placeholder="Title"
                      value={newAch.title}
                      onChange={(e) => setNewAch({ ...newAch, title: e.target.value })}
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                    <input
                      placeholder="Organization / Journal"
                      value={newAch.organization}
                      onChange={(e) => setNewAch({ ...newAch, organization: e.target.value })}
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                    <input
                      placeholder="Rank / Outcome (e.g. 1st Place)"
                      value={newAch.rankOrOutcome}
                      onChange={(e) => setNewAch({ ...newAch, rankOrOutcome: e.target.value })}
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 sm:w-fit cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Achievement
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Detail / Apply Modal */}
      {selectedPosting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600">
                  {selectedPosting.companyName}
                  <BadgeCheck className="h-4 w-4 text-emerald-600" />
                </div>
                <h2 className="mt-1 font-display text-2xl font-bold text-slate-900">
                  {selectedPosting.title}
                </h2>
              </div>
              <button
                onClick={() => setSelectedPosting(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-sm text-slate-700">
              <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-xs sm:grid-cols-4">
                <div>
                  <span className="text-slate-400">Stipend</span>
                  <div className="mt-0.5 font-bold text-slate-900">{selectedPosting.stipend}</div>
                </div>
                <div>
                  <span className="text-slate-400">Duration</span>
                  <div className="mt-0.5 font-bold text-slate-900">{selectedPosting.duration}</div>
                </div>
                <div>
                  <span className="text-slate-400">Work Mode</span>
                  <div className="mt-0.5 font-bold text-slate-900">{selectedPosting.workMode}</div>
                </div>
                <div>
                  <span className="text-slate-400">Openings / Deadline</span>
                  <div className="mt-0.5 font-bold text-slate-900">
                    {selectedPosting.openings} • {selectedPosting.deadline}
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-slate-900">Role Description</h4>
                <p className="mt-1 leading-relaxed text-slate-600">{selectedPosting.description}</p>
              </div>

              <div>
                <h4 className="font-semibold text-slate-900">Eligibility</h4>
                <p className="mt-1 text-slate-600">{selectedPosting.eligibility}</p>
              </div>

              {!appliedPostingIds.has(selectedPosting.id) ? (
                <div className="border-t border-slate-100 pt-4">
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Short Note to Hiring Team (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={coverNote}
                    onChange={(e) => setCoverNote(e.target.value)}
                    placeholder="Highlight relevant projects or verified certificates..."
                    className="w-full rounded-xl border border-slate-200 p-3 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                  <div className="mt-4 flex justify-end gap-3">
                    <button
                      onClick={() => handleToggleSave(selectedPosting.id)}
                      className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      {savedIds.includes(selectedPosting.id) ? 'Saved' : 'Save for Later'}
                    </button>
                    <button
                      onClick={() => handleApply(selectedPosting.id)}
                      className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Submit Application
                    </button>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl bg-emerald-50 p-3 text-center text-xs font-semibold text-emerald-700">
                  You have already applied to this internship. Track it in My Applications.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
