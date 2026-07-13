import React from 'react'

const variants = {
  login: {
    grid: 'bg-[linear-gradient(90deg,_rgba(14,165,233,0.08)_1px,_transparent_1px),linear-gradient(180deg,_rgba(59,130,246,0.08)_1px,_transparent_1px)]',
    glow: 'bg-[radial-gradient(circle_at_18%_22%,_rgba(34,211,238,0.22),_transparent_25%),radial-gradient(circle_at_88%_18%,_rgba(59,130,246,0.18),_transparent_24%),linear-gradient(135deg,_rgba(248,250,252,0.94)_0%,_rgba(239,246,255,0.90)_48%,_rgba(236,254,255,0.92)_100%)]',
    accent: 'from-cyan-500 to-blue-600',
    eyebrowClass: 'border-cyan-200 text-cyan-700',
    mobileEyebrowClass: 'text-cyan-700',
    heading: 'Welcome back to your career command center.',
    copy: 'Resume readiness, profile progress, and career matches are waiting for your next move.',
    features: ['Dashboard insights', 'Resume readiness', 'Career matches', 'Learning progress'],
  },
  register: {
    grid: 'bg-[linear-gradient(90deg,_rgba(124,58,237,0.08)_1px,_transparent_1px),linear-gradient(180deg,_rgba(16,185,129,0.08)_1px,_transparent_1px)]',
    glow: 'bg-[radial-gradient(circle_at_16%_18%,_rgba(124,58,237,0.20),_transparent_25%),radial-gradient(circle_at_84%_14%,_rgba(16,185,129,0.18),_transparent_24%),linear-gradient(135deg,_rgba(250,245,255,0.92)_0%,_rgba(240,253,250,0.90)_50%,_rgba(245,243,255,0.92)_100%)]',
    accent: 'from-violet-500 to-emerald-500',
    eyebrowClass: 'border-violet-200 text-violet-700',
    mobileEyebrowClass: 'text-violet-700',
    heading: 'Start building your AI guided career profile.',
    copy: 'Create your profile, map your strengths, and unlock tailored recommendations for your next opportunity.',
    features: ['Profile setup', 'Skill roadmap', 'Resume score', 'Placement paths'],
  },
}

export default function AuthShell({ children, eyebrow = 'AI Powered Career Intelligence Platform', title, subtitle, variant = 'login' }) {
  const theme = variants[variant] || variants.login

  return (
    <div className="relative min-h-screen overflow-hidden px-4 py-10">
      <div className={`absolute inset-0 ${theme.grid} bg-[size:42px_42px]`} />
      <div className={`absolute inset-0 ${theme.glow}`} />

      <div className="relative mx-auto grid min-h-[calc(100vh-5rem)] max-w-6xl items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="hidden lg:block">
          <div className="max-w-xl">
            <div className={`inline-flex rounded-full border bg-white/80 px-4 py-2 text-sm font-semibold shadow-sm ${theme.eyebrowClass}`}>
              {eyebrow}
            </div>
            <h1 className="mt-6 text-5xl font-bold leading-tight text-slate-950">
              {theme.heading}
            </h1>
            <p className="mt-5 max-w-lg text-base leading-7 text-slate-600">
              {theme.copy}
            </p>

            <div className="mt-8 grid max-w-lg grid-cols-2 gap-4">
              {theme.features.map(item => (
                <div key={item} className="rounded-3xl border border-white bg-white/75 p-4 shadow-sm shadow-indigo-100">
                  <div className={`mb-3 h-2 w-12 rounded-full bg-gradient-to-r ${theme.accent}`} />
                  <p className="text-sm font-semibold text-slate-800">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-md">
          <div className="mb-6 text-center lg:hidden">
            <p className={`text-sm font-semibold uppercase tracking-[0.18em] ${theme.mobileEyebrowClass}`}>{eyebrow}</p>
            <h1 className="mt-3 text-3xl font-bold text-slate-950">{title}</h1>
            {subtitle && <p className="mt-2 text-sm text-slate-600">{subtitle}</p>}
          </div>
          {children}
        </section>
      </div>
    </div>
  )
}
