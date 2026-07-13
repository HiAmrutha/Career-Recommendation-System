import React from 'react'
import { Link } from 'react-router-dom'

const FeatureCard = ({ title, desc, gradient }) => (
  <div className={`${gradient} rounded-3xl p-5 shadow-md hover:shadow-xl transition border-0 text-white hover:-translate-y-1`}>
    <h4 className="font-semibold text-lg">{title}</h4>
    <p className="text-sm text-white/90 mt-2">{desc}</p>
  </div>
)

export default function Landing() {
  return (
    <main className="min-h-screen container mx-auto px-4 py-16">
      <div className="grid md:grid-cols-2 gap-10 items-center">
        <div className="space-y-6">
          <span className="inline-flex rounded-full bg-blue-100 text-blue-700 px-4 py-1 text-sm font-medium">Phase 1 • Core auth experience</span>
          <h1 className="text-4xl md:text-5xl font-bold leading-tight">AI-Powered Career Intelligence Platform</h1>
          <p className="text-slate-700 max-w-xl text-lg">Empowering students and professionals with AI-driven career guidance, profile management, resume analysis, and intelligent career recommendations.</p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link to="/login" className="inline-flex items-center justify-center px-6 py-3 bg-blue-600 text-white rounded-xl shadow hover:bg-blue-700 transition">Login</Link>
            <Link to="/register" className="inline-flex items-center justify-center px-6 py-3 border border-blue-600 text-blue-600 rounded-xl hover:bg-blue-50 transition">Sign Up</Link>
          </div>
          <div className="grid sm:grid-cols-2 gap-4 pt-6">
            <FeatureCard gradient="bg-gradient-to-br from-blue-500 to-blue-600" title="Career Intelligence" desc="Personalized career pathways and insights." />
            <FeatureCard gradient="bg-gradient-to-br from-purple-500 to-purple-600" title="Resume Analysis" desc="Upload and get resume feedback (coming soon)." />
            <FeatureCard gradient="bg-gradient-to-br from-indigo-500 to-indigo-600" title="Skill Assessment" desc="Assess and discover skill gaps." />
            <FeatureCard gradient="bg-gradient-to-br from-violet-500 to-violet-600" title="Career Recommendations" desc="Data-driven role recommendations." />
          </div>
        </div>
        <div className="relative">
          <div className="rounded-[2rem] bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 p-8 text-white shadow-2xl shadow-blue-500/20">
            <div className="flex items-center justify-between mb-6">
              <div>
                <div className="text-sm uppercase tracking-[0.2em] text-blue-200">Career intelligence</div>
                <div className="text-2xl font-bold mt-2">Your dashboard begins here.</div>
              </div>
              <div className="bg-white/15 px-3 py-2 rounded-xl">Phase 1</div>
            </div>
            <div className="space-y-4">
              <div className="rounded-3xl bg-white/10 p-4 backdrop-blur">
                <div className="text-sm text-blue-100">Resume readiness</div>
                <div className="mt-2 text-3xl font-semibold">Not uploaded</div>
              </div>
              <div className="rounded-3xl bg-white/10 p-4 backdrop-blur grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-white/15 p-4">
                  <div className="text-sm text-blue-100">Skills</div>
                  <div className="mt-2 text-xl font-semibold">0</div>
                </div>
                <div className="rounded-2xl bg-white/15 p-4">
                  <div className="text-sm text-blue-100">Projects</div>
                  <div className="mt-2 text-xl font-semibold">0</div>
                </div>
              </div>
            </div>
          </div>
          <div className="absolute -bottom-8 left-1/2 w-[calc(100%-2rem)] -translate-x-1/2 rounded-3xl bg-white p-6 shadow-lg border border-slate-100">
            <div className="text-slate-900 font-semibold">Ready to get started?</div>
            <p className="text-slate-500 text-sm mt-2">Register now and unlock the core career intelligence experience.</p>
          </div>
        </div>
      </div>
    </main>
  )
}
