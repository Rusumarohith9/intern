import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BadgeCheck,
  Briefcase,
  Building2,
  CheckCircle2,
  GraduationCap,
  Lock,
  Quote,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const studentTestimonials = [
  {
    name: 'Ananya Sharma',
    college: 'IIT Delhi',
    role: 'Backend Engineering Intern @ Apex Cloud',
    photo: 'https://api.dicebear.com/9.x/notionists/svg?seed=Ananya',
    quote:
      'Having my AWS and Java certificates verified on Internow helped me skip repetitive screening tests and land an interview within 48 hours.',
  },
  {
    name: 'Rohan Verma',
    college: 'NIT Surathkal',
    role: 'Applied ML Intern @ Veloce AI Labs',
    photo: 'https://api.dicebear.com/9.x/notionists/svg?seed=Rohan',
    quote:
      'My privacy stayed protected while I browsed, and once Veloce AI invited me, the entire pipeline from shortlist to offer was crystal clear.',
  },
  {
    name: 'Meera Iyer',
    college: 'BITS Pilani',
    role: 'Product & Frontend Intern @ Apex Cloud',
    photo: 'https://api.dicebear.com/9.x/notionists/svg?seed=Meera',
    quote:
      'Zero fake listings, transparent stipends, and a profile built around real GitHub projects instead of keyword-stuffed PDFs.',
  },
];

const clientTestimonials = [
  {
    company: 'Apex Cloud Systems',
    person: 'Arjun Mehta',
    designation: 'VP of Engineering',
    logoColor: 'bg-indigo-600',
    logoMark: 'AC',
    quote:
      'Internow’s verified certificate counts and project links cut our engineering screening time in half. Two of our summer interns shipped production Kubernetes tooling in week three.',
  },
  {
    company: 'Veloce AI Labs',
    person: 'Elena Rostova',
    designation: 'Head of Applied AI',
    logoColor: 'bg-emerald-600',
    logoMark: 'VA',
    quote:
      'The talent grid and structured applicant pipeline let our researchers find students with genuine PyTorch benchmarks—without sifting through hundreds of generic applications.',
  },
];

export default function HomePage() {
  const { user, openAuthModal } = useAuth();
  const navigate = useNavigate();

  const handleHireClick = () => {
    if (user?.role === 'CLIENT' || user?.role === 'ADMIN') {
      navigate('/clients');
    } else {
      openAuthModal('signup', 'CLIENT');
    }
  };

  return (
    <div className="bg-slate-50">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-indigo-700">
              <ShieldCheck className="h-3.5 w-3.5" />
              100% Admin-Verified Companies & Credentials
            </div>

            <h1 className="mt-5 font-display text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Launch verified internships without the noise or spam.
            </h1>

            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-600">
              Internow connects ambitious students with vetted engineering, product, and research teams—backed by verified certificates, real project portfolios, and privacy-first hiring.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/internships"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                Find internships
                <ArrowRight className="h-4 w-4" />
              </Link>
              <button
                onClick={handleHireClick}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-800 shadow-xs transition hover:border-indigo-300 hover:bg-indigo-50/50 cursor-pointer"
              >
                Hire interns
                <Building2 className="h-4 w-4 text-indigo-600" />
              </button>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-6 border-t border-slate-100 pt-6 text-xs font-medium text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Zero scam postings
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Lock className="h-4 w-4 text-indigo-600" />
                Contact hidden until invite accepted
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BadgeCheck className="h-4 w-4 text-sky-600" />
                Admin-checked certificates
              </span>
            </div>
          </div>

          {/* Right Hero Visual Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-slate-200 bg-slate-50/70 p-5 shadow-lg">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 font-display text-sm font-bold text-white">
                      AC
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                        Apex Cloud Systems
                        <BadgeCheck className="h-4 w-4 text-emerald-600" />
                      </div>
                      <p className="text-xs text-slate-500">Verified Client • Bengaluru / Hybrid</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                    Open
                  </span>
                </div>

                <h3 className="mt-4 font-display text-base font-bold text-slate-900">
                  Backend Engineering Intern (Java / Spring Boot)
                </h3>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {['Java 21', 'Spring Boot', 'MySQL', 'Docker'].map((s) => (
                    <span
                      key={s}
                      className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                    >
                      {s}
                    </span>
                  ))}
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-600">
                  <span className="font-semibold text-slate-900">₹45,000 / month</span>
                  <span>6 Months • 3 Openings</span>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                    <Award className="h-4 w-4 text-indigo-600" />
                    Verified Talent
                  </div>
                  <p className="mt-1 font-display text-2xl font-bold text-slate-900">2.4x</p>
                  <p className="text-[11px] text-slate-500">Faster shortlist conversion</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                    <Lock className="h-4 w-4 text-emerald-600" />
                    Privacy First
                  </div>
                  <p className="mt-1 font-display text-2xl font-bold text-slate-900">100%</p>
                  <p className="text-[11px] text-slate-500">Opt-in contact reveal</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. About Internow + How It Works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
            About Internow
          </span>
          <h2 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl">
            Built for trust, proof of work, and early-career clarity
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600">
            <strong>What we do:</strong> Internow is a verified internship marketplace and talent discovery platform.{' '}
            <strong>Who it’s for:</strong> university students proving skills through projects &amp; certificates, and engineering/product teams hiring high-ownership interns.{' '}
            <strong>Our mission:</strong> eliminate fake postings and resume spam so talent is matched on real work.
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-2">
          {/* For Students */}
          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-xl font-bold text-slate-900">How it works for Students</h3>
                <p className="text-xs text-slate-500">Three steps from profile to verified offer</p>
              </div>
            </div>
            <div className="mt-6 space-y-5">
              {[
                {
                  step: '01',
                  title: 'Build your verified profile',
                  desc: 'Add education, GitHub/live projects, resume, hackathons, and submit certificates for admin verification.',
                },
                {
                  step: '02',
                  title: 'Control your privacy & discover roles',
                  desc: 'Filter verified internships by skill, stipend, duration, and remote mode—while keeping phone & email hidden.',
                },
                {
                  step: '03',
                  title: 'Apply, respond to invites & track status',
                  desc: 'Track every stage from Applied to Shortlisted, Interview, and Selected with real-time notifications.',
                },
              ].map((item) => (
                <div key={item.step} className="flex gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-xs font-bold text-white">
                    {item.step}
                  </span>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">{item.title}</h4>
                    <p className="mt-1 text-sm text-slate-600">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* For Clients */}
          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <Briefcase className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-xl font-bold text-slate-900">How it works for Clients</h3>
                <p className="text-xs text-slate-500">Three steps from requirement to hire</p>
              </div>
            </div>
            <div className="mt-6 space-y-5">
              {[
                {
                  step: '01',
                  title: 'Verify your company & post requirements',
                  desc: 'Submit your role details—skills, stipend, duration, work mode, and deadline—for fast admin review.',
                },
                {
                  step: '02',
                  title: 'Browse the student carousel & talent grid',
                  desc: 'Filter opted-in students by skills, availability, and verified certificate count, then shortlist or invite.',
                },
                {
                  step: '03',
                  title: 'Run your applicant pipeline',
                  desc: 'Move candidates cleanly through Applied, Shortlisted, Interview, and Selected with automatic student alerts.',
                },
              ].map((item) => (
                <div key={item.step} className="flex gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-xs font-bold text-white">
                    {item.step}
                  </span>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">{item.title}</h4>
                    <p className="mt-1 text-sm text-slate-600">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Student Testimonials */}
      <section className="border-y border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
                Student Stories
              </span>
              <h2 className="mt-2 font-display text-3xl font-bold text-slate-900">
                Trusted by students across top campuses
              </h2>
            </div>
            <Link
              to="/internships"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Explore open internships <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {studentTestimonials.map((t) => (
              <div
                key={t.name}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/50 p-6"
              >
                <div>
                  <Quote className="h-6 w-6 text-indigo-300" />
                  <p className="mt-3 text-sm leading-relaxed text-slate-700">“{t.quote}”</p>
                </div>
                <div className="mt-6 flex items-center gap-3 border-t border-slate-200/70 pt-4">
                  <img
                    src={t.photo}
                    alt={t.name}
                    className="h-11 w-11 rounded-full border border-slate-200 bg-white"
                  />
                  <div>
                    <div className="text-sm font-bold text-slate-900">{t.name}</div>
                    <div className="text-xs font-medium text-indigo-600">{t.college}</div>
                    <div className="text-[11px] text-slate-500">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Client Testimonials */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">
            Client Outcomes
          </span>
          <h2 className="mt-2 font-display text-3xl font-bold text-slate-900">
            Why engineering leaders hire on Internow
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {clientTestimonials.map((ct) => (
            <div
              key={ct.company}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-8 shadow-xs"
            >
              <div>
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl font-display text-sm font-bold text-white ${ct.logoColor}`}
                  >
                    {ct.logoMark}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                      {ct.company}
                      <BadgeCheck className="h-4 w-4 text-emerald-600" />
                    </div>
                    <div className="text-xs text-slate-500">Verified Hiring Partner</div>
                  </div>
                </div>
                <p className="mt-5 text-base leading-relaxed text-slate-700">“{ct.quote}”</p>
              </div>
              <div className="mt-6 border-t border-slate-100 pt-4">
                <div className="text-sm font-bold text-slate-900">{ct.person}</div>
                <div className="text-xs text-slate-500">{ct.designation}, {ct.company}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Closing Call to Sign Up */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-slate-900 px-8 py-14 text-center text-white shadow-xl sm:px-14">
          <div className="mx-auto max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-indigo-200">
              <Sparkles className="h-3.5 w-3.5" />
              Start in under 60 seconds
            </div>
            <h2 className="mt-4 font-display text-3xl font-bold sm:text-4xl">
              Ready to find your next internship or hire standout interns?
            </h2>
            <p className="mt-3 text-sm text-slate-300 sm:text-base">
              Choose your role at sign-up—Student or Client—and join a verified, privacy-first hiring network.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <button
                onClick={() => openAuthModal('signup', 'STUDENT')}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 cursor-pointer"
              >
                <Users className="h-4 w-4" />
                Sign up as Student
              </button>
              <button
                onClick={() => openAuthModal('signup', 'CLIENT')}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-100 cursor-pointer"
              >
                <Building2 className="h-4 w-4 text-indigo-600" />
                Sign up as Client
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
