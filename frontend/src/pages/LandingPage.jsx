import { SignInButton } from "@clerk/clerk-react";
import {
  ShieldCheck,
  ScanLine,
  Cpu,
  ArrowRight,
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-white flex flex-col">

      {/* BACKGROUND GLOW */}
      <div className="absolute top-[-150px] left-[-150px] h-[400px] w-[400px] rounded-full bg-cyan-500/20 blur-3xl"></div>

      <div className="absolute bottom-[-150px] right-[-150px] h-[400px] w-[400px] rounded-full bg-blue-500/20 blur-3xl"></div>

      {/* GRID */}
      <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#ffffff10_1px,transparent_1px),linear-gradient(to_bottom,#ffffff10_1px,transparent_1px)] bg-[size:40px_40px]"></div>

      {/* NAVBAR */}
      <header className="relative z-20 flex items-center justify-between px-8 py-6">

        {/* LOGO */}
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-xl bg-cyan-500/10 border border-cyan-400/30 flex items-center justify-center shadow-lg shadow-cyan-500/10">
            <ScanLine className="text-cyan-400 w-5 h-5" />
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-wide">
              Inspecto
            </h1>

            <p className="text-xs text-slate-500 tracking-widest">
              AI DEFECT DETECTION
            </p>
          </div>
        </div>

        {/* NAV LINKS */}
        <div className="hidden md:flex items-center gap-8 text-slate-400">
          <button className="hover:text-cyan-400 transition">
            Features
          </button>

          <button className="hover:text-cyan-400 transition">
            Analytics
          </button>

          <button className="hover:text-cyan-400 transition">
            AI Engine
          </button>
        </div>
      </header>

      {/* HERO SECTION */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 text-center">

        {/* BADGE */}
        <div className="mb-8 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-5 py-2 text-sm tracking-[0.25em] text-cyan-300 backdrop-blur-xl">
          INDUSTRIAL AI QUALITY CONTROL
        </div>

        {/* TITLE */}
        <h1 className="max-w-6xl text-6xl md:text-8xl font-black tracking-tight leading-none">

          Next Generation

          <span className="block bg-gradient-to-r from-cyan-400 via-blue-400 to-cyan-300 bg-clip-text text-transparent mt-2">
            Defect Detection
          </span>
        </h1>

        {/* SUBTEXT */}
        <p className="mt-8 max-w-3xl text-lg md:text-xl text-slate-400 leading-relaxed">
          AI-powered manufacturing inspection platform built for
          real-time defect analysis, intelligent quality assurance,
          and industrial automation workflows.
        </p>

        {/* CTA BUTTONS */}
        <div className="mt-12 flex flex-col md:flex-row items-center gap-5">

          {/* PRIMARY BUTTON */}
          <SignInButton mode="modal">
            <button className="group relative overflow-hidden rounded-2xl bg-cyan-500 px-10 py-4 font-bold text-slate-950 transition duration-300 hover:bg-cyan-400 shadow-[0_0_40px_rgba(34,211,238,0.35)]">

              <span className="relative z-10 flex items-center gap-2">
                Launch Dashboard

                <ArrowRight className="w-5 h-5 transition group-hover:translate-x-1" />
              </span>

              {/* SHINE EFFECT */}
              <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent transition duration-1000 group-hover:translate-x-full"></div>
            </button>
          </SignInButton>

          {/* SECONDARY BUTTON */}
        </div>

        {/* FEATURE CARDS */}
        <div className="mt-24 grid w-full max-w-6xl grid-cols-1 gap-6 md:grid-cols-3">

          {/* CARD 1 */}
          <div className="group rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl transition duration-300 hover:-translate-y-2 hover:border-cyan-400/30 hover:bg-white/10">

            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-500/10">
              <ScanLine className="h-8 w-8 text-cyan-400" />
            </div>

            <h3 className="text-2xl font-bold">
              Real-Time Inspection
            </h3>

            <p className="mt-4 leading-relaxed text-slate-400">
              Capture and analyze manufacturing products instantly
              using intelligent AI-driven computer vision systems.
            </p>
          </div>

          {/* CARD 2 */}
          <div className="group rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl transition duration-300 hover:-translate-y-2 hover:border-cyan-400/30 hover:bg-white/10">

            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-500/10">
              <Cpu className="h-8 w-8 text-cyan-400" />
            </div>

            <h3 className="text-2xl font-bold">
              AI Vision Engine
            </h3>

            <p className="mt-4 leading-relaxed text-slate-400">
              Advanced multimodal AI models detect scratches,
              dents, missing components, and structural defects.
            </p>
          </div>

          {/* CARD 3 */}
          <div className="group rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl transition duration-300 hover:-translate-y-2 hover:border-cyan-400/30 hover:bg-white/10">

            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-500/10">
              <ShieldCheck className="h-8 w-8 text-cyan-400" />
            </div>

            <h3 className="text-2xl font-bold">
              Industrial Reliability
            </h3>

            <p className="mt-4 leading-relaxed text-slate-400">
              Built for scalable manufacturing environments with
              precision monitoring and intelligent reporting systems.
            </p>
          </div>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="relative z-10 w-full mt-24 border-t border-white/10">

        <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-slate-500">

          <p>
            © 2026 Inspecto • AI Manufacturing Intelligence Platform
          </p>

          <div className="flex items-center gap-6">

            <button className="hover:text-cyan-400 transition">
              Documentation
            </button>

            <button className="hover:text-cyan-400 transition">
              API Status
            </button>

            <button className="hover:text-cyan-400 transition">
              System v1.0
            </button>

          </div>
        </div>
      </footer>
    </div>
  );
}