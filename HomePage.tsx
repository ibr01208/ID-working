import { ShieldCheck, Globe, Zap, Upload, FileCheck, BadgeCheck, ArrowRight, Lock, Smartphone } from 'lucide-react';
import { LogoMark } from '@/components/Logo';
import type { Route } from '@/App';

interface HomePageProps {
  onNavigate: (route: Route) => void;
  signedIn: boolean;
}

const steps = [
  {
    icon: Upload,
    title: '1. Submit your document',
    text: 'Snap a photo with your camera or pick one from your gallery — right from your phone.',
  },
  {
    icon: FileCheck,
    title: '2. We review it',
    text: 'Your document goes through a simulated verification check with a clear status at every step.',
  },
  {
    icon: BadgeCheck,
    title: '3. Get verified',
    text: 'Track Pending, Approved or Rejected status on your dashboard, any time.',
  },
];

const features = [
  { icon: Smartphone, title: 'Built for mobile', text: 'Camera capture and gallery upload designed for Android phones first.' },
  { icon: Zap, title: 'Faster verification', text: 'A simple, guided flow from photo to verified status in minutes.' },
  { icon: Globe, title: 'Connected globally', text: 'Prepare your identity for ME PASS and ME ID in one place.' },
  { icon: Lock, title: 'Privacy first (demo)', text: 'This demo stores nothing beyond your own browser and uses dummy data only.' },
];

export function HomePage({ onNavigate, signedIn }: HomePageProps) {
  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-700 via-blue-600 to-blue-800 text-white">
        <div className="absolute inset-0 opacity-20" aria-hidden="true">
          <svg className="w-full h-full" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice">
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="400" height="400" fill="url(#grid)" />
          </svg>
        </div>
        <div className="relative max-w-5xl mx-auto px-4 py-16 sm:py-24">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 bg-white/15 backdrop-blur px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide uppercase border border-white/25">
              <ShieldCheck className="w-3.5 h-3.5" />
              For ME PASS &amp; ME ID applicants
            </span>
            <h1 className="mt-5 text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.1]">
              ID WORKING
            </h1>
            <p className="mt-3 text-lg sm:text-2xl font-semibold text-blue-100">
              Your Identity. Verified Faster. Connected Globally.
            </p>
            <p className="mt-4 text-blue-100/90 leading-relaxed sm:text-lg">
              Submit your national identity document, add your NIN where required, and track your verification
              status for ME PASS and ME ID — all from your phone.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => onNavigate(signedIn ? 'upload' : 'auth')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white text-blue-700 font-bold shadow-lg shadow-blue-900/30 hover:bg-blue-50 active:scale-[.98] transition-all"
              >
                {signedIn ? 'Submit your ID' : 'Get started — it’s a demo'}
                <ArrowRight className="w-5 h-5" />
              </button>
              <button
                onClick={() => onNavigate(signedIn ? 'dashboard' : 'auth')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 border border-white/30 text-white font-bold hover:bg-white/20 active:scale-[.98] transition-all backdrop-blur"
              >
                {signedIn ? 'View dashboard' : 'Sign in'}
              </button>
            </div>
            <p className="mt-6 flex items-center gap-2 text-xs text-blue-200">
              <ShieldCheck className="w-4 h-4 flex-shrink-0" />
              Demonstration app — verification is simulated; no real documents or NIN numbers are collected.
            </p>
          </div>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 py-14 sm:py-20">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-blue-900 tracking-tight text-center">
          How it works
        </h2>
        <p className="mt-2 text-center text-blue-600 max-w-md mx-auto">
          Three simple steps from your phone to a verified identity.
        </p>
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {steps.map(({ icon: Icon, title, text }) => (
            <div
              key={title}
              className="relative bg-white rounded-2xl border border-blue-100 p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all"
            >
              <span className="inline-flex w-11 h-11 rounded-xl bg-blue-600/10 text-blue-700 items-center justify-center">
                <Icon className="w-5.5 h-5.5 w-6 h-6" />
              </span>
              <h3 className="mt-4 font-bold text-blue-900">{title}</h3>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-blue-50/70 border-y border-blue-100">
        <div className="max-w-5xl mx-auto px-4 py-14 sm:py-20">
          <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-blue-900 tracking-tight">
                Everything you need to get verified
              </h2>
              <p className="mt-3 text-blue-700 leading-relaxed">
                ID WORKING keeps the whole identity journey in one clean, friendly place — designed to work
                smoothly on any Android phone, even on slower connections.
              </p>
              <button
                onClick={() => onNavigate(signedIn ? 'upload' : 'auth')}
                className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 text-white font-bold shadow-md shadow-blue-600/30 hover:bg-blue-700 active:scale-[.98] transition-all"
              >
                Start your application
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {features.map(({ icon: Icon, title, text }) => (
                <div key={title} className="bg-white rounded-2xl border border-blue-100 p-5 shadow-sm">
                  <span className="inline-flex w-10 h-10 rounded-lg bg-blue-600 text-white items-center justify-center shadow-sm">
                    <Icon className="w-5 h-5" />
                  </span>
                  <h3 className="mt-3 font-bold text-blue-900 text-sm">{title}</h3>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 py-14 sm:py-20">
        <div className="rounded-3xl bg-gradient-to-br from-blue-600 to-blue-800 text-white p-8 sm:p-12 text-center relative overflow-hidden">
          <div className="relative">
            <LogoMark size="lg" />
            <h2 className="mt-5 text-2xl sm:text-3xl font-extrabold tracking-tight">
              Ready to verify your identity?
            </h2>
            <p className="mt-3 text-blue-100 max-w-md mx-auto">
              Create a demo account and experience the full submission and verification flow in minutes.
            </p>
            <button
              onClick={() => onNavigate('auth')}
              className="mt-7 inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-white text-blue-700 font-bold shadow-lg hover:bg-blue-50 active:scale-[.98] transition-all"
            >
              Create your demo account
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </section>

      <footer className="border-t border-blue-100 bg-white">
        <div className="max-w-5xl mx-auto px-4 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-500 text-center sm:text-left max-w-md leading-relaxed">
            ID WORKING is a demonstration application. It is not affiliated with NIMC or Meta Earth, uses
            simulated verification, and never stores real identity documents or NIN numbers.
          </p>
          <span className="text-xs font-semibold text-blue-400">© {new Date().getFullYear()} ID WORKING</span>
        </div>
      </footer>
    </div>
  );
}
