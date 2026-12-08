import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Globe, Mail, MapPin, Phone, Share2, X } from 'lucide-react';
import BrandLogo from './BrandLogo';

export default function Footer() {
  const [legalModal, setLegalModal] = useState<'terms' | 'privacy' | null>(null);

  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <BrandLogo className="h-8 w-8 shrink-0" />
              <span className="font-display text-lg font-bold text-slate-900">
                Inter<span className="text-indigo-600">now</span>
              </span>
            </div>
            <p className="text-sm leading-relaxed text-slate-600">
              Verified internships and early-career talent matching built on real projects, audited credentials, and privacy-first hiring.
            </p>
            <div className="flex items-center gap-2.5">
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-xs font-bold text-slate-600 transition hover:border-indigo-200 hover:text-indigo-600"
              >
                in
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Twitter"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-xs font-bold text-slate-600 transition hover:border-indigo-200 hover:text-indigo-600"
              >
                𝕏
              </a>
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-indigo-200 hover:text-indigo-600"
              >
                <Share2 className="h-4 w-4" />
              </a>
              <a
                href="https://internow.io"
                target="_blank"
                rel="noreferrer"
                aria-label="Website"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-indigo-200 hover:text-indigo-600"
              >
                <Globe className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900">Platform</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
              <li><Link to="/internships" className="hover:text-indigo-600">Browse Internships</Link></li>
              <li><Link to="/internships?tab=profile" className="hover:text-indigo-600">Student Profile & Certs</Link></li>
              <li><Link to="/clients" className="hover:text-indigo-600">Hire Interns</Link></li>
              <li><Link to="/admin" className="hover:text-indigo-600">Trust & Admin Moderation</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900">Company</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
              <li><Link to="/company" className="hover:text-indigo-600">Blogs & Stories</Link></li>
              <li><Link to="/company?section=research" className="hover:text-indigo-600">Research Articles</Link></li>
              <li><Link to="/company?section=spotlight" className="hover:text-indigo-600">Spotlight</Link></li>
              <li><Link to="/company?section=more" className="hover:text-indigo-600">Events & Careers</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900">Contact</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-indigo-600" />
                <span>hello@internow.io</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-indigo-600" />
                <span>+91 80 4120 8890</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-indigo-600" />
                <span>Bengaluru • San Francisco</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Internow Technologies Inc. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <button onClick={() => setLegalModal('terms')} className="hover:text-slate-900 cursor-pointer">
              Terms of Service
            </button>
            <button onClick={() => setLegalModal('privacy')} className="hover:text-slate-900 cursor-pointer">
              Privacy Policy
            </button>
          </div>
        </div>
      </div>

      {legalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-display text-lg font-bold text-slate-900">
                {legalModal === 'terms' ? 'Terms of Service' : 'Privacy Policy'}
              </h3>
              <button onClick={() => setLegalModal(null)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600">
              {legalModal === 'terms' ? (
                <>
                  <p>
                    <strong>1. Verified Postings Only:</strong> All client organizations and internship postings undergo administrative verification to prevent fraudulent listings and unpaid exploitation.
                  </p>
                  <p>
                    <strong>2. Authentic Credentials:</strong> Students must submit accurate academic records, projects, and verifiable certificates. Misrepresentation results in badge revocation.
                  </p>
                  <p>
                    <strong>3. Spotlight Consent:</strong> Community spotlights are published strictly with explicit written permission from featured students, mentors, and industry leaders.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    <strong>1. Contact Privacy Controls:</strong> A student's phone number and email address remain strictly hidden from clients in discovery carousels and directories until the student applies to a posting or accepts an invite.
                  </p>
                  <p>
                    <strong>2. Carousel Opt-Out:</strong> Students may toggle off talent carousel visibility at any time from their Profile Privacy Controls.
                  </p>
                  <p>
                    <strong>3. Data Minimization:</strong> Internow never sells student contact information to third-party brokers.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
